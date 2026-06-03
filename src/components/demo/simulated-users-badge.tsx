"use client"

import { useEffect, useRef, useState } from "react"
import { Users, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

interface SimulatedUsersBadgeProps {
	className?: string
	label?: string
}

function getRandomBetween(min: number, max: number) {
	return Math.floor(Math.random() * (max - min + 1)) + min
}

/**
 * Custom hook that drives a gently-drifting simulated user count.
 * All setState calls are inside timer callbacks so they satisfy
 * the react-hooks/set-state-in-effect ESLint rule.
 */
function useSimulatedCount() {
	const [count, setCount] = useState<number | null>(null)
	const latestCount = useRef<number>(0)

	useEffect(() => {
		const initial = getRandomBetween(180, 260)
		latestCount.current = initial

		let timer: ReturnType<typeof setTimeout>

		const tick = (current: number, delay: number) => {
			timer = setTimeout(() => {
				const delta = getRandomBetween(-4, 4)
				const next = Math.min(400, Math.max(120, current + delta))
				latestCount.current = next
				setCount(next)
				tick(next, getRandomBetween(2500, 4000))
			}, delay)
		}

		// First tick fires fast (0 ms) to set the initial value from inside a callback
		tick(initial, 0)

		return () => clearTimeout(timer)
	}, [])

	return count
}

export function SimulatedUsersBadge({
	className,
	label = "usuarios conectados",
}: SimulatedUsersBadgeProps) {
	const count = useSimulatedCount()

	if (count === null) return null

	return (
		<Tooltip>
			<TooltipTrigger asChild>
				{/* cursor-help + dotted underline hints the user there's more info on hover */}
				<span
					tabIndex={0}
					className={cn(
						"inline-flex cursor-help items-center gap-1.5 text-sm text-muted-foreground",
						"border-b border-dashed border-muted-foreground/40 pb-px",
						className
					)}
				>
					<Users className="h-3.5 w-3.5 shrink-0" />
					<span className="font-medium tabular-nums">{count.toLocaleString("es-CL")}</span>
					<span>{label}</span>
					<Info className="h-3 w-3 shrink-0 opacity-50" />
				</span>
			</TooltipTrigger>
			<TooltipContent side="bottom" className="max-w-[220px] text-center text-xs leading-snug">
				Dato simulado — esta demostración no refleja usuarios reales conectados.
			</TooltipContent>
		</Tooltip>
	)
}
