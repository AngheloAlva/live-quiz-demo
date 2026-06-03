"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Medal, Users } from "lucide-react"
import { getPerfectScoreCountBySede } from "@/app/actions/official-actions"
import { SimulatedUsersBadge } from "@/components/demo/simulated-users-badge"

interface SedeRankingProps {
	sessionId: string
	upToQuestion: number
}

interface SedePerfectScore {
	sede: string
	perfectScoreCount: number
}

export function SedeRanking({ sessionId, upToQuestion }: SedeRankingProps) {
	const [sedeStats, setSedeStats] = useState<SedePerfectScore[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		async function loadStats() {
			try {
				const data = await getPerfectScoreCountBySede(sessionId, upToQuestion)
				setSedeStats(data)
			} catch (error) {
				console.error("Error loading sede stats:", error)
			} finally {
				setLoading(false)
			}
		}

		loadStats()
	}, [sessionId, upToQuestion])

	if (loading) {
		return (
			<Card className="border-2">
				<CardContent className="p-6">
					<p className="text-muted-foreground text-center">Cargando ranking...</p>
				</CardContent>
			</Card>
		)
	}

	const getMedalIcon = (position: number) => {
		if (position === 0) return <Trophy className="h-6 w-6 text-yellow-500" />
		if (position === 1) return <Medal className="h-6 w-6 text-gray-400" />
		if (position === 2) return <Medal className="h-6 w-6 text-amber-600" />
		return null
	}

	const totalPerfect = sedeStats.reduce((sum, s) => sum + s.perfectScoreCount, 0)

	return (
		<Card className="0 border-2">
			<CardHeader>
				<CardTitle className="text-primary flex items-center justify-between gap-2">
					<span className="flex items-center gap-2">
						<Trophy className="h-6 w-6" />
						Ranking de Sedes
					</span>
					<SimulatedUsersBadge label="en vivo" className="text-xs" />
				</CardTitle>
				<CardDescription>
					Jugadores con todas las respuestas correctas hasta la pregunta {upToQuestion}
				</CardDescription>
			</CardHeader>
			<CardContent>
				{sedeStats.length === 0 ? (
					<div className="py-8 text-center">
						<Users className="text-muted-foreground mx-auto mb-2 h-12 w-12" />
						<p className="text-muted-foreground">Aún no hay jugadores con puntaje perfecto</p>
					</div>
				) : (
					<div className="space-y-3">
						<div className="bg-primary/10 mb-4 rounded-lg p-3 text-center">
							<p className="text-lg font-semibold">
								<span className="text-primary text-2xl">{totalPerfect}</span> jugadores con puntaje
								perfecto
							</p>
						</div>
						{sedeStats.map((sede, index) => (
							<div
								key={sede.sede}
								className={`flex items-center justify-between rounded-lg border-2 p-4 transition-colors ${
									index < 3 ? "border-primary/20 bg-primary/20/5" : "border-border"
								}`}
							>
								<div className="flex items-center gap-4">
									<div className="flex h-10 w-10 items-center justify-center">
										{getMedalIcon(index) || (
											<span className="text-muted-foreground text-lg font-bold">{index + 1}</span>
										)}
									</div>
									<div>
										<p className="font-semibold">{sede.sede}</p>
									</div>
								</div>
								<div className="text-right">
									<p className="text-primary text-2xl font-bold">{sede.perfectScoreCount}</p>
									<p className="text-muted-foreground text-xs">jugadores</p>
								</div>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	)
}
