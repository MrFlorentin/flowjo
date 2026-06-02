import { fromWebHandler } from 'h3'
import { auth } from '../../utils/auth'

export default fromWebHandler(auth.handler)
