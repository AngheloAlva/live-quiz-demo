/**
 * Prisma seed script — runs via `pnpm prisma db seed` (or the migrations.seed
 * hook in prisma.config.ts).
 *
 * For the demo, this delegates to the shared seedDemo function that is also
 * used by the in-memory PGlite bootstrap in src/lib/prisma.ts.
 *
 * We import the prisma singleton directly so the adapter (PGlite) is
 * configured correctly — the datasource in schema.prisma has no `url`, so
 * `new PrismaClient()` without an adapter would fail at type-check time.
 */

import { prisma, bootstrapPromise } from "../src/lib/prisma"

// Bootstrap (schema + seed) runs automatically on import of src/lib/prisma.
// We just need to await it so this script doesn't exit before it completes.
bootstrapPromise
	.then(() => {
		console.log("[seed.ts] Seed complete.")
	})
	.catch((err) => {
		console.error("[seed.ts] Error:", err)
		process.exit(1)
	})
	.finally(() => prisma.$disconnect())
