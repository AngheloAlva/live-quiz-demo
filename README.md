# Proyecto: Juego Desafío PEI – AIEP

## 🎯 Objetivo

Diseñar y ejecutar un juego interactivo de preguntas en línea como parte de la activación del **PEI AIEP**, integrando un **teaser inicial** y las **sesiones principales** del evento. El juego busca **motivar la participación de estudiantes y colaboradores**, reforzar mensajes clave del PEI y entregar premios mediante una tómbola online.

---

## 📅 Cronograma

- **03 – 14 de noviembre (mediodía):** Teaser con 3 preguntas y premios menores.
- **06 de noviembre:** Prueba técnica presencial en CGD.
- **18 y 20 de noviembre:** Eventos principales (juego oficial) en sesiones de 30–45 minutos cada una.

---

## 📋 Flujo del Evento

### Teaser (03–14 nov)

1. Registro (nombre, correo, sede).
2. 3 preguntas de ejemplo para mostrar la mecánica.
   - Si respondes mal → puedes volver a intentar.
   - Todos pueden terminar el teaser.
3. Al finalizar, anuncio de premios y recordatorio del evento oficial.

### Evento Oficial (18 y 20 nov)

1. Charla inicial (5 min).
2. Video PEI (3 min).
3. Explicación de reglas (5 min).
4. Juego de preguntas (15–20 min).
   - 10 preguntas máximo.
   - 1 minuto para responder cada una.
   - Si respondes mal → eliminado de la partida (mensaje: “Mantente conectado y estudia”).
   - Se muestra gráfico con resultados por sede o área después de cada pregunta.
5. Tómbola online (para quienes llegaron hasta la última pregunta o en caso de empate).
6. Anuncio de ganador y cierre.

---

## 🖥️ MVP – Funcionalidades Iniciales

### Registro

- Formulario: nombre, correo, sede.
- Validación: un usuario puede entrar más de una vez pero no puede ganar 2 veces.

### Juego

- Vista de presentación inicial (logo + colores AIEP - Color: #AA0101).
- Animaciones en todo el proceso.
- Preguntas con opciones (máx. 10).
- Temporizador de 1 minuto por pregunta.
- Teaser: opción de reintentar preguntas.
- Evento oficial: eliminación al fallar (pantalla de mensaje).
- Gráficos post-pregunta (porcentaje de respuestas correctas y ranking por sede).
- Preguntas variables por día (salvo 1er y 2do día del teaser).

### Sorteo / Tómbola

- Sistema aleatorio de selección en caso de empate o múltiple llegada al final.

### Comunicación

- Notificación vía correo 30 min antes de cada sesión (manual desde AIEP).
- Mensajes internos personalizados (ej: “perdiste, revisa el PEI”).

### Exportación de datos

- Al finalizar, exportar en Excel:
  - Nombre, correo, sede, respuestas, tiempo de respuesta, estado (ganador/eliminado).

---

## 📌 Casos Especiales

- **Todos fallan en una pregunta** → posibilidad de reiniciar el concurso con una nueva ronda.
- **Todos llegan a la última pregunta** → uso obligatorio de tómbola.
- **Más de 1000 conexiones simultáneas** → optimizar para escalabilidad y estabilidad en el CGD.

---

## Lista de sedes

- AIEP Calama
- AIEP Antofagasta
- AIEP La Serena
- AIEP San Felipe
- AIEP Viña del Mar
- AIEP Valparaíso
- AIEP San Antonio
- AIEP Santiago Norte
- AIEP Barrio Universitario
- AIEP Bellavista
- AIEP San Joaquín
- AIEP Maipú
- AIEP San Bernardo
- AIEP Rancagua
- AIEP San Fernando
- AIEP Curicó
- AIEP Talca
- AIEP Chillán
- AIEP Concepción
- AIEP Los Ángeles
- AIEP Temuco
- AIEP Osorno
- AIEP Puerto Montt
- AIEP Castro
- AIEP Online
- AIEP Nivel Central

## Valores

- CALIDAD: Promovemos el trabajo bien realizado,
  la mejora continua y la innovación.
- COMPROMISO: Cumplimos con lo que prometemos a la
  comunidad educativa y a la sociedad.
- RESPETO: Valoramos la dignidad e individualidad de las
  personas y la responsabilidad ciudadana.
- TRANSPARENCIA: Actuamos con ética y transparencia en todos
  los ámbitos
- COLABORACIÓN: Trabajamos como un solo equipo para
  resolver los desafíos

## ✅ Actualizaciones Implementadas

### Evento Oficial (Diciembre 2024)

Se ha implementado el sistema completo del evento oficial con las siguientes características:

- ✅ **Panel de Administrador** (`/oficial/admin`)
  - Control manual de activación de preguntas
  - Estadísticas en tiempo real por pregunta
  - Ranking de sedes después de preguntas 4 y 8
  - Sistema de sorteo automatizado

- ✅ **Vista de Participante** (`/oficial`)
  - Sin feedback inmediato de respuestas
  - Entrada tardía permitida (pueden responder desde pregunta 1)
  - Temporizador de 60 segundos sincronizado
  - Resultados finales con revisión de respuestas correctas

- ✅ **Sistema de Premios**
  - 10/10 correctas → Calificación para sorteo

- ✅ **Base de Datos**
  - Nuevas tablas: GameSession, OfficialAnswer, QuestionActivation
  - Sistema de estados del juego
  - Tracking completo de respuestas

### 📚 Documentación Completa

- **`RESUMEN_IMPLEMENTACION.md`** - Resumen ejecutivo de todo lo implementado
- **`SETUP.md`** - Guía detallada de configuración y uso
- **`CHANGELOG.md`** - Cambios específicos y diferencias con versión anterior
- **`src/scripts/import-questions.example.ts`** - Script para importar preguntas desde JSON

### 🚀 Próximos Pasos

1. Ejecutar migración de base de datos: `pnpm migrate:dev --name add_official_game_tables`
2. Agregar preguntas reales en `/src/types/oficial.ts`
3. Configurar roles de administrador
4. Probar flujo completo antes del evento

## 📑 Pendientes Originales - Estado

- ✅ Temporizador y control de avance de preguntas → **COMPLETADO**
- ✅ Bloqueo de reingreso tras eliminación → **NO REQUERIDO** (permitida entrada tardía)
- ⏳ Integrar branding AIEP en la aplicación → Parcialmente implementado
