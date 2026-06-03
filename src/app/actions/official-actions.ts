"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { preguntasAM, preguntasPM } from "@/types/official"
import type { AdminStats, ParticipantResults, OfficialQuestion } from "@/types/official"

// Helper to get questions based on session ID
async function getQuestionsForSession(sessionId: string): Promise<OfficialQuestion[]> {
	const session = await prisma.gameSession.findUnique({
		where: { id: sessionId },
		select: { questionSet: true },
	})

	if (!session) return preguntasAM // Default fallback

	return session.questionSet === "PM" ? preguntasPM : preguntasAM
}

// Create a new game session (Admin only)
export async function createGameSession(
	name: string,
	sessionDate: Date,
	questionSet: "AM" | "PM" = "AM"
) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const gameSession = await prisma.gameSession.create({
		data: {
			name,
			sessionDate,
			status: "WAITING",
			createdBy: session.user.id,
			totalQuestions: 10,
			questionSet,
		},
	})

	return gameSession
}

import { unstable_cache } from "next/cache"
import { revalidateTag } from "next/cache"

export const getActiveGameSession = unstable_cache(
	async () => {
		const gameSession = await prisma.gameSession.findFirst({
			where: {
				status: {
					in: ["WAITING", "IN_PROGRESS", "REVIEW_4", "REVIEW_8"],
				},
			},
			orderBy: {
				createdAt: "desc",
			},
		})

		return gameSession
	},
	["active-game-session"],
	{
		tags: ["game-session-active"],
		revalidate: 1,
	}
)

/**
 * Demo fallback: returns the most recent session in RESULTS (or FINISHED)
 * status when there is no live active session.  Used by the public /oficial
 * page to show populated seed data on a fresh boot.
 */
export async function getLatestResultsSession() {
	const gameSession = await prisma.gameSession.findFirst({
		where: {
			status: {
				in: ["RESULTS", "FINISHED"],
			},
		},
		orderBy: {
			createdAt: "desc",
		},
	})

	return gameSession
}

/**
 * Public ranking data for a completed session — no auth required.
 * Used by the demo fallback results view so any logged-in participant can see
 * aggregate seed data even if they have no personal answers in that session.
 */
export async function getPublicSedeRanking(sessionId: string) {
	// Perfect-score count by sede (all 10 questions correct)
	const perfectBySede = await prisma.$queryRaw<{ sede: string; count: bigint }[]>`
		SELECT
			COALESCE(u.sede, 'Sin sede') as sede,
			COUNT(DISTINCT u.id) as count
		FROM "user" u
		WHERE (
			SELECT COUNT(*)
			FROM official_answer oa
			WHERE oa."userId" = u.id
				AND oa."sessionId" = ${sessionId}
				AND oa."questionId" <= 10
				AND oa."isCorrect" = true
		) = 10
		GROUP BY u.sede
		ORDER BY count DESC
	`

	// Participation count by sede
	const participationBySede = await prisma.$queryRaw<{ sede: string; count: bigint }[]>`
		SELECT
			COALESCE(u.sede, 'Sin sede') as sede,
			COUNT(DISTINCT u.id) as count
		FROM "user" u
		JOIN official_answer oa ON oa."userId" = u.id
		WHERE oa."sessionId" = ${sessionId}
		GROUP BY u.sede
		ORDER BY count DESC
	`

	return {
		perfectBySede: perfectBySede.map((s) => ({ sede: s.sede, count: Number(s.count) })),
		participationBySede: participationBySede.map((s) => ({ sede: s.sede, count: Number(s.count) })),
	}
}

// Get game session by ID
export async function getGameSession(sessionId: string) {
	const gameSession = await prisma.gameSession.findUnique({
		where: { id: sessionId },
		include: {
			questionActivations: {
				orderBy: { activatedAt: "desc" },
			},
		},
	})

	return gameSession
}

// Start the game (Admin only)
export async function startGame(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const gameSession = await prisma.gameSession.update({
		where: { id: sessionId },
		data: {
			status: "IN_PROGRESS",
			startedAt: new Date(),
			currentQuestionIndex: -1, // Will be set to 0 when first question is activated
		},
	})

	revalidateTag("game-session-active")
	return gameSession
}

