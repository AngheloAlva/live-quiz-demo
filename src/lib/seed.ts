/**
 * Demo seed data.
 *
 * Used by:
 *   - src/lib/prisma.ts  – in-memory PGlite bootstrap (runs on every cold start)
 *   - prisma/seed.ts     – `pnpm prisma db seed` convenience script
 *
 * The function is fully idempotent: it checks for the demo admin user before
 * inserting anything, so running it twice is safe.
 */

import { hashPassword } from "better-auth/crypto"
import { PrismaClient } from "@/generated/prisma/client"
import { SEDES } from "@/types/teaser"
import { preguntasAM } from "@/types/official"

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const DEMO_ADMIN_EMAIL = "admin@demo.com"
export const DEMO_ADMIN_PASSWORD = "demo1234"

const DEMO_PARTICIPANT_COUNT = 12

// Spread participants across several sedes for visible stats
const PARTICIPANT_SEDES = [
	"Antofagasta",
	"La Serena",
	"Valparaíso",
	"Viña del Mar",
	"Santiago Centro",
	"Providencia",
	"San Bernardo",
	"Concepción",
	"Temuco",
	"Puerto Montt",
	"Rancagua",
	"Online",
] satisfies (typeof SEDES)[number][]

// ---------------------------------------------------------------------------
// seedDemo
// ---------------------------------------------------------------------------

export async function seedDemo(prisma: PrismaClient): Promise<void> {
	// Idempotency guard – skip everything if the admin already exists
	const existing = await prisma.user.findUnique({
		where: { email: DEMO_ADMIN_EMAIL },
	})
	if (existing) {
		console.log("[seed] Demo data already present, skipping.")
		return
	}

	console.log("[seed] Seeding demo data…")

	const now = new Date()

	// ------------------------------------------------------------------
	// 1. Admin user
	// ------------------------------------------------------------------
	const adminId = "demo-admin-0000000001"

	// better-auth stores credentials in the `account` table with its own
	// scrypt-based hash. We import `hashPassword` from `better-auth/crypto`
	// so the hash is 100% compatible with the runtime email/password flow.
	const hashedPassword = await hashPassword(DEMO_ADMIN_PASSWORD)

	await prisma.user.create({
		data: {
			id: adminId,
			name: "Demo Admin",
			email: DEMO_ADMIN_EMAIL,
			emailVerified: true,
			role: "admin",
			sede: "Santiago Centro",
			createdAt: now,
			updatedAt: now,
		},
	})

	// Create the credential account row that better-auth email/password flow
	// reads when authenticating.
	await prisma.account.create({
		data: {
			id: "demo-account-admin-0001",
			accountId: adminId,
			providerId: "credential",
			userId: adminId,
			password: hashedPassword,
			createdAt: now,
			updatedAt: now,
		},
	})

	// ------------------------------------------------------------------
	// 2. Regular participant users
	// ------------------------------------------------------------------
	const participantIds: string[] = []

	for (let i = 0; i < DEMO_PARTICIPANT_COUNT; i++) {
		const userId = `demo-user-${String(i + 1).padStart(10, "0")}`
		const sedeIndex = i % PARTICIPANT_SEDES.length
		const sede = PARTICIPANT_SEDES[sedeIndex]
		const email = `participant${i + 1}@demo.com`
		const password = await hashPassword("demo1234")
		const completedTeaser = i < 8 // first 8 have completed the teaser

		await prisma.user.create({
			data: {
				id: userId,
				name: `Participant Demo ${i + 1}`,
				email,
				emailVerified: true,
				role: "user",
				sede,
				teaserStartedAt: now,
				teaserCompletedAt: completedTeaser ? now : null,
				createdAt: now,
				updatedAt: now,
			},
		})

		await prisma.account.create({
			data: {
				id: `demo-account-user-${String(i + 1).padStart(4, "0")}`,
				accountId: userId,
				providerId: "credential",
				userId,
				password,
				createdAt: now,
				updatedAt: now,
			},
		})

		participantIds.push(userId)
	}

	// ------------------------------------------------------------------
	// 3. Teaser answers for the users who completed it
	// ------------------------------------------------------------------
	const TEASER_QUESTIONS = [1, 2, 3]
	const TEASER_CORRECT = [1, 0, 1] // correctAnswer index per question

	for (const userId of participantIds.slice(0, 8)) {
		for (let qi = 0; qi < TEASER_QUESTIONS.length; qi++) {
			const questionId = TEASER_QUESTIONS[qi]
			const correct = qi % 2 === 0 // alternate correct/incorrect for variety
			await prisma.teaserAnswer.create({
				data: {
					userId,
					questionId,
					selectedAnswer: correct ? TEASER_CORRECT[qi] : (TEASER_CORRECT[qi] + 1) % 3,
					isCorrect: correct,
					attempts: 1,
					timeSpent: 15 + qi * 5,
					createdAt: now,
				},
			})
		}
	}

	// ------------------------------------------------------------------
	// 4. GameSession in RESULTS state (shows final results view + charts)
	// ------------------------------------------------------------------
	const sessionId = "demo-game-session-0001"

	await prisma.gameSession.create({
		data: {
			id: sessionId,
			name: "Sesión Demo AM",
			sessionDate: now,
			status: "RESULTS",
			currentQuestionIndex: 9, // all 10 questions answered (index 0-9)
			totalQuestions: 10,
			questionSet: "AM",
			createdBy: adminId,
			startedAt: new Date(now.getTime() - 30 * 60_000), // started 30 min ago
			finishedAt: now,
			createdAt: now,
			updatedAt: now,
		},
	})

	// QuestionActivation rows for all 10 questions
	for (let qi = 0; qi < 10; qi++) {
		await prisma.questionActivation.create({
			data: {
				sessionId,
				questionId: qi + 1,
				activatedAt: new Date(now.getTime() - (10 - qi) * 2 * 60_000),
				deactivatedAt: new Date(now.getTime() - (10 - qi - 1) * 2 * 60_000),
				duration: 60,
			},
		})
	}

	// ------------------------------------------------------------------
	// 5. OfficialAnswer rows — 10 participants × 10 questions
	// ------------------------------------------------------------------
	// We use the first 10 participants; vary correctness per sede for visible charts
	const questions = preguntasAM.slice(0, 10)

	for (let pi = 0; pi < 10; pi++) {
		const userId = participantIds[pi]
		for (let qi = 0; qi < questions.length; qi++) {
			const q = questions[qi]
			// Participants in even positions tend to answer correctly
			const isCorrect = pi % 3 !== 2
			const selected = isCorrect ? q.correctAnswer : (q.correctAnswer + 1) % q.options.length

			await prisma.officialAnswer.create({
				data: {
					sessionId,
					userId,
					questionId: q.id,
					selectedAnswer: selected,
					isCorrect,
					timeSpent: 10 + qi * 3 + pi,
					answeredAt: new Date(now.getTime() - (10 - qi) * 2 * 60_000 + pi * 3_000),
				},
			})
		}
	}

	console.log(
		`[seed] Done. Admin: ${DEMO_ADMIN_EMAIL} / ${DEMO_ADMIN_PASSWORD}. ` +
			`Participants: ${DEMO_PARTICIPANT_COUNT}. Official answers: ${10 * 10}.`,
	)
}
