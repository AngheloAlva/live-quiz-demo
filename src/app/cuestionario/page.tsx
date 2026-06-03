"use client"

import { useState } from "react"

import { preguntasPM } from "@/types/official"

import { CompletionScreen } from "@/components/teaser/completion-screen"
import { RegistrationForm } from "@/components/teaser/registration-form"
import { QuestionCard } from "@/components/teaser/question-card"
import Header from "@/components/header"

import type { UserRegistration } from "@/types/teaser"

type Stage = "registration" | "questions" | "completion"

export default function TeaserPage() {
	const [stage, setStage] = useState<Stage>("registration")
	const [currentQuestion, setCurrentQuestion] = useState(0)
	const [userData, setUserData] = useState<UserRegistration | null>(null)
	const [userId, setUserId] = useState<string | null>(null)

	const handleRegistrationComplete = (data: UserRegistration, uid: string) => {
		setUserData(data)
		setUserId(uid)
		setStage("questions")
	}

	const handleQuestionComplete = () => {
		if (currentQuestion < preguntasPM.length - 1) {
			setCurrentQuestion((prev) => prev + 1)
		} else {
			setStage("completion")
		}
	}

	const handleRestart = () => {
		setCurrentQuestion(0)
		setStage("questions")
	}

	return (
		<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
			<div className="container mx-auto max-w-5xl space-y-16 px-4 py-6">
				<Header />

				{stage === "registration" && <RegistrationForm onComplete={handleRegistrationComplete} />}

				{stage === "questions" && userId && (
					<QuestionCard
						key={preguntasPM[currentQuestion].id}
						question={preguntasPM[currentQuestion]}
						questionNumber={currentQuestion + 1}
						totalQuestions={preguntasPM.length}
						userId={userId}
						onComplete={handleQuestionComplete}
					/>
				)}

				{stage === "completion" && userData && userId && (
					<CompletionScreen userName={userData.name} userId={userId} onRestart={handleRestart} />
				)}
			</div>
		</div>
	)
}