// Activate a question (Admin only)
export async function activateQuestion(sessionId: string, questionId: number) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	// Deactivate previous question if exists
	const activeQuestion = await prisma.questionActivation.findFirst({
		where: {
			sessionId,
			deactivatedAt: null,
		},
	})

	if (activeQuestion) {
		await prisma.questionActivation.update({
			where: { id: activeQuestion.id },
			data: { deactivatedAt: new Date() },
		})
	}

	// Activate new question (or reactivate if exists)
	const activation = await prisma.questionActivation.upsert({
		where: {
			sessionId_questionId: {
				sessionId,
				questionId,
			},
		},
		update: {
			deactivatedAt: null,
			activatedAt: new Date(), // Reset timer on reactivation
			duration: 60,
		},
		create: {
			sessionId,
			questionId,
			duration: 60,
		},
	})

	// Update game session
	await prisma.gameSession.update({
		where: { id: sessionId },
		data: {
			currentQuestionIndex: questionId - 1,
			status: "IN_PROGRESS", // Ensure status is IN_PROGRESS
		},
	})

	revalidateTag("current-question")
	revalidateTag("game-session-active")

	return activation
}

// Deactivate current question and move to next (Admin only)
export async function moveToNextQuestion(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const gameSession = await prisma.gameSession.findUnique({
		where: { id: sessionId },
	})

	if (!gameSession) {
		throw new Error("Sesión no encontrada")
	}

	// Deactivate current question
	const activeQuestion = await prisma.questionActivation.findFirst({
		where: {
			sessionId,
			deactivatedAt: null,
		},
	})

	if (activeQuestion) {
		await prisma.questionActivation.update({
			where: { id: activeQuestion.id },
			data: { deactivatedAt: new Date() },
		})
	}

	const nextIndex = gameSession.currentQuestionIndex + 1

	// Check if we need to move to review phase
	let newStatus = gameSession.status
	if (nextIndex === 4) {
		newStatus = "REVIEW_4"
	} else if (nextIndex === 8) {
		newStatus = "REVIEW_8"
	} else if (nextIndex >= 10) {
		newStatus = "FINISHED"
	}

	await prisma.gameSession.update({
		where: { id: sessionId },
		data: {
			status: newStatus,
			currentQuestionIndex: nextIndex,
		},
	})

	revalidateTag("current-question")
	revalidateTag("game-session-active")

	return { nextIndex, status: newStatus }
}

// Resume from review phase (Admin only)
export async function resumeFromReview(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	await prisma.gameSession.update({
		where: { id: sessionId },
		data: {
			status: "IN_PROGRESS",
		},
	})

	return { success: true }
}

// Submit participant answer
export async function submitOfficialAnswer(
	sessionId: string,
	questionId: number,
	selectedAnswer: number,
	timeSpent: number
) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	// Check if question is currently active
	const activeQuestion = await prisma.questionActivation.findFirst({
		where: {
			sessionId,
			questionId,
			deactivatedAt: null,
		},
	})

	if (!activeQuestion && questionId <= 10) {
		throw new Error("Esta pregunta no está activa")
	}

	// Check if user already answered this question
	const existingAnswer = await prisma.officialAnswer.findUnique({
		where: {
			sessionId_userId_questionId: {
				sessionId,
				userId: session.user.id,
				questionId,
			},
		},
	})

	if (existingAnswer) {
		throw new Error("Ya has respondido esta pregunta")
	}

	// Get correct answer
	const questions = await getQuestionsForSession(sessionId)
	const question = questions.find((q) => q.id === questionId)
	if (!question) {
		throw new Error("Pregunta no encontrada")
	}

	const isCorrect = selectedAnswer === question.correctAnswer

	// Save answer
	const answer = await prisma.officialAnswer.create({
		data: {
			sessionId,
			userId: session.user.id,
			questionId,
			selectedAnswer,
			isCorrect,
			timeSpent,
		},
	})

	return { success: true, answerId: answer.id }
}

// Get current active question for a session
// Get current active question for a session
export const getCurrentQuestion = unstable_cache(
	async (sessionId: string) => {
		const activation = await prisma.questionActivation.findFirst({
			where: {
				sessionId,
				deactivatedAt: null,
			},
			orderBy: {
				activatedAt: "desc",
			},
		})

		if (!activation) {
			return null
		}

		const timeElapsed = Math.floor((Date.now() - activation.activatedAt.getTime()) / 1000)
		const timeRemaining = Math.max(0, activation.duration - timeElapsed)

		// Fetch question details to include text and options
		// optimization: we could cache getQuestionsForSession too if needed, but it's small
		const questions = await getQuestionsForSession(sessionId)
		const questionDetails = questions.find((q) => q.id === activation.questionId)

		return {
			questionId: activation.questionId,
			activatedAt: activation.activatedAt,
			timeRemaining,
			...questionDetails, // Include question text and options
		}
	},
	["current-question-data"],
	{
		tags: ["current-question"],
		revalidate: 1,
	}
)

