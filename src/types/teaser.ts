export interface TeaserQuestion {
	id: number
	question: string
	options: string[]
	correctAnswer: number
}

export interface UserRegistration {
	name: string
	email: string
	sede: string
}

export const SEDES = [
	"Santiago Centro",
	"Providencia",
	"Las Condes",
	"Maipú",
	"San Bernardo",
	"Puente Alto",
	"Valparaíso",
	"Viña del Mar",
	"La Serena",
	"Antofagasta",
	"Concepción",
	"Temuco",
	"Puerto Montt",
	"Rancagua",
	"Talca",
	"Online",
] as const

export const TEASER_QUESTIONS: TeaserQuestion[] = [
	{
		id: 1,
		question: "¿Cuál de los siguientes lenguajes de programación es conocido por su uso en inteligencia artificial y aprendizaje automático?",
		options: [
			"COBOL",
			"Python",
			"Pascal",
		],
		correctAnswer: 1,
	},
	{
		id: 2,
		question: "¿Qué significa el acrónimo HTTP en el contexto de la web?",
		options: [
			"HyperText Transfer Protocol",
			"High-Tech Text Processor",
			"Hyperlink and Text Transfer Program",
		],
		correctAnswer: 0,
	},
	{
		id: 3,
		question: "¿Cuál es la principal ventaja de la arquitectura de microservicios frente a la arquitectura monolítica?",
		options: [
			"Menor consumo de memoria en todo momento.",
			"Permite escalar y desplegar cada servicio de forma independiente.",
			"Elimina la necesidad de pruebas automatizadas.",
		],
		correctAnswer: 1,
	},
]
