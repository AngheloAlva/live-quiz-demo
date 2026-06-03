import { prismaAdapter } from "better-auth/adapters/prisma"
import { nextCookies } from "better-auth/next-js"
import { admin } from "better-auth/plugins/admin"
import { betterAuth } from "better-auth"

import { prisma } from "./prisma"

export const auth = betterAuth({
	database: prismaAdapter(prisma, {
		provider: "postgresql",
	}),
	emailAndPassword: {
		enabled: true,
	},
	user: {
		additionalFields: {
			sede: {
				input: true,
				type: "string",
				unique: false,
				required: true,
			},
			teaserStartedAt: {
				type: "date",
				unique: false,
				required: false,
			},
		},
	},
	plugins: [admin(), nextCookies()],
})
