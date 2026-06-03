import Image from "next/image"

import { ModeToggle } from "@/components/ui/mode-toggle"

export default function Header(): React.ReactElement {
	return (
		<div className="flex items-center justify-between">
			<Image src="/logo.svg" alt="Ingeniería Simple" width={170} height={74} priority />

			<ModeToggle />
		</div>
	)
}
