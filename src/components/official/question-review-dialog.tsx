import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CheckCircle2, FileText } from "lucide-react"
import type { OfficialQuestion } from "@/types/official"

interface QuestionReviewDialogProps {
	questions: OfficialQuestion[]
}

export function QuestionReviewDialog({ questions }: QuestionReviewDialogProps) {
	const [open, setOpen] = useState(false)

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button size="lg" className="bg-primary w-full font-semibold tracking-wide text-white">
					<FileText className="mr-2 h-5 w-5" />
					Ver Respuestas Correctas
				</Button>
			</DialogTrigger>
			<DialogContent className="max-h-[80vh] max-w-4xl">
				<DialogHeader>
					<DialogTitle>Repaso de Preguntas - Respuestas Correctas</DialogTitle>
					<DialogDescription>
						Revisa todas las preguntas del juego con sus respuestas correctas
					</DialogDescription>
				</DialogHeader>
				<ScrollArea className="h-[60vh] pr-4">
					<div className="space-y-6">
						{questions.map((question, index) => (
							<div key={question.id} className="space-y-3 rounded-lg border p-4">
								<div className="text-lg font-semibold">
									Pregunta {index + 1}: {question.question}
								</div>
								<div className="space-y-2">
									{question.options.map((option, optionIndex) => {
										const isCorrect = optionIndex === question.correctAnswer
										return (
											<div
												key={optionIndex}
												className={`flex items-start gap-2 rounded-md p-3 ${
													isCorrect
														? "border-2 border-green-500 bg-green-50 dark:bg-green-950/20"
														: "border bg-gray-50 dark:bg-gray-900/20"
												}`}
											>
												{isCorrect && (
													<CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
												)}
												<div className="flex-1">
													<span className="mr-2 font-medium">
														{String.fromCharCode(65 + optionIndex)}.
													</span>
													<span
														className={
															isCorrect ? "font-semibold text-green-700 dark:text-green-400" : ""
														}
													>
														{option}
													</span>
												</div>
											</div>
										)
									})}
								</div>
							</div>
						))}
					</div>
				</ScrollArea>
			</DialogContent>
		</Dialog>
	)
}
