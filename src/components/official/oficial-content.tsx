"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"

import { Loader2, Clock } from "lucide-react"
import Header from "@/components/header"
import { getActiveGameSession, getLatestResultsSession } from "@/app/actions/official-actions"
import { ParticipantView } from "@/components/official/participant-view"
import { ResultsScreen } from "@/components/official/results-screen"
import { DemoResultsView } from "@/components/official/demo-results-view"
import { SimulatedUsersBadge } from "@/components/demo/simulated-users-badge"
import { RefreshIndicator } from "@/components/demo/refresh-indicator"
import Link from "next/link"

type GamePhase = "waiting" | "playing" | "results"

export default function OfficialContent({ userId }: { userId: string }) {
	const [sessionId, setSessionId] = useState<string | null>(null)
	const [phase, setPhase] = useState<GamePhase>("waiting")
	const [loading, setLoading] = useState(true)
	// True when showing the seeded demo fallback (no live session running)
	const [isDemoFallback, setIsDemoFallback] = useState(false)

	useEffect(() => {
		async function checkSession() {
			try {
				// Prefer a live/active session; fall back to the most recent
				// RESULTS session so the seed data is always visible on a fresh boot.
				const activeSession = await getActiveGameSession()

				if (!activeSession) {
					// Demo fallback: show the latest completed session (seeded data)
					// instead of an empty "no event" message.
					const resultsSession = await getLatestResultsSession()
					if (resultsSession) {
						setSessionId(resultsSession.id)
						setPhase("results")
						setIsDemoFallback(true)
					}
					setLoading(false)
					return
				}

				// A live session exists — clear the demo fallback flag.
				setIsDemoFallback(false)
				setSessionId(activeSession.id)

				if (
					activeSession.status === "WAITING" ||
					activeSession.status === "IN_PROGRESS" ||
					activeSession.status === "REVIEW_4" ||
					activeSession.status === "REVIEW_8"
				) {
					setPhase("playing")
				} else if (activeSession.status === "RESULTS" || activeSession.status === "FINISHED") {
					setPhase("results")
				}

				setLoading(false)
			} catch (error) {
				console.error("Error checking session:", error)
				setLoading(false)
			}
		}

		checkSession()
		// Poll for status updates
		const interval = setInterval(checkSession, 4000)
		return () => clearInterval(interval)
	}, [])

	if (loading) {
		return (
			<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
				<div className="container mx-auto max-w-6xl space-y-16 px-4 py-6">
					<Header />
					<div className="flex items-center justify-center py-20">
						<Loader2 className="text-primary h-8 w-8 animate-spin" />
					</div>
				</div>
			</div>
		)
	}

	if (!sessionId) {
		return (
			<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
				<div className="container mx-auto max-w-6xl space-y-16 px-4 py-6">
					<Header />
					<Card className="border-2">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Clock className="h-6 w-6" />
								No hay evento activo
							</CardTitle>
							<CardDescription>El evento oficial aún no ha comenzado</CardDescription>
						</CardHeader>
						<CardContent>
							<Alert>
								<AlertDescription>
									<p>
										El próximo evento Quiz en Vivo de Ingeniería Simple se anunciará pronto.
										Vuelve a esta página durante la transmisión en vivo para participar.
									</p>
								</AlertDescription>
							</Alert>
							<Link href="/">
								<Button className="mt-4" variant="outline">
									Volver al inicio
								</Button>
							</Link>
						</CardContent>
					</Card>
				</div>
			</div>
		)
	}

	return (
		<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
			<div className="container mx-auto max-w-6xl space-y-16 px-4 py-6">
				<Header />

				<div className="space-y-6">
					<div className="text-center">
						<h1 className="text-4xl font-bold tracking-tight">
							<span className="text-primary">Quiz en Vivo</span>
							<br />
							<span className="text-foreground">Ingeniería Simple</span>
						</h1>
						<p className="text-muted-foreground mt-2">
							{phase === "playing" && "Responde las preguntas mientras se transmiten en vivo"}
							{phase === "results" && isDemoFallback && "Resultados del último evento"}
							{phase === "results" && !isDemoFallback && "Revisa tus resultados"}
							{phase === "waiting" && "Esperando que comience el evento"}
						</p>
						<div className="mt-3 flex flex-col items-center gap-1.5">
							<SimulatedUsersBadge />
							<RefreshIndicator intervalSeconds={4} />
						</div>
					</div>

					{phase === "playing" && <ParticipantView sessionId={sessionId} userId={userId} />}

					{/* Demo fallback: show aggregate ranking/charts from seeded data */}
					{phase === "results" && isDemoFallback && <DemoResultsView sessionId={sessionId} />}

					{/* Live results: show individual participant results */}
					{phase === "results" && !isDemoFallback && (
						<ResultsScreen sessionId={sessionId} userId={userId} />
					)}
				</div>
			</div>
		</div>
	)
}
