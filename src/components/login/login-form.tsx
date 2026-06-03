"use client"

import { useAppForm } from "@/components/ui/tanstack-form"
import { revalidateLogic } from "@tanstack/react-form"
import { EyeIcon, EyeOffIcon, KeyRound } from "lucide-react"
import { toast } from "sonner"

import { type LoginFormSchema, loginFormSchema } from "@/lib/schemas/login.schema"

import { FieldDescription } from "@/components/ui/field"
import { authClient } from "@/lib/auth-client"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "../ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

const DEMO_EMAIL = "admin@demo.com"
const DEMO_PASSWORD = "demo1234"

export function LoginForm() {
	const router = useRouter()

	const loginForm = useAppForm({
		defaultValues: {
			email: "",
			password: "",
		} as LoginFormSchema,
		validationLogic: revalidateLogic(),
		validators: {
			onDynamic: loginFormSchema,
			onDynamicAsyncDebounceMs: 300,
		},
		onSubmit: async ({ value }) => {
			await authClient.signIn.email(
				{
					email: value.email,
					password: value.password,
				},
				{
					onSuccess: () => {
						router.push("/oficial")
					},
					onError: () => {
						toast.error("Error al iniciar sesión", {
							duration: 5000,
						})
					},
				}
			)
		},
		onSubmitInvalid({ formApi }) {
			const errorMap = formApi.state.errorMap["onDynamic"]!
			const inputs = Array.from(
				document.querySelectorAll("#previewForm input")
			) as HTMLInputElement[]
			let firstInput: HTMLInputElement | undefined
			for (const input of inputs) {
				if (errorMap[input.name]) {
					firstInput = input
					break
				}
			}
			firstInput?.focus()
		},
	})

	return (
		<Card>
			<CardContent>
				<loginForm.AppForm>
					<loginForm.Form className="flex flex-col gap-4 md:p-0">
						<h1 className="text-3xl font-bold">Iniciar sesión</h1>
						<FieldDescription>Ingresa tus credenciales para iniciar sesión</FieldDescription>

						{/* Demo credentials hint */}
						<Alert className="border-primary/30 bg-primary/5">
							<KeyRound className="h-4 w-4 text-primary" />
							<AlertTitle className="text-primary font-semibold">
								Credenciales de demostración
							</AlertTitle>
							<AlertDescription className="space-y-2">
								<div className="text-foreground/80 text-sm">
									<span className="font-medium">Email:</span> {DEMO_EMAIL}
									<br />
									<span className="font-medium">Contraseña:</span> {DEMO_PASSWORD}
								</div>
								<Button
									type="button"
									size="sm"
									variant="outline"
									className="border-primary/40 text-primary hover:bg-primary/10 h-7 text-xs"
									onClick={() => {
										loginForm.setFieldValue("email", DEMO_EMAIL)
										loginForm.setFieldValue("password", DEMO_PASSWORD)
									}}
								>
									Usar credenciales demo
								</Button>
							</AlertDescription>
						</Alert>

						<loginForm.AppField name={"email"}>
							{(field) => (
								<field.FieldSet className="w-full">
									<field.Field>
										<field.FieldLabel htmlFor={"email"}>Correo electrónico</field.FieldLabel>
										<Input
											type="email"
											name={"email"}
											onBlur={field.handleBlur}
											placeholder="nombre@ejemplo.com"
											onChange={(e) => field.handleChange(e.target.value)}
											value={(field.state.value as string | undefined) ?? ""}
											aria-invalid={!!field.state.meta.errors.length && field.state.meta.isTouched}
										/>
									</field.Field>

									<field.FieldError />
								</field.FieldSet>
							)}
						</loginForm.AppField>

						<loginForm.AppField name={"password"}>
							{(field) => (
								<field.FieldSet className="w-full">
									<field.FieldLabel htmlFor={"password"}>Contraseña</field.FieldLabel>
									<field.Field orientation="horizontal">
										<field.InputGroup>
											<field.InputGroupInput
												id={"password"}
												type="password"
												name={"password"}
												placeholder="Contraseña"
												onBlur={field.handleBlur}
												onChange={(e) => field.handleChange(e.target.value)}
												value={(field.state.value as string | undefined) ?? ""}
												aria-invalid={
													!!field.state.meta.errors.length && field.state.meta.isTouched
												}
											/>
											<field.InputGroupAddon align="inline-end">
												<button
													type="button"
													className="flex cursor-pointer items-center justify-center rounded p-1 transition-colors hover:text-gray-100"
													onClick={(e) => {
														const input =
															e.currentTarget.parentElement?.parentElement?.querySelector(
																"input"
															) as HTMLInputElement
														if (input) {
															input.type = input.type === "password" ? "text" : "password"
															const button = e.currentTarget
															button.setAttribute(
																"data-show",
																input.type === "text" ? "true" : "false"
															)
														}
													}}
													data-show="false"
												>
													<EyeIcon className="size-3 data-[show=true]:hidden" />
													<EyeOffIcon className="hidden size-3 data-[show=true]:block" />
												</button>
											</field.InputGroupAddon>
										</field.InputGroup>
									</field.Field>

									<field.FieldError />
								</field.FieldSet>
							)}
						</loginForm.AppField>

						<div className="flex w-full items-center gap-3 pt-3">
							<loginForm.SubmitButton label="Iniciar sesión" className="mt-4 w-full text-white" />
						</div>
					</loginForm.Form>
				</loginForm.AppForm>
			</CardContent>
		</Card>
	)
}
