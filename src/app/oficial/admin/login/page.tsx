import { LoginForm } from "@/components/login/login-form"
import Header from "@/components/header"

export default function LoginPage(): React.ReactElement {
	return (
		<div className="from-background via-background to-primary/5 min-h-screen bg-gradient-to-br">
			<div className="container mx-auto px-4 py-16">
				<div className="mx-auto max-w-5xl space-y-12">
					<div className="animate-fade-in space-y-10 text-center">
						<Header />
					</div>

					<LoginForm />
				</div>
			</div>
		</div>
	)
}
