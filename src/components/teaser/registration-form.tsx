"use client"

import { Sparkles, Loader2 } from "lucide-react"
import { useState } from "react"

import { registerTeaserUser } from "@/app/actions/teaser-actions"
import { SEDES } from "@/types/teaser"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
	Select,
	SelectItem,
	SelectValue,
	SelectContent,
	SelectTrigger,
} from "@/components/ui/select"

import type { UserRegistration } from "@/types/teaser"
import { cn } from "@/lib/utils"

interface RegistrationFormProps {
	onComplete: (data: UserRegistration, userId: string) => void
}

export function RegistrationForm({ onComplete }: RegistrationFormProps) {
	const [formData, setFormData] = useState<UserRegistration>({
		name: "",
		email: "",
		sede: "",
	})

	const [errors, setErrors] = useState<Partial<Record<keyof UserRegistration, string>>>({})
	const [isSubmitting, setIsSubmitting] = useState(false)

	const validateForm = () => {
		const newErrors: Partial<Record<keyof UserRegistration, string>> = {}

		if (!formData.name.trim()) {
			newErrors.name = "El nombre es requerido"
		}

		if (!formData.email.trim()) {
			newErrors.email = "El correo es requerido"
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
			newErrors.email = "Correo electrónico inválido"
		}

		if (!formData.sede) {
			newErrors.sede = "La sede es requerida"
		}

		setErrors(newErrors)
		return Object.keys(newErrors).length === 0
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!validateForm()) return

		setIsSubmitting(true)

		try {
			const result = await registerTeaserUser({
				name: formData.name,
				email: formData.email,
				sede: formData.sede,
			})

			if (result.success && result.userId) {
				onComplete(formData, result.userId)
			} else {
				setErrors({ email: result.error || "Error al registrar usuario" })
			}
		} catch (error) {
			console.error("Registration error:", error)
			setErrors({ email: "Error de conexión. Intenta nuevamente." })
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<div className="flex items-center justify-center">
			<Card className="animate-fade-in w-full max-w-2xl border-2 shadow-2xl">
				<CardHeader className="space-y-4 text-center">
					<div className="bg-primary/10 mx-auto flex h-20 w-20 items-center justify-center rounded-full">
						<Sparkles className="text-primary h-10 w-10" />
					</div>
					<div className="space-y-2">
						<CardTitle className="text-primary text-4xl font-bold">Quiz Ingeniería Simple</CardTitle>
						<CardDescription className="text-lg">
							Bienvenido al cuestionario oficial
						</CardDescription>
					</div>
				</CardHeader>
				<CardContent className="space-y-6">
					<div className="bg-primary/5 rounded-lg p-4">
						<p className="text-muted-foreground text-center text-sm">
							Completa el registro para comenzar con las 10 preguntas del cuestionario.
							<br />
							¡No te preocupes! Si te equivocas, podrás intentarlo de nuevo.
						</p>
					</div>

					<form onSubmit={handleSubmit} className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="name">Nombre Completo</Label>
							<Input
								id="name"
								placeholder="Ingresa tu nombre"
								value={formData.name}
								onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
								className={errors.name ? "border-destructive" : ""}
							/>
							{errors.name && <p className="text-destructive text-sm">{errors.name}</p>}
						</div>

						<div className="space-y-2">
							<Label htmlFor="email">Correo Institucional</Label>
							<Input
								id="email"
								type="email"
								value={formData.email}
								placeholder="nombre@ejemplo.com"
								className={errors.email ? "border-destructive" : ""}
								onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
							/>
							{errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
						</div>

						<div className="space-y-2">
							<Label htmlFor="sede">Sede</Label>
							<Select
								value={formData.sede}
								onValueChange={(value) => setFormData((prev) => ({ ...prev, sede: value }))}
							>
								<SelectTrigger className={cn("w-full", { "border-destructive": errors.sede })}>
									<SelectValue placeholder="Selecciona tu sede" />
								</SelectTrigger>
								<SelectContent>
									{SEDES.map((sede) => (
										<SelectItem key={sede} value={sede}>
											{sede}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
							{errors.sede && <p className="text-destructive text-sm">{errors.sede}</p>}
						</div>

						<Button type="submit" className="w-full text-white" size="lg" disabled={isSubmitting}>
							{isSubmitting ? (
								<>
									<Loader2 className="h-4 w-4 animate-spin" />
									Registrando...
								</>
							) : (
								"Comenzar Cuestionario"
							)}
						</Button>
					</form>
				</CardContent>
			</Card>
		</div>
	)
}
