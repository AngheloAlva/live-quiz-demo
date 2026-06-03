import http from "k6/http"
import { sleep } from "k6"

// Configuration
const BASE_URL = __ENV.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
const TOTAL_USERS = 1000

// Setup: Run once to seed users
export function setup() {
	console.log("Seeding users...")
	const res = http.post(`${BASE_URL}/api/test-admin/seed`, null, { timeout: "60s" }) // Increased timeout

	if (res.status !== 200) {
		console.error(`Seeding failed with status ${res.status}: ${res.body}`)
		// Fallback: generate IDs locally if seeding fails (assumes they might exist or we don't care about DB foreign keys for strictly load testing read paths, but for write paths we need them. )
		// Actually for write paths we strictly need them in DB. So we must throw.
		throw new Error(`Seeding failed: ${res.status}`)
	}

	const data = res.json()
	console.log(`Seeded ${data.count} users`)
	return data.users // Return user IDs to VUs
}

export const options = {
	scenarios: {
		game_simulation: {
			executor: "per-vu-iterations",
			vus: TOTAL_USERS,
			iterations: 100, // Keep running to check for questions
			maxDuration: "10m", // Run for 10 minutes maximum
		},
	},
	thresholds: {
		http_req_duration: ["p(95)<500"],
	},
}

// eslint-disable-next-line import/no-anonymous-default-export
export default function (userIds) {
	// Get unique user ID based on VU ID
	// __VU is 1-based, we map it to 0-based index
	const userIndex = (__VU - 1) % userIds.length
	const userId = userIds[userIndex]

	// State to track answered questions
	// k6 VUs are isolated, so this variable persists per VU
	let answeredQuestions = new Set()

	// 1. Poll for question
	const pollRes = http.get(`${BASE_URL}/api/test-poll`)

	if (pollRes.status === 200) {
		const data = pollRes.json()
		const session = data.session
		const question = data.question

		// If there is an active session and an active question
		if (session && question && question.questionId) {
			const qId = question.questionId

			// If we haven't answered this question yet
			if (!answeredQuestions.has(qId)) {
				// Simulate "thinking time" (random 1-10s)
				sleep(Math.random() * 9 + 1)

				// Submit answer
				const payload = JSON.stringify({
					userId: userId,
					sessionId: session.id,
					questionId: qId,
					selectedAnswer: Math.floor(Math.random() * 3),
					timeSpent: 5, // Mock time
				})

				const submitRes = http.post(`${BASE_URL}/api/test-admin/submit`, payload, {
					headers: { "Content-Type": "application/json" },
				})

				if (submitRes.status === 200) {
					answeredQuestions.add(qId)
				}
			}
		}
	}

	// Poll interval
	sleep(2)
}
