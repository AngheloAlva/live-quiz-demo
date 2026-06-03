export interface OfficialQuestion {
	id: number
	question: string
	options: string[]
	correctAnswer: number
	explanation?: string
}

export interface GameState {
	sessionId: string
	status: GameSessionStatus
	currentQuestionIndex: number // -1 = not started, 0-9 = questions 1-10, 10 = bonus question
	currentQuestionActivatedAt: Date | null
	timeRemaining: number // seconds
}

export interface ParticipantAnswerSubmission {
	sessionId: string
	userId: string
	questionId: number
	selectedAnswer: number
	timeSpent: number
}

export interface AdminStats {
	questionId: number
	totalAnswers: number
	optionStats: {
		option: number
		count: number
		percentage: number
	}[]
	sedeStats: {
		sede: string
		correctCount: number
		totalCount: number
		percentage: number
	}[]
	questionText?: string
	options?: string[]
	correctAnswer?: number
}

export type GameSessionStatus =
	| "WAITING"
	| "IN_PROGRESS"
	| "REVIEW_4"
	| "REVIEW_8"
	| "FINISHED"
	| "RESULTS"
	| "RAFFLE"

export interface ParticipantResults {
	userId: string
	userName: string
	sede: string
	correctAnswers: number
	totalAnswers: number
	percentage: number
	qualifiedForRaffle: boolean
	qualifiedForBonus: boolean
}

// TRANSMISIÓN AM
export const preguntasAM: OfficialQuestion[] = [
	{
		id: 1,
		question: "¿Qué es la 'deuda técnica' en el desarrollo de software?",
		options: [
			"El costo financiero de las licencias de software.",
			"El costo implícito del trabajo adicional que surge al elegir una solución rápida en lugar de una mejor solución.",
			"El presupuesto reservado para actualizar servidores.",
		],
		correctAnswer: 1,
	},
	{
		id: 2,
		question: "¿Cuál es el propósito principal de un sistema de control de versiones como Git?",
		options: [
			"Comprimir archivos para reducir espacio en disco.",
			"Registrar los cambios en el código a lo largo del tiempo y facilitar la colaboración entre equipos.",
			"Ejecutar pruebas automatizadas en el servidor.",
		],
		correctAnswer: 1,
	},
	{
		id: 3,
		question: "En computación en la nube, ¿qué significa el modelo IaaS?",
		options: [
			"Infrastructure as a Service: se provee hardware virtualizado como servicio.",
			"Interface and Application Service: servicio de diseño de interfaces.",
			"Integrated Automation and Software: automatización integrada de procesos.",
		],
		correctAnswer: 0,
	},
	{
		id: 4,
		question: "¿Cuál de los siguientes es un principio clave del manifiesto Ágil?",
		options: [
			"Seguir un plan por encima de responder al cambio.",
			"La documentación exhaustiva sobre el software funcionando.",
			"Responder al cambio por encima de seguir un plan.",
		],
		correctAnswer: 2,
	},
	{
		id: 5,
		question: "¿Qué es una API REST?",
		options: [
			"Un protocolo de seguridad para cifrar bases de datos.",
			"Una interfaz que permite la comunicación entre sistemas usando el protocolo HTTP con recursos identificados por URLs.",
			"Un lenguaje de programación para sistemas embebidos.",
		],
		correctAnswer: 1,
	},
	{
		id: 6,
		question: "¿Cuál es el objetivo de la integración continua (CI) en ingeniería de software?",
		options: [
			"Reemplazar a los desarrolladores con scripts automatizados.",
			"Integrar cambios de código frecuentemente y verificarlos con builds y pruebas automáticas.",
			"Guardar copias de seguridad del código cada hora.",
		],
		correctAnswer: 1,
	},
	{
		id: 7,
		question: "¿Qué caracteriza a un algoritmo de búsqueda binaria?",
		options: [
			"Recorre todos los elementos de una lista de forma secuencial.",
			"Divide repetidamente el espacio de búsqueda a la mitad, requiriendo que el conjunto esté ordenado.",
			"Utiliza grafos para encontrar el camino más corto.",
		],
		correctAnswer: 1,
	},
	{
		id: 8,
		question: "En el contexto de bases de datos, ¿qué es una transacción ACID?",
		options: [
			"Un tipo de consulta SQL optimizada para grandes volúmenes de datos.",
			"Un conjunto de operaciones que garantiza Atomicidad, Consistencia, Aislamiento y Durabilidad.",
			"Un protocolo de replicación entre servidores de bases de datos.",
		],
		correctAnswer: 1,
	},
	{
		id: 9,
		question: "¿Cuál es la diferencia principal entre un proceso y un hilo (thread) en sistemas operativos?",
		options: [
			"Los procesos son más rápidos que los hilos en toda circunstancia.",
			"Un proceso tiene su propio espacio de memoria, mientras que los hilos comparten el espacio de memoria del proceso padre.",
			"Los hilos solo existen en sistemas operativos Windows.",
		],
		correctAnswer: 1,
	},
	{
		id: 10,
		question: "¿Qué principio de diseño establece que una clase debería tener una única razón para cambiar?",
		options: [
			"Principio de Sustitución de Liskov.",
			"Principio de Inversión de Dependencias.",
			"Principio de Responsabilidad Única (SRP).",
		],
		correctAnswer: 2,
	},
]

