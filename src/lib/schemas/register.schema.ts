import { SEDES } from "@/types/teaser"
import { z } from "zod"

export const registerFormSchema = z.object({
	name: z.string().min(1, "El nombre es requerido"),
	email: z
		.string()
		.email("Correo electrónico inválido"),
	sede: z.enum(SEDES, {
		message: "Selecciona una sede válida",
	}),
})

export type RegisterFormSchema = z.infer<typeof registerFormSchema>
