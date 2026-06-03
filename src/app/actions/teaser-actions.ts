"use server"

import { revalidatePath } from "next/cache"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export interface RegisterUserInput {
	name: string
	email: string
	sede: string
}

export interface SaveAnswerInput {
	userId: string
	questionId: number
	selectedAnswer: number
	isCorrect: boolean
	attempts: number
	timeSpent: number
}

/**
 * Registers a user for the teaser or returns existing user
 */
export async function registerTeaserUser(data: RegisterUserInput) {
	try {
		// Check if user already exists
		let userId: string | null = null

		const userExists = await prisma.user.findUnique({
			where: { email: data.email },
		})

		if (userExists) {
			// Update sede and teaserStartedAt if not set
			const user = await prisma.user.update({
				where: { id: userExists.id },
				data: {
					sede: data.sede,
					teaserStartedAt: userExists.teaserStartedAt ?? new Date(),
				},
				select: { id: true },
			})
			userId = user.id
		} else {
			// Create new user
			const session = await auth.api.signUpEmail({
				body: {
					name: data.name,
					sede: data.sede,
					email: data.email,
					password: "password",
					teaserStartedAt: new Date(),
				},
			})
			userId = session.user.id
		}

		return { success: true, userId }
	} catch (error) {
		console.error("Error registering user:", error)
		return { success: false, error: "Failed to register user" }
	}
}

/**
 * Saves an answer for a user
 */
export async function saveTeaserAnswer(data: SaveAnswerInput) {
	try {
		const answer = await prisma.teaserAnswer.create({
			data: {
				userId: data.userId,
				questionId: data.questionId,
				selectedAnswer: data.selectedAnswer,
				isCorrect: data.isCorrect,
				attempts: data.attempts,
				timeSpent: data.timeSpent,
			},
		})

		return { success: true, answerId: answer.id }
	} catch (error) {
		console.error("Error saving answer:", error)
		return { success: false, error: "Failed to save answer" }
	}
}

/**
 * Marks the teaser as completed for a user
 */
export async function completeTeaserParticipation(userId: string) {
	try {
		await prisma.user.update({
			where: { id: userId },
			data: { teaserCompletedAt: new Date() },
		})

		revalidatePath("/teaser")
		return { success: true }
	} catch (error) {
		console.error("Error completing teaser:", error)
		return { success: false, error: "Failed to complete teaser" }
	}
}

/**
 * Gets user statistics
 */
export async function getUserStats(userId: string) {
	try {
		const user = await prisma.user.findUnique({
			where: { id: userId },
			include: {
				teaserAnswers: {
					orderBy: { createdAt: "asc" },
				},
			},
		})

		if (!user) {
			return { success: false, error: "User not found" }
		}

		return { success: true, user }
	} catch (error) {
		console.error("Error getting user stats:", error)
		return { success: false, error: "Failed to get stats" }
	}
}

/**
 * Checks if an email has already completed the teaser
 */
export async function hasCompletedTeaser(email: string) {
	try {
		const user = await prisma.user.findFirst({
			where: {
				email,
				teaserCompletedAt: { not: null },
			},
		})

		return { success: true, hasCompleted: !!user }
	} catch (error) {
		console.error("Error checking completion:", error)
		return { success: false, error: "Failed to check completion" }
	}
}

/**
 * Gets teaser leaderboard statistics by sede
 */
export async function getTeaserLeaderboard() {
	try {
		const users = await prisma.user.findMany({
			where: {
				teaserCompletedAt: { not: null },
			},
			include: {
				teaserAnswers: true,
			},
			orderBy: {
				teaserCompletedAt: "asc",
			},
		})

		// Calculate stats by sede
		const statsBySede = users.reduce(
			(acc, user) => {
				if (!user.sede) return acc

				if (!acc[user.sede]) {
					acc[user.sede] = {
						sede: user.sede,
						totalParticipants: 0,
						completedParticipants: 0,
						averageTime: 0,
					}
				}

				acc[user.sede].completedParticipants += 1

				const totalTime = user.teaserAnswers.reduce((sum, answer) => sum + answer.timeSpent, 0)
				acc[user.sede].averageTime += totalTime

				return acc
			},
			{} as Record<
				string,
				{
					sede: string
					totalParticipants: number
					completedParticipants: number
					averageTime: number
				}
			>
		)

		// Calculate averages
		Object.values(statsBySede).forEach((stats) => {
			if (stats.completedParticipants > 0) {
				stats.averageTime = Math.round(stats.averageTime / stats.completedParticipants)
			}
		})

		return { success: true, stats: Object.values(statsBySede) }
	} catch (error) {
		console.error("Error getting leaderboard:", error)
		return { success: false, error: "Failed to get leaderboard" }
	}
}

/**
 * Gets total participation statistics
 */
export async function getTeaserStatistics() {
	try {
		const [totalUsers, completedUsers, totalAnswers] = await Promise.all([
			prisma.user.count({
				where: {
					teaserStartedAt: { not: null },
				},
			}),
			prisma.user.count({
				where: {
					teaserCompletedAt: { not: null },
				},
			}),
			prisma.teaserAnswer.count(),
		])

		return {
			success: true,
			stats: {
				totalParticipants: totalUsers,
				completedParticipants: completedUsers,
				totalAnswers,
				completionRate: totalUsers > 0 ? Math.round((completedUsers / totalUsers) * 100) : 0,
			},
		}
	} catch (error) {
		console.error("Error getting statistics:", error)
		return { success: false, error: "Failed to get statistics" }
	}
}
