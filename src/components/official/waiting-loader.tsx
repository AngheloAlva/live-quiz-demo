"use client"

import { motion } from "motion/react"

const DotVariants = {
	initial: { y: "0%" },
	animate: { y: "100%" },
}

const DotTransition = {
	duration: 0.5,
	repeat: Infinity,
	repeatType: "reverse" as const,
	ease: [0.42, 0, 0.58, 1] as const, // easeInOut cubic bezier
}

interface WaitingLoaderProps {
	message?: string
	subMessage?: string
}

export function WaitingLoader({ message = "Esperando...", subMessage }: WaitingLoaderProps) {
	return (
		<div className="flex flex-col items-center justify-center gap-6 py-8">
			<div className="flex items-center justify-center gap-3">
				{[0, 1, 2].map((index) => (
					<motion.span
						key={index}
						className="bg-primary block h-4 w-4 rounded-full"
						variants={DotVariants}
						initial="initial"
						animate="animate"
						transition={{
							...DotTransition,
							delay: index * 0.15,
						}}
					/>
				))}
			</div>
			<div className="text-center">
				<p className="text-foreground text-lg font-medium">{message}</p>
				{subMessage && <p className="text-muted-foreground mt-1 text-sm">{subMessage}</p>}
			</div>
		</div>
	)
}
