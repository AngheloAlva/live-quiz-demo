import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"

import { ThemeProvider } from "@/components/providers/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { DemoBanner } from "@/components/demo/demo-banner"

import type { Metadata } from "next"

import "./globals.css"

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
})

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
})

export const metadata: Metadata = {
	title: "Ingeniería Simple · Quiz en Vivo",
	description: "Quiz interactivo de tecnología e innovación en vivo",
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="es" suppressHydrationWarning>
			<body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
				<ThemeProvider
					enableSystem
					attribute="class"
					defaultTheme="system"
					disableTransitionOnChange
				>
					<DemoBanner />
					{children}
					<Toaster position="top-center" />
				</ThemeProvider>
				<Analytics />
			</body>
		</html>
	)
}
