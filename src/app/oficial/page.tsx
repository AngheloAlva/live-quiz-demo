import { redirect } from "next/navigation"
import { headers } from "next/headers"

import { auth } from "@/lib/auth"

import OfficialContent from "@/components/official/oficial-content"

export default async function OfficialPage() {
	const session = await auth.api.getSession({
		headers: await headers(),
	})

	if (!session?.user) {
		redirect("/oficial/registro")
	}

	if (session.user.role === "admin") {
		redirect("/oficial/admin")
	}

	return <OfficialContent userId={session.user.id} />
}
