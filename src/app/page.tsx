import { Trophy } from "lucide-react"
import Link from "next/link"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Header from "@/components/header"

export default function HomePage() {
	return (
		<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
			<div className="container mx-auto px-4 py-16">
				<div className="mx-auto max-w-5xl space-y-12">
					<div className="animate-fade-in space-y-10 text-center">
						<Header />

						<h1 className="text-5xl font-bold tracking-tight md:text-7xl">
							<span className="text-primary">Quiz en Vivo</span>
							<br />
							<span className="text-foreground">Ingeniería Simple</span>
						</h1>
						<p className="text-muted-foreground mx-auto max-w-2xl text-xl">
							Participa en el juego interactivo de preguntas y demuestra tu conocimiento sobre
							tecnología, ingeniería e innovación
						</p>
					</div>

					<div className="flex flex-col items-center gap-4">
						<div className="flex gap-4">
							{/* <Button asChild size="lg" className="h-12 px-8 text-lg text-white">
								<Link href="/teaser">
									<Sparkles className="h-5 w-5" />
									Comenzar Ensayo
								</Link>
							</Button> */}
							<Link href="/cuestionario">
								<Button size="lg" className="h-12 px-8 text-lg">
									<Trophy className="h-5 w-5" />
									Cuestionario
								</Button>
							</Link>
						</div>
						<p className="text-muted-foreground max-w-2xl text-center text-sm">
							Responde 10 preguntas y demuestra tu conocimiento sobre tecnología e innovación
						</p>
					</div>

					<div className="grid gap-6">
						<Card className="border-2">
							<CardHeader>
								<Trophy className="text-primary mb-2 h-8 w-8" />
								<CardTitle>Evento en vivo</CardTitle>
								<CardDescription>Próximamente</CardDescription>
							</CardHeader>
							<CardContent>
								<p className="text-muted-foreground text-sm">
									Próximamente: evento en vivo con ranking por sede en tiempo real.
								</p>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</div>
	)
}
