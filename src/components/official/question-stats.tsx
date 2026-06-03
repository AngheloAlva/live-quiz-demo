"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, Users } from "lucide-react"
import { getQuestionStats } from "@/app/actions/official-actions"
import type { AdminStats } from "@/types/official"
import { motion } from "motion/react"

interface QuestionStatsProps {
	sessionId: string
	questionId: number
}

export function QuestionStats({ sessionId, questionId }: QuestionStatsProps) {
	const [stats, setStats] = useState<AdminStats | null>(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		async function loadStats() {
			try {
				const data = await getQuestionStats(sessionId, questionId)
				setStats(data)
			} catch (error) {
				console.error("Error loading stats:", error)
			} finally {
				setLoading(false)
			}
		}

		loadStats()
		// Refresh every 2 seconds while active
		const interval = setInterval(loadStats, 2000)
		return () => clearInterval(interval)
	}, [sessionId, questionId])

	if (loading || !stats) {
		return (
			<Card className="border-2">
				<CardContent className="p-6">
					<p className="text-muted-foreground text-center">Cargando estadísticas...</p>
				</CardContent>
			</Card>
		)
	}

	const mostVotedOption = stats.optionStats.reduce((prev, current) =>
		current.count > prev.count ? current : prev
	)

	const totalVotes = stats.totalAnswers

	return (
		<div className="grid gap-6 lg:grid-cols-2">
			{/* Main Chart - Broadcast Ready */}
			<Card className="gap- overflow-hidden border-2 pt-0 shadow-lg lg:col-span-2">
				<CardHeader className="bg-muted/50 py-4">
					<div className="flex items-center justify-between">
						<CardTitle className="flex items-center gap-2 text-2xl">
							<BarChart3 className="text-primary h-6 w-6" />
							Resultados en Tiempo Real
						</CardTitle>
						<div className="bg-primary/10 text-primary flex items-center gap-2 rounded-full px-4 py-1">
							<Users className="h-5 w-5" />
							<span className="font-bold">{totalVotes} Votos</span>
						</div>
					</div>
					<div className="mt-1">
						<h3 className="text-foreground text-xl font-semibold">{stats.questionText}</h3>
					</div>
				</CardHeader>

				<CardContent className="pt-2">
					<div className="space-y-6">
						<div className="space-y-6">
							{stats.optionStats.map((option, index) => {
								const isCorrect = index === stats.correctAnswer
								const isMostVoted = option.option === mostVotedOption.option

								return (
									<motion.div
										key={option.option}
										initial={{ opacity: 0, x: -20 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ duration: 0.5, delay: index * 0.1 }}
										className="relative"
									>
										<div className="mb-2 flex items-center justify-between">
											<div className="flex items-center gap-3">
												<div
													className={`flex h-8 min-w-8 items-center justify-center rounded-full border-2 font-bold ${
														isCorrect
															? "border-green-500 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
															: "border-muted-foreground/30 text-muted-foreground"
													}`}
												>
													{String.fromCharCode(65 + option.option)}
												</div>
												<span
													className={`text-lg font-medium ${isCorrect ? "text-green-600 dark:text-green-400" : ""}`}
												>
													{stats.options?.[option.option]}
												</span>
											</div>
											<div className="text-right">
												<span className="text-2xl font-bold">{option.percentage.toFixed(0)}%</span>
												<span className="text-muted-foreground ml-2 text-sm">({option.count})</span>
											</div>
										</div>

										<div className="bg-muted/30 h-2 w-full overflow-hidden rounded-full">
											<motion.div
												className={`h-full rounded-full ${
													isCorrect ? "bg-green-500" : isMostVoted ? "bg-primary" : "bg-primary/40"
												}`}
												initial={{ width: 0 }}
												animate={{ width: `${option.percentage}%` }}
												transition={{ type: "spring", stiffness: 50, damping: 15 }}
											/>
										</div>
									</motion.div>
								)
							})}
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
