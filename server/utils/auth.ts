import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '../db/index'
import * as schema from '../db/schema'
import { generateAnimalTag } from './animalTag'

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
  basePath: '/api/auth',

  user: {
    additionalFields: {
      username: {
        type: 'string',
        required: false,
        defaultValue: null,
      },
      animalTag: {
        type: 'string',
        required: false,
        defaultValue: null,
        input: false, // non modifiable par l'utilisateur via l'API
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (userData) => {
          return {
            data: {
              ...userData,
              animalTag: generateAnimalTag(),
            },
          }
        },
      },
    },
  },

  database: drizzleAdapter(db, {
    provider: 'mysql',
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    },
    // Apple Sign In — à activer quand le compte Apple Developer est prêt
    // apple: {
    //   clientId: process.env.APPLE_CLIENT_ID ?? '',
    //   clientSecret: process.env.APPLE_CLIENT_SECRET ?? '',
    // },
  },

  trustedOrigins: [
    process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',
    // En dev, Nuxt peut prendre le port 3001, 3002… si 3000 est pris
    ...(process.env.NODE_ENV !== 'production'
      ? [
          'http://localhost:3000',
          'http://localhost:3001',
          'http://localhost:3002',
          'http://localhost:3003',
        ]
      : []),
  ],
})

export type Auth = typeof auth
