import { RegisterForm } from "@/components/oficial/register-form"
import Header from "@/components/header"

export default function RegisterPage() {
	return (
		<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
			<div className="container mx-auto px-4 py-16">
				<div className="mx-auto max-w-5xl space-y-12">
					<div className="animate-fade-in space-y-10 text-center">
						<Header />
					</div>

					<RegisterForm />
				</div>
			</div>
		</div>
	)
}
