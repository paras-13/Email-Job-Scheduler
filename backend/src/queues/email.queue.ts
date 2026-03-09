import {Queue} from 'bullmq'
import connection from '../lib/redis.js'
import { EMAIL_QUEUE } from '../utils/constants.js'

export const emailQueue = new Queue(EMAIL_QUEUE, { connection })