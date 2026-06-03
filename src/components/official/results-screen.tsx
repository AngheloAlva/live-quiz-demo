"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Trophy, CheckCircle2, XCircle } from "lucide-react"
import { getUserAnswers, getSessionQuestions } from "@/app/actions/official-actions"
import type { OfficialQuestion } from "@/types/official"
import Confetti from "react-confetti"

interface ResultsScreenProps {
	sessionId: string
	userId: string
}

interface Answer {
	questionId: number
	selectedAnswer: number
	isCorrect: boolean
}

export function ResultsScreen({ sessionId, userId }: ResultsScreenProps) {
	const [answers, setAnswers] = useState<Answer[]>([])
	const [questions, setQuestions] = useState<OfficialQuestion[]>([])
	const [loading, setLoading] = useState(true)
	const [showConfetti, setShowConfetti] = useState(false)

	useEffect(() => {
		async function loadData() {
			try {
				const [answersData, questionsData] = await Promise.all([
					getUserAnswers(sessionId, userId),
					getSessionQuestions(sessionId),
				])

				setAnswers(answersData as Answer[])
				setQuestions(questionsData)

				// Show confetti if 100% correct
				const mainQuestions = answersData.filter((a: Answer) => a.questionId <= 10)
				if (mainQuestions.length === 10 && mainQuestions.every((a: Answer) => a.isCorrect)) {
					setShowConfetti(true)
				}
			} catch (error) {
				console.error("Error loading data:", error)
			} finally {
				setLoading(false)
			}
		}

		loadData()
	}, [sessionId, userId])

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
	const totalCount = 10
	const percentage = totalCount > 0 ? (correctCount / totalCount) * 100 : 0
	const isPerfectScore = correctCount === 10 && totalCount === 10

	return (
		<div className="space-y-6">
			{showConfetti && <Confetti recycle={false} numberOfPieces={500} />}

			{/* Overall Results */}
			<Card
				className={`border-2 ${isPerfectScore ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20" : ""}`}
			>
				<CardHeader>
					<CardTitle className="flex items-center justify-between">
						<span>Resultados Finales</span>
						<span className="text-primary text-4xl font-bold">{percentage.toFixed(0)}%</span>
					</CardTitle>
					<CardDescription>
						Respondiste correctamente {correctCount} de {totalCount} preguntas
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					{isPerfectScore && (
						<Alert className="border-yellow-500 bg-yellow-100 dark:bg-yellow-950/30">
							<Trophy className="h-5 w-5 text-yellow-600" />
							<AlertDescription className="text-yellow-800 dark:text-yellow-200">
								<p className="text-lg font-bold">¡Felicitaciones! 🎉</p>
								<p className="mt-2">
									Has respondido correctamente todas las preguntas. ¡Excelente trabajo!
								</p>
							</AlertDescription>
						</Alert>
					)}

					{!isPerfectScore && (
						<Alert>
							<AlertDescription>
								Gracias por participar. Revisa las respuestas correctas a continuación para aprender
								más sobre tecnología e innovación.
							</AlertDescription>
						</Alert>
					)}
				</CardContent>
			</Card>

			{/* Question by Question Review */}
			<Card className="border-2">
				<CardHeader>
					<CardTitle>Revisión de Respuestas</CardTitle>
					<CardDescription>Revisa las respuestas correctas de cada pregunta</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{questions.map((question) => {
							const userAnswer = answers.find((a) => a.questionId === question.id)

							return (
								<div key={question.id} className="rounded-lg border-2 p-4">
									<div className="mb-3 flex items-start justify-between">
										<h4 className="font-semibold">
											Pregunta {question.id}: {question.question}
										</h4>
										{userAnswer ? (
											userAnswer.isCorrect ? (
												<CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
											) : (
												<XCircle className="h-6 w-6 shrink-0 text-red-600" />
											)
										) : (
											<span className="text-muted-foreground text-sm">No respondida</span>
										)}
									</div>

									<div className="space-y-2">
										{question.options.map((option, index) => (
											<div
												key={index}
												className={`rounded border-2 p-2 text-sm ${
													index === question.correctAnswer
														? "border-green-500 bg-green-50 dark:bg-green-950/20"
														: userAnswer?.selectedAnswer === index
															? "border-red-500 bg-red-50 dark:bg-red-950/20"
															: "border-border"
												}`}
											>
												<span className="font-medium">{String.fromCharCode(65 + index)}.</span>{" "}
												{option}
												{index === question.correctAnswer && (
													<span className="ml-2 text-xs font-semibold text-green-600">
														(Respuesta Correcta)
													</span>
												)}
												{userAnswer?.selectedAnswer === index &&
													index !== question.correctAnswer && (
														<span className="ml-2 text-xs font-semibold text-red-600">
															(Tu respuesta)
														</span>
													)}
											</div>
										))}
									</div>
								</div>
							)
						})}
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