// Get user's answers for a session
export async function getUserAnswers(sessionId: string, userId?: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const targetUserId = userId || session.user.id

	const answers = await prisma.officialAnswer.findMany({
		where: {
			sessionId,
			userId: targetUserId,
		},
		orderBy: {
			questionId: "asc",
		},
	})

	return answers
}

// Get statistics for a specific question (Admin only)
export async function getQuestionStats(sessionId: string, questionId: number): Promise<AdminStats> {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const answers = await prisma.officialAnswer.findMany({
		where: {
			sessionId,
			questionId,
		},
		include: {
			user: {
				select: {
					sede: true,
				},
			},
		},
	})
	const totalAnswers = answers.length

	// Get question details first to know how many options
	const questions = await getQuestionsForSession(sessionId)
	const question = questions.find((q) => q.id === questionId)
	const optionCount = question?.options.length || 3

	// Calculate option stats using actual option count
	const optionCounts = new Map<number, number>()
	for (let i = 0; i < optionCount; i++) {
		optionCounts.set(i, 0)
	}

	answers.forEach((answer) => {
		const count = optionCounts.get(answer.selectedAnswer) || 0
		optionCounts.set(answer.selectedAnswer, count + 1)
	})

	const optionStats = Array.from(optionCounts.entries()).map(([option, count]) => ({
		option,
		count,
		percentage: totalAnswers > 0 ? (count / totalAnswers) * 100 : 0,
	}))

	// Calculate sede stats
	const sedeMap = new Map<string, { correct: number; total: number }>()

	answers.forEach((answer) => {
		const sede = answer.user.sede || "Sin sede"
		const stats = sedeMap.get(sede) || { correct: 0, total: 0 }
		stats.total += 1
		if (answer.isCorrect) {
			stats.correct += 1
		}
		sedeMap.set(sede, stats)
	})

	const sedeStats = Array.from(sedeMap.entries()).map(([sede, stats]) => ({
		sede,
		correctCount: stats.correct,
		totalCount: stats.total,
		percentage: (stats.correct / stats.total) * 100,
	}))

	// Sort by percentage descending
	sedeStats.sort((a, b) => b.percentage - a.percentage)

	// Get question details
	// This block is now redundant as question details are fetched earlier for optionCount
	// const questions = await getQuestionsForSession(sessionId)
	// const question = questions.find((q) => q.id === questionId)

	return {
		questionId,
		totalAnswers,
		optionStats,
		sedeStats,
		questionText: question?.question || "Pregunta no encontrada",
		options: question?.options || [],
		correctAnswer: question?.correctAnswer || 0,
	}
}

// Get overall statistics up to a certain question (for review phases)
export async function getOverallStats(sessionId: string, upToQuestion: number) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const answers = await prisma.officialAnswer.findMany({
		where: {
			sessionId,
			questionId: {
				lte: upToQuestion,
			},
		},
		include: {
			user: {
				select: {
					sede: true,
				},
			},
		},
	})

	// Calculate sede overall stats
	const sedeMap = new Map<string, { correct: number; total: number }>()

	answers.forEach((answer) => {
		const sede = answer.user.sede || "Sin sede"
		const stats = sedeMap.get(sede) || { correct: 0, total: 0 }
		stats.total += 1
		if (answer.isCorrect) {
			stats.correct += 1
		}
		sedeMap.set(sede, stats)
	})

	const sedeStats = Array.from(sedeMap.entries()).map(([sede, stats]) => ({
		sede,
		correctCount: stats.correct,
		totalCount: stats.total,
		percentage: (stats.correct / stats.total) * 100,
	}))

	// Sort by percentage descending
	sedeStats.sort((a, b) => b.percentage - a.percentage)

	return sedeStats
}

