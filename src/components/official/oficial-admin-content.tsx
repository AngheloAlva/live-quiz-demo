"use client"

import { Loader2, Plus, Trophy, Download, BarChart3 } from "lucide-react"
import { useEffect, useState } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AdminDashboard } from "@/components/official/admin-dashboard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Header from "@/components/header"
import {
	finishGame,
	moveToRaffle,
	getFinalResults,
	activateQuestion,
	resumeFromReview,
	createGameSession,
	moveToNextQuestion,
	getSedeCorrectStats,
	getPerfectScoreUsers,
	getActiveGameSession,
	getSedeParticipationStats,
	getSessionQuestions,
} from "@/app/actions/official-actions"
import { SedeBarChart } from "@/components/official/sede-bar-chart"
import { QuestionReviewDialog } from "@/components/official/question-review-dialog"

import type { OfficialQuestion, ParticipantResults } from "@/types/official"

interface SedeStat {
	sede: string
	count: number
}

export default function OfficialAdminContent() {
	const [sessionId, setSessionId] = useState<string | null>(null)
	const [loading, setLoading] = useState(true)
	const [creating, setCreating] = useState(false)
	const [sessionName, setSessionName] = useState("")
	const [questionSet, setQuestionSet] = useState<"AM" | "PM">("AM")
	const [finalResults, setFinalResults] = useState<ParticipantResults[]>([])
	const [sedeParticipation, setSedeParticipation] = useState<SedeStat[]>([])
	const [sedeCorrect, setSedeCorrect] = useState<SedeStat[]>([])
	const [showCreateForm, setShowCreateForm] = useState(false)
	const [gameStatus, setGameStatus] = useState<string>("WAITING")
	const [questions, setQuestions] = useState<OfficialQuestion[]>([])

	useEffect(() => {
		async function checkSession() {
			try {
				const session = await getActiveGameSession()

				if (session) {
					setSessionId(session.id)
					setGameStatus(session.status)

					// Load results if game is finished
					if (session.status === "RESULTS" || session.status === "RAFFLE") {
						const [results, participation, correct, sessionQuestions] = await Promise.all([
							getFinalResults(session.id),
							getSedeParticipationStats(session.id),
							getSedeCorrectStats(session.id),
							getSessionQuestions(session.id),
						])
						setFinalResults(results)
						setSedeParticipation(participation)
						setSedeCorrect(correct)
						setQuestions(sessionQuestions)
					}
				}
				setLoading(false)
			} catch (error) {
				console.error("Error checking session:", error)
				setLoading(false)
			}
		}

		checkSession()
		// Poll for updates
		const interval = setInterval(checkSession, 4000)
		return () => clearInterval(interval)
	}, [])

	const handleCreateSession = async () => {
		if (!sessionName.trim()) {
			alert("Por favor ingresa un nombre para la sesión")
			return
		}

		setCreating(true)
		try {
			const session = await createGameSession(sessionName, new Date(), questionSet)
			setSessionId(session.id)
			setShowCreateForm(false)
			setSessionName("")
		} catch (error) {
			console.error("Error creating session:", error)
			alert("Error al crear la sesión")
		} finally {
			setCreating(false)
		}
	}

	const handleActivateQuestion = async (questionId: number) => {
		if (!sessionId) return
		try {
			await activateQuestion(sessionId, questionId)
		} catch (error) {
			console.error("Error activating question:", error)
			alert("Error al activar la pregunta")
		}
	}

	const handleMoveNext = async () => {
		if (!sessionId) return
		try {
			return await moveToNextQuestion(sessionId)
		} catch (error) {
			console.error("Error moving to next:", error)
			alert("Error al avanzar")
		}
	}

	const handleResumeFromReview = async () => {
		if (!sessionId) return
		try {
			await resumeFromReview(sessionId)
		} catch (error) {
			console.error("Error resuming:", error)
			alert("Error al reanudar")
		}
	}

	const handleFinishGame = async () => {
		if (!sessionId) return
		try {
			await finishGame(sessionId)
			const [results, participation, correct] = await Promise.all([
				getFinalResults(sessionId),
				getSedeParticipationStats(sessionId),
				getSedeCorrectStats(sessionId),
			])
			setFinalResults(results)
			setSedeParticipation(participation)
			setSedeCorrect(correct)
			setGameStatus("RESULTS")
		} catch (error) {
			console.error("Error finishing game:", error)
			alert("Error al finalizar el juego")
		}
	}

	const handleMoveToRaffle = async () => {
		if (!sessionId) return
		try {
			await moveToRaffle(sessionId)
			// Raffle functionality removed, just update status
			setGameStatus("RAFFLE")
		} catch (error) {
			console.error("Error moving to raffle:", error)
			alert("Error al iniciar sorteo")
		}
	}

	const handleExportExcel = async () => {
		if (!sessionId) return
		try {
			const users = await getPerfectScoreUsers(sessionId)

			// Create CSV content
			const headers = ["Nombre", "Email", "Sede"]
			const csvContent = [
				headers.join(","),
				...users.map((u) => `"${u.name}","${u.email}","${u.sede}"`),
			].join("\n")

			// Create blob and download
			const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
			const url = URL.createObjectURL(blob)
			const link = document.createElement("a")
			link.setAttribute("href", url)
			link.setAttribute("download", `puntajes_perfectos_${new Date().toISOString()}.csv`)
			document.body.appendChild(link)
			link.click()
			document.body.removeChild(link)
		} catch (error) {
			console.error("Error exporting excel:", error)
			alert("Error al exportar Excel")
		}
	}

	if (loading) {
		return (
			<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
				<div className="container mx-auto max-w-7xl space-y-16 px-4 py-6">
					<Header />
					<div className="flex items-center justify-center py-20">
						<Loader2 className="text-primary h-8 w-8 animate-spin" />
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
			<div className="container mx-auto max-w-6xl space-y-8 px-4 py-6">
				<Header />

				<div className="text-center">
					<h1 className="text-4xl font-bold tracking-tight">
						<span className="text-primary">Panel de Administración</span>
						<br />
						<span className="text-foreground">Quiz en Vivo</span>
					</h1>
				</div>

				{!sessionId && (
					<>
						{!showCreateForm ? (
							<Card className="border-2">
								<CardHeader>
									<CardTitle>No hay sesión activa</CardTitle>
									<CardDescription>Crea una nueva sesión para comenzar el evento</CardDescription>
								</CardHeader>
								<CardContent>
									<Button
										onClick={() => setShowCreateForm(true)}
										size="lg"
										className="w-full text-white"
									>
										<Plus className="h-5 w-5" />
										Crear Nueva Sesión
									</Button>
								</CardContent>
							</Card>
						) : (
							<Card className="border-2">
								<CardHeader>
									<CardTitle>Crear Nueva Sesión</CardTitle>
									<CardDescription>Configura una nueva sesión del evento oficial</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									<div className="space-y-2">
										<Label htmlFor="sessionName">Nombre de la Sesión</Label>
										<Input
											id="sessionName"
											placeholder="Ej: Sesión 9 de diciembre - 11:00"
											value={sessionName}
											onChange={(e) => setSessionName(e.target.value)}
										/>
									</div>

									<div className="space-y-2">
										<Label>Horario de Transmisión</Label>
										<div className="flex gap-4">
											<label className="hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-lg border p-3">
												<input
													type="radio"
													name="questionSet"
													value="AM"
													checked={questionSet === "AM"}
													onChange={(e) => setQuestionSet(e.target.value as "AM")}
													className="h-4 w-4"
												/>
												<span className="font-medium">Transmisión AM</span>
											</label>
											<label className="hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-lg border p-3">
												<input
													type="radio"
													name="questionSet"
													value="PM"
													checked={questionSet === "PM"}
													onChange={(e) => setQuestionSet(e.target.value as "PM")}
													className="h-4 w-4"
												/>
												<span className="font-medium">Transmisión PM</span>
											</label>
										</div>
									</div>

									<div className="flex gap-3">
										<Button
											onClick={handleCreateSession}
											disabled={creating}
											className="flex-1 text-white"
											size="lg"
										>
											{creating ? (
												<>
													<Loader2 className="h-4 w-4 animate-spin" />
													Creando...
												</>
											) : (
												"Crear Sesión"
											)}
										</Button>
										<Button onClick={() => setShowCreateForm(false)} variant="outline" size="lg">
											Cancelar
										</Button>
									</div>
								</CardContent>
							</Card>
						)}
					</>
				)}

				{sessionId && gameStatus !== "RESULTS" && gameStatus !== "RAFFLE" && (
					<>
						<AdminDashboard
							sessionId={sessionId}
							onActivateQuestion={handleActivateQuestion}
							onMoveNext={handleMoveNext}
							onResumeFromReview={handleResumeFromReview}
							onFinishGame={handleFinishGame}
							onMoveToRaffle={handleMoveToRaffle}
						/>
					</>
				)}

				{/* Final Results View */}
				{sessionId && gameStatus === "RESULTS" && (
					<div className="space-y-6">
						{/* Actions Card */}
						<Card className="border-2 bg-green-50 dark:bg-green-950/20">
							<CardHeader>
								<CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
									<Trophy className="h-6 w-6" />
									Acciones Finales
								</CardTitle>
								<CardDescription>
									Descarga la lista de ganadores con puntaje perfecto (10/10)
								</CardDescription>
							</CardHeader>
							<CardContent className="flex gap-3">
								<Button
									onClick={handleExportExcel}
									size="lg"
									className="flex-1 bg-green-600 font-bold text-white hover:bg-green-700"
								>
									<Download className="mr-2 h-5 w-5" />
									Exportar Puntajes Perfectos
								</Button>
							</CardContent>
						</Card>

						{questions.length > 0 && <QuestionReviewDialog questions={questions} />}

						{/* Graphs Grid */}
						<div className="grid gap-6 md:grid-cols-2">
							{/* Participation Graph */}
							<SedeBarChart
								data={sedeParticipation}
								color="var(--chart-1)"
								title="Participación por Sede"
								description="Participantes por sede"
							/>

							{/* Best Sede Graph */}
							<SedeBarChart
								data={sedeCorrect}
								title="Sedes con Más Aciertos"
								description="Total de respuestas correctas por sede"
								color="var(--chart-2)"
							/>
						</div>

						{/* Detailed Results Table */}
						<Card className="border-2">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<BarChart3 className="h-6 w-6" />
									Tabla de Posiciones
								</CardTitle>
								<CardDescription>Resumen de todos los participantes</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-3">
									<div className="grid grid-cols-4 gap-4 border-b pb-2 font-semibold">
										<div>Participante</div>
										<div>Sede</div>
										<div className="text-center">Correctas</div>
										<div className="text-center">Porcentaje</div>
									</div>
									{finalResults.slice(0, 50).map((result) => (
										<div
											key={result.userId}
											className={`grid grid-cols-4 gap-4 rounded-lg border-2 p-3 ${
												result.qualifiedForRaffle
													? "border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20"
													: ""
											}`}
										>
											<div>
												{result.userName}
												{result.qualifiedForRaffle && (
													<Trophy className="ml-2 inline h-4 w-4 text-yellow-600" />
												)}
											</div>
											<div className="text-muted-foreground">{result.sede}</div>
											<div className="text-center font-medium">{result.correctAnswers}/10</div>
											<div className="text-primary text-center font-bold">
												{result.percentage.toFixed(0)}%
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					</div>
				)}
			</div>
		</div>
	)
}
