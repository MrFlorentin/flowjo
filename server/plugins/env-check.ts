export default defineNitroPlugin(() => {
  if (process.env.NODE_ENV !== 'production') return

  const config = useRuntimeConfig()
  const missing: string[] = []

  if (!config.jwtSecret) missing.push('JWT_SECRET')
  if (!config.betterAuthSecret) missing.push('BETTER_AUTH_SECRET')
  if (!config.public.betterAuthUrl) missing.push('BETTER_AUTH_URL')
  if (!config.dbUser) missing.push('DB_USER')
  if (!config.dbPassword) missing.push('DB_PASSWORD')
  if (!config.dbName) missing.push('DB_NAME')

  if (missing.length) {
    throw new Error(`Missing required environment variables for production: ${missing.join(', ')}`)
  }
})