// Get count of users with perfect score (all correct) by sede up to a certain question
export async function getPerfectScoreCountBySede(sessionId: string, upToQuestion: number) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	// Get all users who have answered all questions correctly up to the target question
	const perfectScoreBySede = await prisma.$queryRaw<{ sede: string; count: bigint }[]>`
		SELECT 
			COALESCE(u.sede, 'Sin sede') as sede,
			COUNT(DISTINCT u.id) as count
		FROM "user" u
		WHERE (
			SELECT COUNT(*)
			FROM official_answer oa
			WHERE oa."userId" = u.id
				AND oa."sessionId" = ${sessionId}
				AND oa."questionId" <= ${upToQuestion}
				AND oa."isCorrect" = true
		) = ${upToQuestion}
		GROUP BY u.sede
		ORDER BY count DESC
	`

	return perfectScoreBySede.map((s) => ({
		sede: s.sede,
		perfectScoreCount: Number(s.count),
	}))
}

// Get final results and qualified participants
export async function getFinalResults(sessionId: string): Promise<ParticipantResults[]> {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const answers = await prisma.officialAnswer.findMany({
		where: {
			sessionId,
			questionId: {
				lte: 10, // Only main questions
			},
		},
		include: {
			user: {
				select: {
					id: true,
					name: true,
					sede: true,
				},
			},
		},
	})

	// Group by user
	const userMap = new Map<
		string,
		{
			name: string
			sede: string
			correct: number
			total: number
		}
	>()

	answers.forEach((answer) => {
		const userId = answer.user.id
		const stats = userMap.get(userId) || {
			name: answer.user.name,
			sede: answer.user.sede || "Sin sede",
			correct: 0,
			total: 0,
		}
		stats.total += 1
		if (answer.isCorrect) {
			stats.correct += 1
		}
		userMap.set(userId, stats)
	})

	const results: ParticipantResults[] = Array.from(userMap.entries()).map(([userId, stats]) => ({
		userId,
		userName: stats.name,
		sede: stats.sede,
		correctAnswers: stats.correct,
		totalAnswers: stats.total,
		percentage: (stats.correct / stats.total) * 100,
		qualifiedForRaffle: stats.total === 10 && stats.correct === 10,
		qualifiedForBonus: stats.total === 10 && stats.correct < 10,
	}))

	// Sort by correct answers descending
	results.sort((a, b) => b.correctAnswers - a.correctAnswers)

	return results
}

// Mark game as finished (Admin only)
export async function finishGame(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	await prisma.gameSession.update({
		where: { id: sessionId },
		data: {
			status: "RESULTS",
			finishedAt: new Date(),
		},
	})

	revalidateTag("game-session-active")
	return { success: true }
}

// Move to raffle phase (Admin only)
export async function moveToRaffle(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	await prisma.gameSession.update({
		where: { id: sessionId },
		data: {
			status: "RAFFLE",
		},
	})

	return { success: true }
}

// Get list of users qualified for raffle
export async function getQualifiedForRaffle(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	// Get all users who answered all 10 questions correctly
	const qualifiedUsers = await prisma.$queryRaw<{ userId: string; name: string; sede: string }[]>`
    SELECT 
      u.id as "userId",
      u.name,
      u.sede
    FROM "user" u
    WHERE (
      SELECT COUNT(*)
      FROM official_answer oa
      WHERE oa."userId" = u.id
        AND oa."sessionId" = ${sessionId}
        AND oa."questionId" <= 10
        AND oa."isCorrect" = true
    ) = 10
  `

	return qualifiedUsers
}

