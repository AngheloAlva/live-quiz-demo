"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users } from "lucide-react"

interface SedeBarChartProps {
	data: { sede: string; count: number }[]
	title: string
	description?: string
	color?: string
}

export function SedeBarChart({
	data,
	title,
	description,
	color = "var(--chart-1)",
}: SedeBarChartProps) {
	// Take top 10 sedes and format names
	const chartData = data.slice(0, 10).map((item) => ({
		name: item.sede.length > 15 ? item.sede.substring(0, 15) + "..." : item.sede,
		fullName: item.sede,
		value: item.count,
	}))

	if (chartData.length === 0) {
		return (
			<Card className="border-2">
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Users className="h-5 w-5" />
						{title}
					</CardTitle>
					{description && <CardDescription>{description}</CardDescription>}
				</CardHeader>
				<CardContent>
					<div className="flex h-[250px] items-center justify-center">
						<p className="text-muted-foreground">No hay datos disponibles</p>
					</div>
				</CardContent>
			</Card>
		)
	}

	return (
		<Card className="border-2">
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<Users className="h-5 w-5" />
					{title}
				</CardTitle>
				{description && <CardDescription>{description}</CardDescription>}
			</CardHeader>
			<CardContent>
				<ResponsiveContainer width="100%" height={250}>
					<BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 40 }}>
						<XAxis
							dataKey="name"
							tick={{ fontSize: 11 }}
							angle={-45}
							textAnchor="end"
							height={60}
							interval={0}
						/>
						<YAxis tick={{ fontSize: 12 }} width={40} />
						<Tooltip
							content={({ active, payload }) => {
								if (active && payload && payload.length) {
									const data = payload[0].payload
									return (
										<div className="bg-background rounded-lg border p-2 shadow-lg">
											<p className="font-semibold">{data.fullName}</p>
											<p className="text-primary text-lg font-bold">{data.value} participantes</p>
										</div>
									)
								}
								return null
							}}
						/>
						<Bar dataKey="value" radius={[4, 4, 0, 0]}>
							{chartData.map((entry, index) => (
								<Cell key={`cell-${index}`} fill={color} />
							))}
						</Bar>
					</BarChart>
				</ResponsiveContainer>
			</CardContent>
		</Card>
	)
}
