"use client"

import { useEffect, useState } from "react"
import { Trophy, CheckCircle2, XCircle, Home } from "lucide-react"
import { motion } from "motion/react"
import Confetti from "react-confetti"
import { useRouter } from "next/navigation"
import Link from "next/link"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getUserAnswers, getSessionQuestions } from "@/app/actions/official-actions"
import type { OfficialQuestion } from "@/types/official"

interface GameCompletionScreenProps {
	sessionId: string
	userId: string
}

interface Answer {
	questionId: number
	selectedAnswer: number
	isCorrect: boolean
}

export function GameCompletionScreen({ sessionId, userId }: GameCompletionScreenProps) {
	const router = useRouter()
	const [answers, setAnswers] = useState<Answer[]>([])
	const [questions, setQuestions] = useState<OfficialQuestion[]>([])
	const [loading, setLoading] = useState(true)
	const [windowSize, setWindowSize] = useState({ width: 0, height: 0 })
	const [secondsRemaining, setSecondsRemaining] = useState(60)

	useEffect(() => {
		setWindowSize({
			width: window.innerWidth,
			height: window.innerHeight,
		})
	}, [])

	useEffect(() => {
		async function loadData() {
			try {
				const [answersData, questionsData] = await Promise.all([
					getUserAnswers(sessionId, userId),
					getSessionQuestions(sessionId),
				])
				setAnswers(answersData as Answer[])
				setQuestions(questionsData)
			} catch (error) {
				console.error("Error loading data:", error)
			} finally {
				setLoading(false)
			}
		}

		loadData()
	}, [sessionId, userId])

	// Auto-redirect to home after 60 seconds to prevent excessive polling
	useEffect(() => {
		const countdown = setInterval(() => {
			setSecondsRemaining((prev) => {
				if (prev <= 1) {
					router.push("/")
					return 0
				}
				return prev - 1
			})
		}, 1000)

		return () => clearInterval(countdown)
	}, [router])

	if (loading) {
		return (
			<Card className="border-2">
				<CardContent className="p-6">
					<p className="text-muted-foreground text-center">Cargando resultados...</p>
				</CardContent>
			</Card>
		)
	}

	const mainAnswers = answers.filter((a) => a.questionId <= 10)
	const correctCount = mainAnswers.filter((a) => a.isCorrect).length
	const isPerfectScore = correctCount === 10 && mainAnswers.length === 10

	return (
		<div className="space-y-6">
			{isPerfectScore && (
				<Confetti
					width={windowSize.width}
					height={windowSize.height}
					recycle={false}
					numberOfPieces={300}
				/>
			)}

			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
			>
				<Card className="border-2 shadow-2xl">
					<CardHeader className="text-center">
						<motion.div
							initial={{ scale: 0 }}
							animate={{ scale: 1 }}
							transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
							className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full ${
								isPerfectScore ? "bg-yellow-100 dark:bg-yellow-900/30" : "bg-primary/10"
							}`}
						>
							<Trophy
								className={`h-10 w-10 ${isPerfectScore ? "text-yellow-500" : "text-primary"}`}
							/>
						</motion.div>
						<CardTitle className="text-3xl font-bold">
							{isPerfectScore ? "¡Felicitaciones! 🎉" : "¡Gracias por participar!"}
						</CardTitle>
						<CardDescription className="text-lg">Has completado el Quiz en Vivo</CardDescription>
						<p className="text-muted-foreground mt-2 text-sm">
							Redirigiendo al inicio en {secondsRemaining}s...
						</p>
					</CardHeader>

					<CardContent className="space-y-6">
						{/* Score Summary */}
						<div className="bg-muted/50 rounded-lg p-6 text-center">
							<p className="text-muted-foreground mb-2 text-lg">Tu puntaje:</p>
							<p className="text-4xl font-bold">
								<span className={isPerfectScore ? "text-yellow-500" : "text-primary"}>
									{correctCount}
								</span>
								<span className="text-muted-foreground"> / 10</span>
							</p>
							<p className="text-muted-foreground mt-2 text-sm">respuestas correctas</p>
						</div>

						{/* Answer Summary */}
						<div className="space-y-3">
							<h3 className="font-semibold">Resumen de respuestas:</h3>
							<div className="grid gap-2">
								{questions.slice(0, 10).map((question) => {
									const userAnswer = answers.find((a) => a.questionId === question.id)
									const answered = !!userAnswer
									const isCorrect = userAnswer?.isCorrect

									return (
										<motion.div
											key={question.id}
											initial={{ opacity: 0, x: -20 }}
											animate={{ opacity: 1, x: 0 }}
											transition={{ delay: question.id * 0.05 }}
											className={`flex items-center justify-between rounded-lg border p-3 ${
												!answered
													? "border-muted bg-muted/20"
													: isCorrect
														? "border-green-500/30 bg-green-50 dark:bg-green-950/20"
														: "border-red-500/30 bg-red-50 dark:bg-red-950/20"
											}`}
										>
											<div className="flex items-center gap-3">
												<span className="bg-muted flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold">
													{question.id}
												</span>
												<span className="line-clamp-1 max-w-[200px] text-sm sm:max-w-none">
													{question.question}
												</span>
											</div>
											{answered ? (
												isCorrect ? (
													<CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
												) : (
													<XCircle className="h-5 w-5 shrink-0 text-red-600" />
												)
											) : (
												<span className="text-muted-foreground text-xs">No respondida</span>
											)}
										</motion.div>
									)
								})}
							</div>
						</div>

						{/* CTA */}
						<div className="pt-4">
							<Button asChild className="w-full text-white" size="lg">
								<Link href="/">
									<Home className="h-5 w-5" />
									Ir al Inicio
								</Link>
							</Button>
						</div>
					</CardContent>
				</Card>
			</motion.div>
		</div>
	)
}
