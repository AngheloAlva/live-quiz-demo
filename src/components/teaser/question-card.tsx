"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { TeaserQuestion } from "@/types/teaser"
import { CheckCircle2, XCircle, Clock, RotateCcw } from "lucide-react"
import { saveTeaserAnswer } from "@/app/actions/teaser-actions"

interface QuestionCardProps {
	question: TeaserQuestion
	questionNumber: number
	totalQuestions: number
	userId: string
	onComplete: () => void
}

export function QuestionCard({
	question,
	questionNumber,
	totalQuestions,
	userId,
	onComplete,
}: QuestionCardProps) {
	const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
	const [isSubmitted, setIsSubmitted] = useState(false)
	const [isCorrect, setIsCorrect] = useState(false)
	const [timeLeft, setTimeLeft] = useState(60)
	const [timerActive, setTimerActive] = useState(true)
	const [attempts, setAttempts] = useState(1)
	const [questionStartTime] = useState(() => Date.now())

	useEffect(() => {
		if (!timerActive || timeLeft <= 0) return

		const timer = setInterval(() => {
			setTimeLeft((prev) => {
				const newTime = prev - 1
				if (newTime <= 0) {
					setTimerActive(false)
				}
				return Math.max(0, newTime)
			})
		}, 1000)

		return () => clearInterval(timer)
	}, [timeLeft, timerActive])

	const handleSubmit = async () => {
		if (selectedAnswer === null) return

		setIsSubmitted(true)
		setTimerActive(false)
		const correct = selectedAnswer === question.correctAnswer
		setIsCorrect(correct)

		// Calculate time spent (in seconds)
		const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)

		// Save answer to database
		await saveTeaserAnswer({
			userId,
			questionId: question.id,
			selectedAnswer,
			isCorrect: correct,
			attempts,
			timeSpent,
		})
	}

	const handleRetry = () => {
		// Reset all state for retry
		setSelectedAnswer(null)
		setIsSubmitted(false)
		setIsCorrect(false)
		setTimeLeft(60)
		setTimerActive(true)
		setAttempts((prev) => prev + 1)
	}

	const handleNext = () => {
		onComplete()
	}

	const progressPercentage = (timeLeft / 60) * 100

	return (
		<div className="flex items-center justify-center">
			<Card className="animate-fade-in w-full max-w-4xl border-2 shadow-2xl">
				<CardHeader>
					<div className="flex items-center justify-between">
						<CardDescription>
							Pregunta {questionNumber} de {totalQuestions}
						</CardDescription>
						<div className="flex items-center gap-2 text-sm font-medium">
							<Clock className="h-4 w-4" />
							<span className={timeLeft <= 10 ? "text-destructive" : ""}>{timeLeft}s</span>
						</div>
					</div>
					<Progress value={progressPercentage} className="h-2" />
					<CardTitle className="pt-4 text-2xl">{question.question}</CardTitle>
				</CardHeader>

				<CardContent className="w-full space-y-6">
					{!isSubmitted && (
						<div className="grid gap-3">
							{question.options.map((option, index) => (
								<Button
									key={index}
									variant={selectedAnswer === index ? "default" : "outline"}
									className="h-auto min-h-[60px] justify-start text-left text-base text-wrap whitespace-normal dark:text-white"
									onClick={() => setSelectedAnswer(index)}
									disabled={timeLeft === 0}
								>
									<span className="mr-3 flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-current">
										{String.fromCharCode(65 + index)}
									</span>
									{option}
								</Button>
							))}
						</div>
					)}

					{isSubmitted && (
						<div className="space-y-4">
							<div className="grid gap-3">
								{question.options.map((option, index) => (
									<div
										key={index}
										className={`flex items-start gap-3 rounded-lg border-2 p-4 ${
											index === question.correctAnswer
												? "border-green-500 bg-green-50 dark:bg-green-950/20"
												: index === selectedAnswer
													? "border-destructive bg-destructive/5"
													: "border-border"
										}`}
									>
										<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-current">
											{String.fromCharCode(65 + index)}
										</span>
										<div className="flex-1">
											<p className="text-base">{option}</p>
										</div>
										{index === question.correctAnswer && (
											<CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
										)}
										{index === selectedAnswer && !isCorrect && (
											<XCircle className="text-destructive h-6 w-6 shrink-0" />
										)}
									</div>
								))}
							</div>

							{isCorrect ? (
								<Alert className="border-green-500 bg-green-50 dark:bg-green-950/20 [&>svg]:text-green-600">
									<CheckCircle2 className="h-4 w-4" />
									<AlertDescription className="text-green-800 dark:text-green-200">
										¡Correcto! Has respondido bien la pregunta.
									</AlertDescription>
								</Alert>
							) : (
								<Alert className="border-destructive [&>svg]:text-destructive">
									<XCircle className="h-4 w-4" />
									<AlertDescription className="text-destructive">
										Respuesta incorrecta. No te preocupes, ¡puedes intentarlo de nuevo!
									</AlertDescription>
								</Alert>
							)}
						</div>
					)}

					<div className="flex gap-3">
						{!isSubmitted && (
							<Button
								onClick={handleSubmit}
								disabled={selectedAnswer === null || timeLeft === 0}
								className="w-full dark:text-white"
								size="lg"
							>
								Confirmar Respuesta
							</Button>
						)}

						{isSubmitted && !isCorrect && (
							<Button
								onClick={handleRetry}
								variant="outline"
								className="w-full dark:text-white"
								size="lg"
							>
								<RotateCcw className="h-4 w-4" />
								Intentar de Nuevo
							</Button>
						)}

						{isSubmitted && isCorrect && (
							<Button onClick={handleNext} className="w-full dark:text-white" size="lg">
								{questionNumber < totalQuestions ? "Siguiente Pregunta" : "Finalizar"}
							</Button>
						)}
					</div>

					{timeLeft === 0 && !isSubmitted && (
						<Alert className="border-yellow-500">
							<Clock className="h-4 w-4" />
							<AlertDescription>
								¡Se acabó el tiempo! Selecciona una respuesta para continuar.
							</AlertDescription>
						</Alert>
					)}
				</CardContent>
			</Card>
		</div>
	)
}
