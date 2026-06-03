"use client"

import { Trophy, RotateCcw } from "lucide-react"
import Confetti from "react-confetti"
import { useEffect } from "react"
import Link from "next/link"

import { completeTeaserParticipation } from "@/app/actions/teaser-actions"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface CompletionScreenProps {
	userName: string
	userId: string
	onRestart: () => void
}

export function CompletionScreen({ userName, userId, onRestart }: CompletionScreenProps) {
	useEffect(() => {
		completeTeaserParticipation(userId)
	}, [userId])

	return (
		<div className="flex items-center justify-center">
			<Confetti recycle={false} numberOfPieces={200} />

			<Card className="animate-fade-in w-full max-w-3xl border-2 shadow-2xl">
				<CardHeader className="space-y-4 text-center">
					<div className="bg-primary/10 animate-bounce-slow mx-auto flex h-24 w-24 items-center justify-center rounded-full">
						<Trophy className="text-primary h-12 w-12" />
					</div>
					<div className="space-y-2">
						<CardTitle className="text-primary text-4xl font-bold">
							¡Felicitaciones, {userName}!
						</CardTitle>
						<CardDescription className="text-lg">
							Has completado el cuestionario de Ingeniería Simple
						</CardDescription>
					</div>
				</CardHeader>

				<CardContent className="space-y-6">
					{/* <div className="border-primary/20 from-primary/5 to-primary/10 rounded-lg border-2 bg-gradient-to-br p-6">
						<h3 className="mb-4 flex items-center gap-2 text-center text-xl font-semibold">
							<Info className="text-primary h-6 w-6" /> Información Importante
						</h3>
						<div className="space-y-4">
							<div className="flex items-start gap-3">
								<Calendar className="text-muted-foreground mt-1 h-5 w-5 shrink-0" />
								<div>
									<p className="font-medium">Evento Oficial</p>
									<p className="text-muted-foreground text-sm">
										17 de Diciembre - Participa en el evento oficial
									</p>
								</div>
							</div>
							<div className="flex items-start gap-3">
								<Gift className="text-muted-foreground mt-1 h-5 w-5 shrink-0" />
								<div>
									<p className="font-medium">Premios Disponibles</p>
									<p className="text-muted-foreground text-sm">
										En el evento oficial podrás ganar increíbles premios
									</p>
								</div>
							</div>
						</div>
					</div> */}

					<div className="bg-muted/50 rounded-lg p-4">
						<p className="text-muted-foreground text-center text-sm">
							Gracias por tu participación en el cuestionario. El día martes 30 de diciembre se
							entregarán los resultados del sorteo.
						</p>
					</div>


					<div className="flex gap-3">
						<Button onClick={onRestart} variant="outline" className="flex-1" size="lg">
							<RotateCcw className="h-4 w-4" />
							Practicar de Nuevo
						</Button>
						<Button className="flex-1 text-white" size="lg" asChild>
							<Link href="/">Ir al Inicio</Link>
						</Button>
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
