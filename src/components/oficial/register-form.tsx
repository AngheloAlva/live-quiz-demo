"use client"

import { useAppForm } from "@/components/ui/tanstack-form"
import { revalidateLogic } from "@tanstack/react-form"
import { toast } from "sonner"

import { type RegisterFormSchema, registerFormSchema } from "@/lib/schemas/register.schema"
import { SEDES } from "@/types/teaser"

import { FieldDescription } from "@/components/ui/field"
import { authClient } from "@/lib/auth-client"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select"

export function RegisterForm() {
	const router = useRouter()

	const registerForm = useAppForm({
		defaultValues: {
			name: "",
			email: "",
			sede: "" as RegisterFormSchema["sede"],
		} as RegisterFormSchema,
		validationLogic: revalidateLogic(),
		validators: {
			onDynamic: registerFormSchema,
			onDynamicAsyncDebounceMs: 300,
		},
		onSubmit: async ({ value }) => {
			try {
				await authClient.signIn.email(
					{
						email: value.email,
						password: "12345678",
						callbackURL: "/oficial",
					},
					{
						onSuccess: () => {
							toast.success("Bienvenido de nuevo!")
							router.push("/oficial")
						},
						onError: async (ctx) => {
							if (
								ctx.error.message?.includes("Invalid email or password") ||
								ctx.error.message?.includes("not found")
							) {
								try {
									await authClient.signUp.email(
										{
											sede: value.sede,
											name: value.name,
											email: value.email,
											password: "12345678",
											callbackURL: "/oficial",
										},
										{
											onSuccess: () => {
												toast.success("Cuenta creada exitosamente")
												router.push("/oficial")
											},
											onError: (signupCtx) => {
												toast.error(signupCtx.error.message || "Error al crear cuenta", {
													duration: 5000,
												})
											},
										}
									)
									// eslint-disable-next-line @typescript-eslint/no-unused-vars
								} catch (signupError) {
									toast.error("Error al procesar el registro")
								}
							} else {
								toast.error(ctx.error.message || "Error al iniciar sesión")
							}
						},
					}
				)
			} catch (error) {
				console.error("Error en el proceso de registro:", error)
				toast.error("Error al procesar el registro")
			}
		},
		onSubmitInvalid({ formApi }) {
			const errorMap = formApi.state.errorMap["onDynamic"]!
			const inputs = Array.from(
				document.querySelectorAll("input, button[role='combobox']")
			) as HTMLElement[]

			let firstInput: HTMLElement | undefined
			for (const input of inputs) {
				const name = input.getAttribute("name") || input.getAttribute("data-name")
				if (name && errorMap[name]) {
					firstInput = input
					break
				}
			}
			firstInput?.focus()
		},
	})

	return (
		<Card className="mx-auto w-full max-w-md">
			<CardContent className="pt-6">
				<registerForm.AppForm>
					<registerForm.Form className="flex flex-col gap-4">
						<div className="mb-2 text-center">
							<h1 className="text-3xl font-bold">Crear cuenta</h1>
							<FieldDescription>Regístrate para acceder a la plataforma oficial</FieldDescription>
						</div>

						<registerForm.AppField name="name">
							{(field) => (
								<field.FieldSet className="w-full">
									<field.Field>
										<field.FieldLabel htmlFor="name">Nombre Completo</field.FieldLabel>
										<Input
											id="name"
											name="name"
											placeholder="Juan Pérez"
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											value={field.state.value}
											aria-invalid={!!field.state.meta.errors.length && field.state.meta.isTouched}
										/>
									</field.Field>
									<field.FieldError />
								</field.FieldSet>
							)}
						</registerForm.AppField>

						<registerForm.AppField name="email">
							{(field) => (
								<field.FieldSet className="w-full">
									<field.Field>
										<field.FieldLabel htmlFor="email">Correo electrónico</field.FieldLabel>
										<Input
											id="email"
											type="email"
											name="email"
											placeholder="nombre@ejemplo.com"
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											value={field.state.value}
											aria-invalid={!!field.state.meta.errors.length && field.state.meta.isTouched}
										/>
									</field.Field>
									<field.FieldError />
								</field.FieldSet>
							)}
						</registerForm.AppField>

						<registerForm.AppField name="sede">
							{(field) => (
								<field.FieldSet className="w-full">
									<field.Field>
										<field.FieldLabel htmlFor="sede">Sede</field.FieldLabel>
										<Select
											value={field.state.value}
											onValueChange={field.handleChange as (value: (typeof SEDES)[number]) => void}
										>
											<SelectTrigger
												id="sede"
												className={
													field.state.meta.errors.length && field.state.meta.isTouched
														? "border-destructive"
														: ""
												}
											>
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
									</field.Field>
									<field.FieldError />
								</field.FieldSet>
							)}
						</registerForm.AppField>

						<div className="pt-4">
							<registerForm.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
								<registerForm.SubmitButton className="w-full text-white" label="Crear cuenta" />
							</registerForm.Subscribe>
						</div>
					</registerForm.Form>
				</registerForm.AppForm>
			</CardContent>
		</Card>
	)
}
