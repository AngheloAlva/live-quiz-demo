"use client"

import { cn } from "@/lib/utils"

interface DemoBannerProps {
	className?: string
}

export function DemoBanner({ className }: DemoBannerProps) {
	return (
		<div
			role="banner"
			aria-label="Modo demostración"
			className={cn(
				"w-full bg-muted/60 border-b border-border/50 py-1 px-4 text-center",
				className
			)}
		>
			<p className="text-xs text-muted-foreground tracking-wide">
				<span className="font-semibold">MODO DEMO</span>
				{" · "}
				La actividad en vivo y los datos son simulados.
			</p>
		</div>
	)
}
