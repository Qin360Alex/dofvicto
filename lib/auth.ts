import { betterAuth } from 'better-auth'

import { nextCookies } from 'better-auth/next-js'

import { pool } from '@/lib/db'

import { getAuthBaseUrl, getTrustedOrigins } from '@/lib/auth-config'



export const auth = betterAuth({

  database: pool,

  secret: process.env.BETTER_AUTH_SECRET,

  plugins: [nextCookies()],

  baseURL: getAuthBaseUrl(),

  emailAndPassword: {

    enabled: true,

    autoSignIn: true,

  },

  user: {

    additionalFields: {

      role: {

        type: 'string',

        required: false,

        defaultValue: 'customer',

        input: false,

      },

      mustChangePassword: {

        type: 'boolean',

        required: false,

        defaultValue: false,

        input: false,

      },

    },

  },

  trustedOrigins: getTrustedOrigins(),

  session: {

    expiresIn: 60 * 60 * 24 * 7,

    updateAge: 60 * 60 * 24,

  },

})