// TRANSMISIÓN PM
export const preguntasPM: OfficialQuestion[] = [
	{
		id: 1,
		question: "¿Qué es el 'Big O notation' en algoritmos?",
		options: [
			"Una notación para describir la complejidad temporal o espacial de un algoritmo en función del tamaño de la entrada.",
			"Un estándar de codificación de caracteres para sistemas distribuidos.",
			"El número máximo de operaciones que puede ejecutar una CPU por segundo.",
		],
		correctAnswer: 0,
		explanation: "Big O describe cómo escala el tiempo o espacio de un algoritmo con el tamaño de la entrada, en el peor caso.",
	},
	{
		id: 2,
		question: "¿Cuál es la función de un load balancer (balanceador de carga)?",
		options: [
			"Comprimir el tráfico de red para mejorar la velocidad de transferencia.",
			"Distribuir el tráfico entrante entre múltiples servidores para mejorar disponibilidad y rendimiento.",
			"Cifrar las comunicaciones entre el cliente y el servidor.",
		],
		correctAnswer: 1,
		explanation: "Un load balancer distribuye las peticiones entre varios servidores, evitando que uno solo se sature.",
	},
	{
		id: 3,
		question: "¿Qué patrón de diseño permite agregar comportamiento a objetos de forma dinámica sin modificar su clase?",
		options: [
			"Patrón Singleton.",
			"Patrón Decorator.",
			"Patrón Factory.",
		],
		correctAnswer: 1,
		explanation: "El patrón Decorator envuelve un objeto para extender su comportamiento en tiempo de ejecución.",
	},
	{
		id: 4,
		question: "¿Qué es el principio DRY en desarrollo de software?",
		options: [
			"Deploy Regularly and Yearly: desplegar el software de forma periódica.",
			"Don't Repeat Yourself: cada pieza de conocimiento debe tener una representación única en el sistema.",
			"Dynamic Runtime Yield: optimización dinámica del tiempo de ejecución.",
		],
		correctAnswer: 1,
		explanation: "DRY (Don't Repeat Yourself) busca reducir la duplicación de lógica en el código.",
	},
	{
		id: 5,
		question: "¿Qué problema resuelve el patrón de arquitectura CQRS?",
		options: [
			"Separar las operaciones de lectura y escritura de datos para optimizar cada una por separado.",
			"Garantizar que todas las réplicas de una base de datos estén sincronizadas en tiempo real.",
			"Encriptar las comunicaciones entre microservicios.",
		],
		correctAnswer: 0,
		explanation: "CQRS (Command Query Responsibility Segregation) separa comandos (escritura) de consultas (lectura).",
	},
	{
		id: 6,
		question: "¿Cuál es la complejidad temporal de ordenar un arreglo usando QuickSort en el caso promedio?",
		options: [
			"O(n²)",
			"O(n log n)",
			"O(log n)",
		],
		correctAnswer: 1,
		explanation: "QuickSort tiene complejidad O(n log n) en promedio, aunque O(n²) en el peor caso.",
	},
	{
		id: 7,
		question: "En redes, ¿qué es el protocolo TCP a diferencia de UDP?",
		options: [
			"TCP es más rápido porque no establece conexión previa.",
			"TCP garantiza la entrega ordenada de paquetes mediante conexión establecida; UDP no garantiza entrega ni orden.",
			"UDP es el protocolo estándar para transferencia de archivos seguros.",
		],
		correctAnswer: 1,
		explanation: "TCP es orientado a conexión y garantiza entrega. UDP es sin conexión, más rápido pero sin garantías.",
	},
	{
		id: 8,
		question: "¿Qué ventaja principal ofrece la contenedorización con Docker?",
		options: [
			"Reemplaza completamente la necesidad de un sistema operativo.",
			"Empaqueta una aplicación con sus dependencias en un entorno portable y reproducible.",
			"Elimina la necesidad de pruebas en entornos de staging.",
		],
		correctAnswer: 1,
		explanation: "Docker empaqueta la app y sus dependencias en contenedores que corren de manera consistente en cualquier entorno.",
	},
	{
		id: 9,
		question: "¿Qué es el teorema CAP en sistemas distribuidos?",
		options: [
			"Todo sistema distribuido puede garantizar Consistencia, Disponibilidad y Tolerancia a particiones simultáneamente.",
			"Un sistema distribuido solo puede garantizar dos de tres propiedades: Consistencia, Disponibilidad o Tolerancia a particiones.",
			"CAP define el número máximo de nodos en un clúster de bases de datos.",
		],
		correctAnswer: 1,
		explanation: "El teorema CAP establece que un sistema distribuido no puede garantizar las tres propiedades al mismo tiempo.",
	},
	{
		id: 10,
		question: "¿Qué es Test-Driven Development (TDD)?",
		options: [
			"Una metodología donde primero se escribe el código y luego las pruebas de validación.",
			"Una práctica donde las pruebas se escriben antes que el código de producción, guiando el diseño.",
			"Un framework de pruebas automatizadas para aplicaciones web.",
		],
		correctAnswer: 1,
		explanation: "TDD propone escribir primero las pruebas (que fallan), luego el código mínimo para hacerlas pasar, y finalmente refactorizar.",
	},
]
