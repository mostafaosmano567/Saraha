import {config} from "dotenv"
import {resolve} from "node:path"

const NODE_ENV=process.env.NODE_ENV 

const ENV_PATH = {
    production: ".env.production",
    development: ".env.development"
}

config({path:resolve(`config/${ENV_PATH[NODE_ENV]}`)})

export const PORT = +process.env.PORT
export const DB_URI = process.env.DB_URI
export const REDIS_URI = process.env.REDIS_URI
export const allowOrigins = process.env.ALLOWORIGINS.split(',')
export const ACCESS_TOKEN_SEGNITURE=process.env.ACCESS_TOKEN_SEGNITURE
export const REFRESH_TOKEN_SEGNITURE=process.env.REFRESH_TOKEN_SEGNITURE
export const ENCRYPTION=process.env.ENCRYPTION
export const IV_LENGTH=+process.env.IV_LENGTH
export const EMAIL_ADMIN=process.env.EMAIL_ADMIN
export const PASSWORD_EMAIL_ADMIN=process.env.PASSWORD_EMAIL_ADMIN
export const AUDIENCE=process.env.AUDIENCE
export const ENCRYPT_PHONE=process.env.ENCRYPT_PHONE
export const SALT_ROUNDS=+process.env.SALT_ROUNDS