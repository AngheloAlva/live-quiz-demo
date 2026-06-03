"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Clock, CheckCircle2 } from "lucide-react"
import { motion } from "motion/react"
import { WaitingLoader } from "./waiting-loader"
import { GameCompletionScreen } from "./game-completion-screen"
import { RefreshIndicator } from "@/components/demo/refresh-indicator"

import {
	submitOfficialAnswer,
	getCurrentQuestion,
	getUserAnswers,
	getGameSession,
} from "@/app/actions/official-actions"
import { SedeRanking } from "./sede-ranking"

interface ParticipantViewProps {
	sessionId: string
	userId: string
}

interface CurrentQuestion {
	questionId: number
	activatedAt: Date
	timeRemaining: number
	question: string
	options: string[]
}

export function ParticipantView({ sessionId, userId }: ParticipantViewProps) {
	const [currentQuestion, setCurrentQuestion] = useState<CurrentQuestion | null>(null)
	const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [hasAnswered, setHasAnswered] = useState(false)
	const [questionStartTime] = useState(() => Date.now())
	const [gameStatus, setGameStatus] = useState<string>("WAITING")
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1)

	// Poll for current question and session status
	useEffect(() => {
		async function checkState() {
			const [questionData, session] = await Promise.all([
				getCurrentQuestion(sessionId),
				getGameSession(sessionId),
			])

			// Cast the response to CurrentQuestion since we know it includes details now
			const question = questionData as unknown as CurrentQuestion | null
			setCurrentQuestion(question)

			if (session) {
				setGameStatus(session.status)
				setCurrentQuestionIndex(session.currentQuestionIndex)
			}

			if (question) {
				// Check if user has already answered this question
				const answers = await getUserAnswers(sessionId)
				const answered = answers.find((a) => a.questionId === question.questionId)
				setHasAnswered(!!answered)
			}
		}

		checkState()
		const interval = setInterval(checkState, 2000)
		return () => clearInterval(interval)
	}, [sessionId])

	// Update timer
	useEffect(() => {
		if (!currentQuestion || hasAnswered) return

		const interval = setInterval(() => {
			setCurrentQuestion((prev) => {
				if (!prev) return null
				const newTimeRemaining = prev.timeRemaining - 1
				return {
					...prev,
					timeRemaining: Math.max(0, newTimeRemaining),
				}
			})
		}, 1000)

		return () => clearInterval(interval)
	}, [currentQuestion, hasAnswered])

	const handleSubmit = useCallback(async () => {
		if (selectedAnswer === null || !currentQuestion) return

		setIsSubmitting(true)
		try {
			const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)
			await submitOfficialAnswer(sessionId, currentQuestion.questionId, selectedAnswer, timeSpent)
			setHasAnswered(true)
			setSelectedAnswer(null)
		} catch (error) {
			console.error("Error submitting answer:", error)
			alert("Error al enviar la respuesta. Por favor intenta de nuevo.")
		} finally {
			setIsSubmitting(false)
		}
	}, [selectedAnswer, currentQuestion, sessionId, questionStartTime])

	// Auto-submit when time runs out
	useEffect(() => {
		if (
			currentQuestion?.timeRemaining === 0 &&
			selectedAnswer !== null &&
			!hasAnswered &&
			!isSubmitting
		) {
			handleSubmit()
		}
	}, [currentQuestion?.timeRemaining, selectedAnswer, hasAnswered, isSubmitting, handleSubmit])

	if (!currentQuestion || currentQuestion.timeRemaining === 0) {
		// Show stats if in progress (between questions) or in review
		// Show waiting message if in progress (between questions)
		if (gameStatus === "IN_PROGRESS" && currentQuestionIndex >= 0) {
			return (
				<Card className="border-2">
					<CardContent className="pt-6">
						<WaitingLoader
							message="Esperando siguiente pregunta..."
							subMessage={`La pregunta ${currentQuestionIndex + 1} ha finalizado`}
						/>
					</CardContent>
				</Card>
			)
		}

		if (gameStatus === "REVIEW_4" || gameStatus === "REVIEW_8") {
			return (
				<div className="space-y-6">
					<SedeRanking sessionId={sessionId} upToQuestion={gameStatus === "REVIEW_4" ? 4 : 8} />
					<div className="text-center">
						<p className="text-muted-foreground animate-pulse">
							Fase de revisión. El juego continuará pronto...
						</p>
					</div>
				</div>
			)
		}

		// Show completion screen when game is finished
		if (gameStatus === "FINISHED" || gameStatus === "RESULTS" || currentQuestionIndex >= 10) {
			return <GameCompletionScreen sessionId={sessionId} userId={userId} />
		}

		return (
			<Card className="border-2">
				<CardContent className="pt-6">
					<WaitingLoader
						message="Esperando pregunta..."
						subMessage="Mantente atento a la transmisión"
					/>
				</CardContent>
			</Card>
		)
	}

	const progressPercentage = (currentQuestion.timeRemaining / 60) * 100

	return (
		<Card className="border-2 shadow-2xl">
			<CardHeader>
				<div className="flex items-center justify-between">
					<CardDescription>Pregunta {currentQuestion.questionId} de 10</CardDescription>

					<div className="flex items-center gap-2 text-sm font-medium">
						<Clock className="h-4 w-4" />
						<span className={currentQuestion.timeRemaining <= 10 ? "text-destructive" : ""}>
							{currentQuestion.timeRemaining}s
						</span>
					</div>
				</div>
				<Progress value={progressPercentage} className="h-2" />
				<CardTitle className="pt-4 text-2xl">{currentQuestion.question}</CardTitle>
				<RefreshIndicator intervalSeconds={2} className="mt-1" />
			</CardHeader>

			<CardContent className="space-y-6">
				{!hasAnswered ? (
					<>
						<div className="grid gap-3">
							{currentQuestion.options.map((option, index) => (
								<Button
									key={index}
									variant={selectedAnswer === index ? "default" : "outline"}
									className="h-auto min-h-[60px] justify-start text-left text-base text-wrap whitespace-normal dark:text-white"
									onClick={() => setSelectedAnswer(index)}
									disabled={currentQuestion.timeRemaining === 0 || isSubmitting}
								>
									<span className="mr-3 flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-current">
										{String.fromCharCode(65 + index)}
									</span>
									{option}
								</Button>
							))}
						</div>

						<Button
							onClick={handleSubmit}
							disabled={
								selectedAnswer === null || currentQuestion.timeRemaining === 0 || isSubmitting
							}
							className="w-full dark:text-white"
							size="lg"
						>
							{isSubmitting ? "Enviando..." : "Confirmar Respuesta"}
						</Button>
					</>
				) : (
					<motion.div
						initial={{ opacity: 0, scale: 0.9 }}
						animate={{ opacity: 1, scale: 1 }}
						transition={{ type: "spring", stiffness: 200, damping: 20 }}
					>
						<Alert className="bg-green-50 dark:bg-green-950/20 [&>svg]:text-green-500">
							<CheckCircle2 className="h-5 w-5 text-green-500" />
							<AlertDescription className="text-green-800 dark:text-green-200">
								<span className="font-semibold">¡Respuesta enviada!</span>
								Espera a la siguiente pregunta.
							</AlertDescription>
						</Alert>
					</motion.div>
				)}
			</CardContent>
		</Card>
	)
}
