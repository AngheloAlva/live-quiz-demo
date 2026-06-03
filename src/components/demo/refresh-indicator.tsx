"use client"

// NOTE: This component visualizes the polling cadence as a UI feature.
// It runs its own independent countdown loop — it is NOT byte-synced to the
// actual fetch cycle. The goal is to honestly communicate the refresh interval
// to the user, not to mirror the exact timing of each network request.

import { useEffect, useState } from "react"
import { RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"

interface RefreshIndicatorProps {
	intervalSeconds: number
	className?: string
}

export function RefreshIndicator({ intervalSeconds, className }: RefreshIndicatorProps) {
	const [remaining, setRemaining] = useState(intervalSeconds)
	const [pulsing, setPulsing] = useState(false)

	useEffect(() => {
		const tick = setInterval(() => {
			setRemaining((prev) => {
				if (prev <= 1) {
					// Trigger the brief pulse/spin at the moment it hits 0 and resets
					setPulsing(true)
					setTimeout(() => setPulsing(false), 600)
					return intervalSeconds
				}
				return prev - 1
			})
		}, 1000)

		return () => clearInterval(tick)
	}, [intervalSeconds])

	return (
		<span
			className={cn(
				"inline-flex items-center gap-1 text-xs text-muted-foreground select-none",
				className
			)}
		>
			<RefreshCw
				className={cn(
					"h-3 w-3 shrink-0 transition-all duration-300",
					pulsing && "animate-spin text-primary/70"
				)}
			/>
			<span>
				Actualiza cada {intervalSeconds}s · próxima en{" "}
				<span className="tabular-nums font-medium">{remaining}s</span>
			</span>
		</span>
	)
}