// Get count of users with perfect score so far (Admin only)
export async function getPerfectScoreCount(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	// Get current question index to know how many questions have been asked
	const gameSession = await prisma.gameSession.findUnique({
		where: { id: sessionId },
		select: { currentQuestionIndex: true },
	})

	if (!gameSession) return 0

	const questionsAsked = gameSession.currentQuestionIndex + 1
	if (questionsAsked === 0) return 0

	// Count users who have answered all asked questions correctly
	const perfectScoreCount = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(DISTINCT u.id) as count
    FROM "user" u
    WHERE (
      SELECT COUNT(*)
      FROM official_answer oa
      WHERE oa."userId" = u.id
        AND oa."sessionId" = ${sessionId}
        AND oa."questionId" <= ${questionsAsked}
        AND oa."isCorrect" = true
    ) = ${questionsAsked}
  `

	return Number(perfectScoreCount[0]?.count || 0)
}

// Get participation stats by sede (Admin only)
export async function getSedeParticipationStats(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const stats = await prisma.$queryRaw<{ sede: string; count: bigint }[]>`
    SELECT 
      COALESCE(u.sede, 'Sin sede') as sede,
      COUNT(DISTINCT u.id) as count
    FROM "user" u
    JOIN official_answer oa ON oa."userId" = u.id
    WHERE oa."sessionId" = ${sessionId}
    GROUP BY u.sede
    ORDER BY count DESC
  `

	return stats.map((s) => ({
		sede: s.sede,
		count: Number(s.count),
	}))
}

// Get correct answer stats by sede (Admin only)
export async function getSedeCorrectStats(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	// Count users with PERFECT SCORE (10/10 correct) by sede
	const stats = await prisma.$queryRaw<{ sede: string; count: bigint }[]>`
    SELECT 
      COALESCE(u.sede, 'Sin sede') as sede,
      COUNT(DISTINCT u.id) as count
    FROM "user" u
    WHERE u.id IN (
      SELECT oa."userId"
      FROM official_answer oa
      WHERE oa."sessionId" = ${sessionId}
      GROUP BY oa."userId"
      HAVING COUNT(*) = 10 AND SUM(CASE WHEN oa."isCorrect" THEN 1 ELSE 0 END) = 10
    )
    GROUP BY u.sede
    ORDER BY count DESC
  `

	return stats.map((s) => ({
		sede: s.sede,
		count: Number(s.count),
	}))
}

// Get users with perfect score (10/10) for Excel export (Admin only)
export async function getPerfectScoreUsers(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const users = await prisma.$queryRaw<{ name: string; email: string; sede: string }[]>`
    SELECT 
      u.name,
      u.email,
      COALESCE(u.sede, 'Sin sede') as sede
    FROM "user" u
    WHERE (
      SELECT COUNT(*)
      FROM official_answer oa
      WHERE oa."userId" = u.id
        AND oa."sessionId" = ${sessionId}
        AND oa."questionId" <= 10
        AND oa."isCorrect" = true
    ) = 10
    ORDER BY u.name ASC
  `

	return users
}

// Get all questions for a session (for results review)
export async function getSessionQuestions(sessionId: string) {
	const session = await prisma.gameSession.findUnique({
		where: { id: sessionId },
		select: { questionSet: true },
	})

	if (!session) return []

	return session.questionSet === "PM" ? preguntasPM : preguntasAM
}

// Add time to active question (Admin only)
export async function addTimeToQuestion(sessionId: string, seconds: 30 | 60) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	// Find active question
	const activeQuestion = await prisma.questionActivation.findFirst({
		where: {
			sessionId,
			deactivatedAt: null,
		},
		orderBy: {
			activatedAt: "desc",
		},
	})

	if (!activeQuestion) {
		throw new Error("No hay pregunta activa")
	}

	// Add seconds to activatedAt to extend the time (make it more recent)
	const newActivatedAt = new Date(activeQuestion.activatedAt.getTime() + seconds * 1000)

	await prisma.questionActivation.update({
		where: { id: activeQuestion.id },
		data: {
			activatedAt: newActivatedAt,
		},
	})

	revalidateTag("current-question")

	return { success: true, addedSeconds: seconds }
}

// Cancel a session (Admin only)
export async function cancelSession(sessionId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	// Deactivate current question if any
	const activeQuestion = await prisma.questionActivation.findFirst({
		where: {
			sessionId,
			deactivatedAt: null,
		},
	})

	if (activeQuestion) {
		await prisma.questionActivation.update({
			where: { id: activeQuestion.id },
			data: { deactivatedAt: new Date() },
		})
	}

	// Update session status to CANCELLED
	await prisma.gameSession.update({
		where: { id: sessionId },
		data: {
			status: "CANCELLED",
			finishedAt: new Date(),
		},
	})

	revalidateTag("game-session-active")
	revalidateTag("current-question")

	return { success: true }
}

// Get all teaser participants with their stats (Admin only)
export async function getTeaserParticipants() {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		throw new Error("No autorizado")
	}

	const users = await prisma.user.findMany({
		where: {
			teaserCompletedAt: { not: null },
		},
		select: {
			id: true,
			name: true,
			email: true,
			sede: true,
			teaserCompletedAt: true,
			teaserAnswers: {
				select: {
					isCorrect: true,
				},
			},
		},
		orderBy: {
			teaserCompletedAt: "asc",
		},
	})

	return users.map((user) => ({
		name: user.name,
		email: user.email,
		sede: user.sede || "Sin sede",
		completedAt: user.teaserCompletedAt,
		correctAnswers: user.teaserAnswers.filter((a) => a.isCorrect).length,
		totalAnswers: user.teaserAnswers.length,
	}))
}
