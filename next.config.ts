import type { NextConfig } from "next"

const nextConfig: NextConfig = {
	// PGlite ships a WebAssembly build (.wasm/.data) and loads it relative to its
	// own module. If Next bundles it, the WASM loader breaks at runtime in
	// production ("path argument ... Received an instance of URL"). Keeping it as
	// an external server package lets Node require it from node_modules normally,
	// and ensures Vercel's file tracer includes the .wasm/.data assets in the
	// serverless bundle.
	serverExternalPackages: ["@electric-sql/pglite", "pglite-prisma-adapter"],
}

export default nextConfig
