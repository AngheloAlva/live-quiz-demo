"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Trophy, Users } from "lucide-react"
import { getPublicSedeRanking } from "@/app/actions/official-actions"
import { SedeBarChart } from "./sede-bar-chart"

interface DemoResultsViewProps {
	sessionId: string
}

interface RankingData {
	perfectBySede: { sede: string; count: number }[]
	participationBySede: { sede: string; count: number }[]
}

/**
 * Demo fallback results view — shown when there is no live active session.
 * Displays the aggregate ranking and participation charts from the seeded
 * completed session so the page always looks populated on a fresh boot.
 * Does not require the user to have personal answers in this session.
 */
export function DemoResultsView({ sessionId }: DemoResultsViewProps) {
	const [data, setData] = useState<RankingData | null>(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		async function loadData() {
			try {
				const result = await getPublicSedeRanking(sessionId)
				setData(result)
			} catch (error) {
				console.error("Error loading demo results:", error)
			} finally {
				setLoading(false)
			}
		}

		loadData()
	}, [sessionId])

	if (loading) {
		return (
			<Card className="border-2">
				<CardContent className="p-6">
					<p className="text-muted-foreground text-center">Cargando resultados...</p>
				</CardContent>
			</Card>
		)
	}

	if (!data) {
		return null
	}

	const totalPerfect = data.perfectBySede.reduce((sum, s) => sum + s.count, 0)
	const totalParticipants = data.participationBySede.reduce((sum, s) => sum + s.count, 0)

	return (
		<div className="space-y-6">
			{/* Summary card */}
			<Card className="border-primary/30 border-2">
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Trophy className="text-primary h-6 w-6" />
						Resultados del Último Evento
					</CardTitle>
					<CardDescription>
						Ranking final por sede — evento demostración completado
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="flex flex-wrap gap-6">
						<div className="bg-primary/10 rounded-lg p-4 text-center">
							<p className="text-primary text-3xl font-bold">{totalParticipants}</p>
							<p className="text-muted-foreground text-sm">participantes</p>
						</div>
						<div className="rounded-lg bg-yellow-500/10 p-4 text-center">
							<p className="text-3xl font-bold text-yellow-600">{totalPerfect}</p>
							<p className="text-muted-foreground text-sm">puntaje perfecto (10/10)</p>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Perfect score ranking by sede */}
			<Card className="border-2">
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Trophy className="h-5 w-5 text-yellow-500" />
						Ranking de Sedes — Puntaje Perfecto
					</CardTitle>
					<CardDescription>Sedes con más jugadores que respondieron 10/10 correctas</CardDescription>
				</CardHeader>
				<CardContent>
					{data.perfectBySede.length === 0 ? (
						<div className="py-8 text-center">
							<Users className="text-muted-foreground mx-auto mb-2 h-12 w-12" />
							<p className="text-muted-foreground">Sin datos de puntaje perfecto</p>
						</div>
					) : (
						<div className="space-y-2">
							{data.perfectBySede.map((item, index) => (
								<div
									key={item.sede}
									className="flex items-center justify-between rounded-lg border p-3"
								>
									<div className="flex items-center gap-3">
										<span className="text-muted-foreground w-6 text-center font-bold">
											{index + 1}
										</span>
										<span className="font-semibold">{item.sede}</span>
									</div>
									<span className="text-primary text-xl font-bold">{item.count}</span>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* Charts */}
			<div className="grid gap-6 lg:grid-cols-2">
				<SedeBarChart
					data={data.participationBySede}
					title="Participación por Sede"
					description="Total de participantes por sede"
					color="var(--chart-1)"
				/>
				<SedeBarChart
					data={data.perfectBySede}
					title="Puntaje Perfecto por Sede"
					description="Jugadores con 10/10 correctas por sede"
					color="var(--chart-2)"
				/>
			</div>
		</div>
	)
}
