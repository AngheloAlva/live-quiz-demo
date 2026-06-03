import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, SkipForward, BarChart3, Trophy, Clock, Loader2, Plus } from "lucide-react"
import { SimulatedUsersBadge } from "@/components/demo/simulated-users-badge"
import type { GameSessionStatus, OfficialQuestion } from "@/types/official"
import { QuestionStats } from "./question-stats"
import { SedeRanking } from "./sede-ranking"
import { motion, AnimatePresence } from "motion/react"
import {
	getCurrentQuestion,
	getGameSession,
	getPerfectScoreCount,
	addTimeToQuestion,
} from "@/app/actions/official-actions"

interface AdminDashboardProps {
	sessionId: string
	onActivateQuestion: (questionId: number) => Promise<void>
	onMoveNext: () => Promise<{ nextIndex: number; status: string } | void>
	onResumeFromReview: () => Promise<void>
	onFinishGame: () => Promise<void>
	onMoveToRaffle: () => Promise<void>
}

interface GameState {
	status: GameSessionStatus
	currentQuestionIndex: number
	activeQuestionId: number | null
	timeRemaining: number
	perfectScoreCount: number
	activeQuestion: OfficialQuestion | null
}

export function AdminDashboard({
	sessionId,
	onActivateQuestion,
	onMoveNext,
	onResumeFromReview,
	onFinishGame,
	onMoveToRaffle,
}: AdminDashboardProps) {
	const [gameState, setGameState] = useState<GameState>({
		status: "WAITING",
		currentQuestionIndex: -1,
		activeQuestionId: null,
		timeRemaining: 60,
		perfectScoreCount: 0,
		activeQuestion: null,
	})

	// Loading states for buttons
	const [isActivating, setIsActivating] = useState(false)
	const [isMovingNext, setIsMovingNext] = useState(false)
	const [isResuming, setIsResuming] = useState(false)
	const [isFinishing, setIsFinishing] = useState(false)
	const [isAddingTime, setIsAddingTime] = useState(false)

	// Initial sync
	useEffect(() => {
		const syncState = async () => {
			try {
				const [session, activeQuestionData, perfectCount] = await Promise.all([
					getGameSession(sessionId),
					getCurrentQuestion(sessionId),
					getPerfectScoreCount(sessionId),
				])

				if (session) {
					setGameState((prev) => ({
						...prev,
						status: session.status as GameSessionStatus,
						currentQuestionIndex: session.currentQuestionIndex,
						activeQuestionId: activeQuestionData?.questionId || null,
						timeRemaining: activeQuestionData?.timeRemaining || 0,
						perfectScoreCount: perfectCount,
						activeQuestion: activeQuestionData
							? (activeQuestionData as unknown as OfficialQuestion)
							: null,
					}))
				}
			} catch (error) {
				console.error("Error syncing state:", error)
			}
		}

		syncState()
	}, [sessionId])

	// Timer effect
	useEffect(() => {
		let interval: NodeJS.Timeout

		if (gameState.status === "IN_PROGRESS" && gameState.timeRemaining > 0) {
			interval = setInterval(() => {
				setGameState((prev) => ({
					...prev,
					timeRemaining: Math.max(0, prev.timeRemaining - 1),
				}))
			}, 1000)
		}

		return () => {
			if (interval) clearInterval(interval)
		}
	}, [gameState.status, gameState.timeRemaining])

	// Poll for perfect score count and participant count updates
	useEffect(() => {
		const interval = setInterval(async () => {
			try {
				const perfectCount = await getPerfectScoreCount(sessionId)
				setGameState((prev) => ({
					...prev,
					perfectScoreCount: perfectCount,
				}))
			} catch (error) {
				console.error("Error fetching counts:", error)
			}
		}, 5000)

		return () => clearInterval(interval)
	}, [sessionId])

	const handleActivateQuestion = async (questionId: number) => {
		setIsActivating(true)
		try {
			await onActivateQuestion(questionId)
			// Fetch the new active question details
			const activeQuestionData = await getCurrentQuestion(sessionId)

			setGameState((prev) => ({
				...prev,
				status: "IN_PROGRESS",
				activeQuestionId: questionId,
				currentQuestionIndex: questionId - 1,
				timeRemaining: 60,
				activeQuestion: activeQuestionData
					? (activeQuestionData as unknown as OfficialQuestion)
					: null,
			}))
		} finally {
			setIsActivating(false)
		}
	}

	const handleMoveNext = async () => {
		setIsMovingNext(true)
		try {
			const result = await onMoveNext()
			if (result) {
				setGameState((prev) => ({
					...prev,
					status: result.status as GameSessionStatus,
					currentQuestionIndex: result.nextIndex,
					activeQuestionId: null,
					activeQuestion: null,
				}))
			}
		} finally {
			setIsMovingNext(false)
		}
	}

	const handleResumeFromReview = async () => {
		setIsResuming(true)
		try {
			await onResumeFromReview()
			setGameState((prev) => ({
				...prev,
				status: "IN_PROGRESS",
			}))
		} finally {
			setIsResuming(false)
		}
	}

	const handleFinishGame = async () => {
		setIsFinishing(true)
		try {
			await onFinishGame()
		} finally {
			setIsFinishing(false)
		}
	}

	const handleAddTime = async (seconds: 30 | 60) => {
		setIsAddingTime(true)
		try {
			await addTimeToQuestion(sessionId, seconds)
			// Refresh current question to get updated time
			const activeQuestionData = await getCurrentQuestion(sessionId)
			if (activeQuestionData) {
				setGameState((prev) => ({
					...prev,
					activeQuestion: activeQuestionData as unknown as OfficialQuestion,
					timeRemaining: activeQuestionData.timeRemaining,
				}))
			}
		} catch (error) {
			console.error("Error adding time:", error)
			alert("Error al agregar tiempo")
		} finally {
			setIsAddingTime(false)
		}
	}

	const getStatusText = () => {
		switch (gameState.status) {
			case "WAITING":
				return "Esperando inicio"
			case "IN_PROGRESS":
				return "Juego en curso"
			case "REVIEW_4":
				return "Revisión - Pregunta 4"
			case "REVIEW_8":
				return "Revisión - Pregunta 8"
			case "FINISHED":
				return "Juego finalizado"
			case "RESULTS":
				return "Mostrando resultados"
			case "RAFFLE":
				return "Sorteo"
			default:
				return "Desconocido"
		}
	}

	return (
		<div className="space-y-6">
			{/* Game Status Card */}
			<Card className="bg-card/50 border-2 backdrop-blur-sm">
				<CardHeader>
					<CardTitle className="flex items-center justify-between">
						<span>Panel de Control - Administrador</span>
						<span
							className={`rounded-full px-4 py-1 text-sm font-bold shadow-sm ${
								gameState.status === "IN_PROGRESS"
									? "border-green-500 bg-green-500/20 text-green-500"
									: gameState.status === "WAITING"
										? "border-yellow-500 bg-yellow-500/20 text-yellow-500"
										: "border-primary bg-primary/20 text-primary"
							}`}
						>
							{getStatusText()}
						</span>
					</CardTitle>
					<CardDescription>Control del Quiz en Vivo</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="flex items-center justify-between">
						<p className="text-muted-foreground text-sm">
							Pregunta actual: {gameState.currentQuestionIndex + 1} / 10
						</p>

						<div className="flex items-center gap-6">
							<SimulatedUsersBadge />
							<div className="flex items-center gap-2">
								<Trophy className="h-5 w-5 text-yellow-500" />
								<span className="text-sm">
									Puntaje Perfecto:{" "}
									<strong className="text-yellow-600">{gameState.perfectScoreCount}</strong>
								</span>
							</div>
							<div className="flex items-center gap-2">
								<Clock className="h-5 w-5" />
								<span className="text-muted-foreground text-sm">
									Tiempo: <strong>{gameState.timeRemaining}s</strong>
								</span>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Question Control */}
			<AnimatePresence mode="wait">
				{gameState.status === "WAITING" && gameState.currentQuestionIndex === -1 && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -20 }}
					>
						<Card className="border-primary/20 bg-primary/5 border-2">
							<CardHeader>
								<CardTitle className="text-2xl">Iniciar Juego</CardTitle>
								<CardDescription>Activa la primera pregunta para comenzar</CardDescription>
							</CardHeader>
							<CardContent>
								<Button
									size="lg"
									onClick={() => handleActivateQuestion(1)}
									disabled={isActivating}
									className="w-full font-bold text-white shadow-lg transition-all hover:scale-[1.02]"
								>
									{isActivating ? (
										<>
											<Loader2 className="h-6 w-6 animate-spin" />
											Activando...
										</>
									) : (
										<>
											<Play className="h-6 w-6" />
											Iniciar con Pregunta 1
										</>
									)}
								</Button>
							</CardContent>
						</Card>
					</motion.div>
				)}

				{gameState.status === "IN_PROGRESS" && gameState.activeQuestion && (
					<motion.div
						initial={{ opacity: 0, scale: 0.95 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.95 }}
						className="space-y-6"
					>
						<QuestionStats sessionId={sessionId} questionId={gameState.activeQuestion.id} />

						<div className="flex flex-wrap gap-3">
							{/* Time extension buttons */}
							<div className="flex gap-2">
								<Button
									size="lg"
									onClick={() => handleAddTime(30)}
									disabled={isAddingTime}
									variant="outline"
									className="border-green-500 text-green-600 hover:bg-green-50"
								>
									{isAddingTime ? (
										<Loader2 className="h-4 w-4 animate-spin" />
									) : (
										<>
											<Plus className="h-4 w-4" />
											30s
										</>
									)}
								</Button>
								<Button
									size="lg"
									onClick={() => handleAddTime(60)}
									disabled={isAddingTime}
									variant="outline"
									className="border-green-500 text-green-600 hover:bg-green-50"
								>
									{isAddingTime ? (
										<Loader2 className="h-4 w-4 animate-spin" />
									) : (
										<>
											<Plus className="h-4 w-4" />
											60s
										</>
									)}
								</Button>
							</div>

							{gameState.currentQuestionIndex < 10 && (
								<Button
									size="lg"
									onClick={handleMoveNext}
									disabled={isMovingNext}
									className="flex-1 font-bold text-white shadow-md"
								>
									{isMovingNext ? (
										<>
											<Loader2 className="h-6 w-6 animate-spin" />
											Procesando...
										</>
									) : (
										<>
											<SkipForward className="h-6 w-6" />
											Siguiente Pregunta
										</>
									)}
								</Button>
							)}
						</div>
					</motion.div>
				)}

				{/* State between questions (IN_PROGRESS but no active question) */}
				{gameState.status === "IN_PROGRESS" && !gameState.activeQuestion && (
					<motion.div
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -20 }}
					>
						<Card className="border-primary/20 bg-primary/5 border-2">
							<CardHeader>
								<CardTitle className="text-2xl">Siguiente Pregunta</CardTitle>
								<CardDescription>
									Pregunta {gameState.currentQuestionIndex} finalizada. Listo para activar la
									siguiente.
								</CardDescription>
							</CardHeader>
							<CardContent>
								<Button
									size="lg"
									onClick={() => handleActivateQuestion(gameState.currentQuestionIndex + 1)}
									disabled={isActivating}
									className="w-full font-bold text-white shadow-lg transition-all hover:scale-[1.02]"
								>
									{isActivating ? (
										<>
											<Loader2 className="h-6 w-6 animate-spin" />
											Activando...
										</>
									) : (
										<>
											<Play className="h-6 w-6" />
											Activar Pregunta {gameState.currentQuestionIndex + 1}
										</>
									)}
								</Button>
							</CardContent>
						</Card>
					</motion.div>
				)}

				{/* Review phases */}
				{(gameState.status === "REVIEW_4" || gameState.status === "REVIEW_8") && (
					<motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
						<Card className="border-primary/20 border-2 pt-0 shadow-xl">
							<CardHeader className="bg-primary/10 py-4">
								<CardTitle className="flex items-center gap-2 text-2xl text-primary">
									<BarChart3 className="h-8 w-8" />
									Fase de Revisión
								</CardTitle>
								<CardDescription className="text-lg">
									Mostrando ranking de sedes después de la pregunta{" "}
									{gameState.status === "REVIEW_4" ? "4" : "8"}
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-6 pt-6">
								<SedeRanking
									sessionId={sessionId}
									upToQuestion={gameState.status === "REVIEW_4" ? 4 : 8}
								/>
								<Button
									onClick={handleResumeFromReview}
									disabled={isResuming}
									className="w-full text-white"
									size="lg"
								>
									{isResuming ? (
										<>
											<Loader2 className="h-5 w-5 animate-spin" />
											Reanudando...
										</>
									) : (
										"Continuar con siguiente pregunta"
									)}
								</Button>
							</CardContent>
						</Card>
					</motion.div>
				)}

				{/* Finished state */}
				{gameState.status === "FINISHED" && (
					<motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
						<Card className="border-primary/20 border-2 pt-0 shadow-xl">
							<CardHeader className="bg-primary/10 py-4">
								<CardTitle className="flex items-center gap-2 text-2xl text-primary">
									<Trophy className="h-8 w-8" />
									Juego Finalizado
								</CardTitle>
								<CardDescription className="text-lg">
									Todas las preguntas han sido respondidas
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4 pt-6">
								<Button
									onClick={handleFinishGame}
									disabled={isFinishing}
									className="w-full text-white"
									size="lg"
								>
									{isFinishing ? (
										<>
											<Loader2 className="h-5 w-5 animate-spin" />
											Finalizando...
										</>
									) : (
										"Mostrar Resultados Finales"
									)}
								</Button>
							</CardContent>
						</Card>
					</motion.div>
				)}

				{/* Results state */}
				{gameState.status === "RESULTS" && (
					<motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
						<Card className="border-primary border-2 shadow-xl">
							<CardHeader className="bg-primary/10">
								<CardTitle className="text-2xl text-primary">
									Resultados Finales
								</CardTitle>
								<CardDescription className="text-lg">
									Revisa las respuestas correctas y ganadores
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-6 pt-6">
								<p className="text-muted-foreground text-center text-lg">
									Los participantes ahora pueden ver sus resultados
								</p>
								<Button onClick={onMoveToRaffle} className="w-full text-lg" size="lg">
									<Trophy className="h-6 w-6" />
									Proceder al Sorteo
								</Button>
							</CardContent>
						</Card>
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	)
}
