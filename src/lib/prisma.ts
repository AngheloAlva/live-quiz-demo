/**
 * In-memory PGlite database singleton for the Ingeniería Simple demo.
 *
 * ZERO external database required — PGlite runs fully in-process.
 *
 * Bootstrap race-condition fix
 * ─────────────────────────────
 * On a cold start, better-auth (and other callers) can issue Prisma queries
 * before seedDemo() finishes writing rows.  The old FIFO comment was wrong for
 * this use case: a request's query can be dispatched to PGlite in the middle of
 * the seed's chain of awaited operations, not just queued behind ALL of them.
 *
 * Fix: the exported `prisma` is a Proxy that intercepts every model-delegate
 * method call (findMany, findFirst, create, etc.) and `await bootstrapPromise`
 * before forwarding to the real PrismaClient.  After bootstrap resolves the
 * first time, every subsequent await is a no-op (already-resolved Promise),
 * so there is zero runtime overhead for warm requests.
 *
 * Deadlock prevention
 * ─────────────────────
 * seedDemo() runs INSIDE the bootstrap promise and itself calls prisma methods.
 * If we passed the Proxy to seedDemo, those calls would await bootstrapPromise
 * which hasn't resolved yet → infinite hang.  Solution: seedDemo receives the
 * raw (un-proxied) PrismaClient directly, while external callers always go
 * through the gating Proxy.
 *
 * Hot-reload safety
 * ─────────────────
 * The global singleton guard (`globalForPrisma`) prevents Next.js dev-mode
 * hot reloads from creating a new in-memory database on every file save.
 */

import { PGlite } from "@electric-sql/pglite"
import { PrismaPGlite } from "pglite-prisma-adapter"
import { PrismaClient } from "@/generated/prisma/client"
import { seedDemo } from "./seed"
import { SCHEMA_SQL } from "./schema-sql"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type GlobalPrisma = {
	prisma: PrismaClient | undefined
	bootstrapPromise: Promise<void> | undefined
}

const globalForPrisma = global as unknown as GlobalPrisma

// ---------------------------------------------------------------------------
// Model delegates and client methods that need gating
// ---------------------------------------------------------------------------

/**
 * Known Prisma model delegate names (lower-camelCase).
 * Any property access on `prisma` that matches one of these returns a gated
 * proxy that awaits `bootstrapPromise` before every query method.
 */
const MODEL_DELEGATES = new Set([
	"user",
	"session",
	"account",
	"verification",
	"gameSession",
	"officialAnswer",
	"teaserAnswer",
	"questionActivation",
])

/**
 * Prisma model query methods we intercept on delegates.
 * $-prefixed client methods ($transaction, $queryRaw, etc.) are handled
 * separately below.
 */
const QUERY_METHODS = new Set([
	"findMany",
	"findFirst",
	"findUnique",
	"findFirstOrThrow",
	"findUniqueOrThrow",
	"create",
	"createMany",
	"createManyAndReturn",
	"update",
	"updateMany",
	"upsert",
	"delete",
	"deleteMany",
	"count",
	"aggregate",
	"groupBy",
])

// ---------------------------------------------------------------------------
// Build the gating Proxy
// ---------------------------------------------------------------------------

/**
 * Wraps a raw PrismaClient in a Proxy that awaits `bootstrapPromise` before
 * every model query and $-prefixed client method.  The seed itself receives the
 * raw client to avoid a deadlock.
 */
function createGatingProxy(rawClient: PrismaClient, bootstrap: Promise<void>): PrismaClient {
	return new Proxy(rawClient, {
		get(target, prop: string | symbol) {
			const value = (target as unknown as Record<string | symbol, unknown>)[prop]

			// ── Model delegates (user, session, gameSession, …) ────────────────
			if (typeof prop === "string" && MODEL_DELEGATES.has(prop)) {
				// Return a proxy over the delegate so individual query methods
				// await bootstrap before forwarding.
				return new Proxy(value as object, {
					get(delegateTarget, methodName: string | symbol) {
						const method = (delegateTarget as Record<string | symbol, unknown>)[methodName]

						if (typeof methodName === "string" && QUERY_METHODS.has(methodName) && typeof method === "function") {
							// Gated wrapper: await bootstrap, then call the real method.
							return async (...args: unknown[]) => {
								await bootstrap
								return (method as (...a: unknown[]) => unknown).apply(delegateTarget, args)
							}
						}

						// Non-query properties (e.g. `fields`, `name`) pass through.
						return method
					},
				})
			}

			// ── $-prefixed client methods ($transaction, $queryRaw, etc.) ─────
			if (typeof prop === "string" && prop.startsWith("$") && typeof value === "function") {
				return async (...args: unknown[]) => {
					await bootstrap
					return (value as (...a: unknown[]) => unknown).apply(target, args)
				}
			}

			// Everything else (non-model properties, symbol keys) passes through.
			return value
		},
	}) as PrismaClient
}

// ---------------------------------------------------------------------------
// Create PGlite + Prisma client (once per process)
// ---------------------------------------------------------------------------

function createPrismaClient(): { client: PrismaClient; bootstrap: Promise<void> } {
	const pglite = new PGlite()
	const adapter = new PrismaPGlite(pglite)
	// rawClient is the un-proxied client; only seedDemo and the Proxy use it.
	const rawClient = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0])

	// The schema DDL is inlined as a string module (src/lib/schema-sql.ts,
	// generated from prisma/schema.sql) instead of being read from disk.
	// readFileSync(process.cwd()/...) is unreliable here: in Turbopack dev the
	// module-eval context breaks the path, and on Vercel serverless the file is
	// not guaranteed to be traced into the function bundle. An imported string
	// is always bundled, so bootstrap works in every environment.
	const bootstrap = (async () => {
		// 1. Apply schema DDL
		await pglite.exec(SCHEMA_SQL)

		// 2. Seed demo data — passes the RAW client to avoid the deadlock where
		//    seed queries would await bootstrap (which hasn't resolved yet).
		await seedDemo(rawClient)
	})()

	// Wrap in the gating Proxy for all external callers.
	const client = createGatingProxy(rawClient, bootstrap)

	return { client, bootstrap }
}

// ---------------------------------------------------------------------------
// Singleton
// ---------------------------------------------------------------------------

let prisma: PrismaClient
let bootstrapPromise: Promise<void>

if (globalForPrisma.prisma) {
	// Reuse the existing client and its bootstrap promise from a previous
	// hot-reload module evaluation.
	prisma = globalForPrisma.prisma
	bootstrapPromise = globalForPrisma.bootstrapPromise!
} else {
	const created = createPrismaClient()
	prisma = created.client
	bootstrapPromise = created.bootstrap

	// In development, preserve across hot reloads so we don't lose the
	// in-memory database on every file save.
	if (process.env.NODE_ENV !== "production") {
		globalForPrisma.prisma = prisma
		globalForPrisma.bootstrapPromise = bootstrapPromise
	}
}

/**
 * Await this before issuing queries in contexts where you need a hard
 * guarantee that bootstrap (schema + seed) has finished.
 *
 * NOTE: the exported `prisma` Proxy already gates every query behind this
 * promise automatically, so you rarely need to await it manually.  It is
 * still exported for use in tests or diagnostic tooling.
 */
export { prisma, bootstrapPromise }
