# Deploy — Ingeniería Simple (Demo)

Demo público auto-contenido. **No requiere base de datos externa**: usa PGlite en memoria, que crea su schema y se siembra con datos de ejemplo en cada arranque.

## Qué tiene de especial este demo

- **Sin infraestructura que mantener.** La base de datos es PGlite (Postgres en WASM) corriendo en memoria. En cada cold start se recrea el schema y se siembran datos de demostración (1 admin, ~12 participantes, un evento con ranking y charts poblados).
- **Actividad "en vivo" simulada y honesta.** El badge de "usuarios conectados" y el ranking en tiempo real son simulados; el tooltip lo aclara explícitamente. Hay un banner global "MODO DEMO".
- Los datos NO persisten entre instancias/reinicios (es intencional: cada visita arranca con un demo limpio que nadie puede romper).

## Variables de entorno (setear en Vercel)

| Variable | Valor | Notas |
|---|---|---|
| `BETTER_AUTH_SECRET` | string aleatorio de 32+ chars | Generar con `openssl rand -base64 32`. Requerido por better-auth. |
| `NEXT_PUBLIC_BASE_URL` | la URL pública del deploy | Ej: `https://tu-demo.vercel.app`. Debe coincidir con el dominio final. |
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/db` | **Valor dummy.** PGlite es in-memory y nunca se conecta; este valor solo lo lee el CLI de Prisma (`prisma generate`) vía `prisma.config.ts`. |

> Importante: `NEXT_PUBLIC_BASE_URL` debe ser la URL real del deploy. En local sería `http://localhost:3000`. Sobre HTTPS (Vercel) la cookie de sesión funciona sin problemas.

## Deploy en Vercel

1. **Importá el repo** en Vercel (o `vercel` CLI). Framework: Next.js (autodetectado). Package manager: pnpm (autodetectado por el lockfile).
2. **Cargá las 3 variables** de la tabla de arriba en *Project Settings → Environment Variables* (Production y Preview).
3. **Seteá el Build Command** (obligatorio) en *Settings → Build & Development Settings → Build Command*:

   ```
   pnpm prisma generate && next build
   ```

   > ¿Por qué? El cliente Prisma vive en `src/generated/`, que está en `.gitignore` y por lo tanto NO se sube al repo. Vercel debe regenerarlo en el build con `prisma generate`. Por eso también es obligatorio el `DATABASE_URL` dummy (lo lee `prisma.config.ts` al generar). Sin esto, el build falla con "cannot find module @/generated/prisma".
   >
   > Alternativa: si preferís no tocar el Build Command, quitá `/src/generated/` del `.gitignore` y commiteá el cliente generado; ahí el build por defecto (`next build`) alcanza. (El cliente de Prisma 7 es JS puro y portable, sin binarios nativos.)
4. **Deploy.**
5. Listo. Una vez deployado, actualizá `NEXT_PUBLIC_BASE_URL` con la URL final si cambió, y redeploy.

## Credenciales de demostración

- **Admin** (panel `/oficial/admin`): `admin@demo.com` / `demo1234` — también aparecen en la pantalla de login con un botón "Usar credenciales demo".
- **Participantes**: cualquiera puede registrarse en `/oficial/registro` o `/cuestionario` con cualquier email (no hay restricción de dominio).

## Rutas

| Ruta | Qué es |
|---|---|
| `/` | Home |
| `/cuestionario` | Quiz teaser (individual, sin login) |
| `/oficial` | Vista del evento en vivo (muestra resultados poblados del demo) |
| `/oficial/registro` | Registro de participante |
| `/oficial/admin/login` | Login de admin (credenciales demo a la vista) |
| `/oficial/admin` | Panel de control del evento en vivo |

## Notas técnicas

- `next.config.ts` marca `@electric-sql/pglite` y `pglite-prisma-adapter` como `serverExternalPackages` para que el WASM de PGlite cargue bien en producción/serverless. **No quitar esto** o el deploy se rompe en runtime.
- El schema SQL está inlineado en `src/lib/schema-sql.ts` (generado desde `prisma/schema.sql`) para que se bundlee de forma confiable. Si cambiás el schema, regenerá ese archivo.
- `@vercel/analytics` está incluido; si querés métricas, activá Web Analytics en el proyecto de Vercel.
