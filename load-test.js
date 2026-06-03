import http from "k6/http"
import { check, sleep } from "k6"

export const options = {
	stages: [
		{ duration: "30s", target: 50 }, // Ramp up to 50 users
		{ duration: "1m", target: 500 }, // Ramp up to 500 users
		{ duration: "30s", target: 500 }, // Stay at 500
		{ duration: "10s", target: 0 }, // Ramp down
	],
	thresholds: {
		http_req_duration: ["p(95)<500"], // 95% of requests must complete below 500ms
	},
}

// eslint-disable-next-line import/no-anonymous-default-export
export default function () {
	// Replace with your local or deployed URL
	// Ideally testing against a production-like build
	const BASE_URL = __ENV.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"

	const res = http.get(`${BASE_URL}/api/test-poll`)

	check(res, {
		"status is 200": (r) => r.status === 200,
		"duration < 500ms": (r) => r.timings.duration < 500,
	})

	// Simulate 2-3 second polling interval
	sleep(Math.random() * 1 + 2)
}
