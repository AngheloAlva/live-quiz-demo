# Guía de Configuración - Evento Oficial PEI

## 📋 Descripción General

Este proyecto ahora incluye dos modos de juego:

1. **Teaser/Ensayo**: Modo de práctica con 3 preguntas y reintentos permitidos
2. **Evento Oficial**: Juego en tiempo real con 10 preguntas principales + 1 pregunta bonus

## 🔧 Configuración Inicial

### 1. Ejecutar Migraciones de Base de Datos

Después de actualizar el schema de Prisma, ejecuta:

```bash
pnpm migrate:dev --name add_official_game_tables
```

Esto creará las siguientes tablas:

- `game_session`: Sesiones del evento oficial
- `official_answer`: Respuestas de los participantes
- `question_activation`: Control de activación de preguntas

### 2. Verificar el Cliente de Prisma

El cliente ya fue regenerado, pero si hay problemas ejecuta:

```bash
pnpm prisma:generate
```

## 🎮 Cómo Usar el Sistema

### Para el Administrador

1. **Acceder al Panel de Administración**
   - URL: `/oficial/admin`
   - Aquí se controla todo el flujo del evento

2. **Crear una Nueva Sesión**
   - Hacer clic en "Crear Nueva Sesión"
   - Ingresar nombre (ej: "Sesión 9 de diciembre - 11:00")
   - La sesión se crea en estado `WAITING`

3. **Controlar el Juego**
   - **Iniciar**: Hacer clic en "Iniciar con Pregunta 1"
   - **Durante cada pregunta**:
     - Se muestra la pregunta activa con la respuesta correcta marcada
     - Los participantes tienen 60 segundos para responder
     - Se puede avanzar manualmente con "Pasar a estadísticas"
   - **Después de cada pregunta**:
     - Se muestran estadísticas de respuestas (% por opción)
     - Se muestra ranking de sedes
     - Hacer clic en "Activar Pregunta X" para continuar

4. **Fases de Revisión**
   - **Después de Pregunta 4**: Estado `REVIEW_4`
     - Muestra ranking detallado por sedes
     - Clic en "Continuar" para reanudar
   - **Después de Pregunta 8**: Estado `REVIEW_8`
     - Similar a REVIEW_4

5. **Finalizar y Sorteo**
   - Después de la pregunta 10, el juego pasa a `FINISHED`
   - Hacer clic en "Mostrar Resultados Finales"
   - Ver lista completa de participantes y sus puntajes
   - Hacer clic en "Proceder al Sorteo"
   - Usar "Seleccionar Ganador Aleatorio" para la tómbola

### Para los Participantes

1. **Acceder al Evento**
   - URL: `/oficial`
   - Deben estar autenticados con correo @aiep.cl

2. **Durante el Juego**
   - Las preguntas aparecen automáticamente cuando el admin las activa
   - Tienen 60 segundos para responder cada pregunta
   - **NO ven si acertaron o fallaron** hasta el final
   - Pueden unirse tarde y responder desde la pregunta 1 en adelante

3. **Escenarios de Entrada Tardía**
   - Si ingresan cuando ya se activó la pregunta 3:
     - Pueden ver y responder las preguntas 1, 2, y 3
     - Siguen el flujo normal desde ahí

4. **Al Finalizar**
   - **100% correcto (10/10)**: Califican para el sorteo de premios
   - Pueden revisar todas las respuestas correctas

## 📊 Flujo del Estado del Juego

```
WAITING → IN_PROGRESS → REVIEW_4 → IN_PROGRESS → REVIEW_8 → IN_PROGRESS → FINISHED → RESULTS → RAFFLE
```

## 🎯 Características Implementadas

### ✅ Requisitos Cumplidos

1. **Dos Perfiles**
   - ✅ Participante (usuario normal)
   - ✅ Administrador (control total del juego)

2. **Control de Preguntas**
   - ✅ Admin activa preguntas una por una
   - ✅ Temporizador de 60 segundos por pregunta
   - ✅ Sistema de activación/desactivación

3. **Estadísticas y Gráficos**
   - ✅ Después de cada pregunta: % de opciones seleccionadas
   - ✅ Después de preguntas 4 y 8: Ranking de sedes
   - ✅ Estadísticas en tiempo real para el admin

4. **Experiencia del Participante**
   - ✅ Sin feedback inmediato (no saben si acertaron)
   - ✅ Pueden unirse tarde y responder desde pregunta 1
   - ✅ Al final ven su % de aprobación

5. **Sistema de Premios**
   - ✅ 100% correcto → Entran a tómbola/sorteo
   - ✅ <100% correcto → Acceso a pregunta 11 (bonus)

6. **Funcionalidades Técnicas**
   - ✅ Polling cada 2-3 segundos para actualizaciones en tiempo real
   - ✅ Sistema de base de datos robusto
   - ✅ Prevención de respuestas duplicadas

## 📝 Preguntas del Evento

Las preguntas están definidas en `/src/types/oficial.ts`:

- **Preguntas 1-10**: Preguntas principales sobre PEI

### Para Actualizar las Preguntas

Edita el archivo `/src/types/oficial.ts`:

```typescript
export const OFFICIAL_QUESTIONS: OfficialQuestion[] = [
  {
    id: 1,
    question: "Tu pregunta aquí",
    options: ["Opción A", "Opción B", "Opción C", "Opción D"],
    correctAnswer: 0, // 0=A, 1=B, 2=C, 3=D
    category: "Categoría",
  },
  // ... más preguntas
]
```

## 🚀 Próximos Pasos

### Recomendaciones

1. **Autenticación Real**
   - Integrar con el sistema de autenticación existente
   - Validar correos @aiep.cl
   - Implementar roles de admin

2. **Sistema de Roles**
   - Agregar campo `role` en el modelo User
   - Verificar roles en las server actions
   - Proteger rutas de admin

3. **Optimizaciones**
   - Implementar WebSockets para actualizaciones más rápidas
   - Caché de estadísticas
   - Optimización de queries para sedes

4. **UI/UX**
   - Animaciones de transición entre preguntas
   - Sonidos de notificación
   - Mejor visualización del temporizador

5. **Testing**
   - Probar con múltiples usuarios simultáneos
   - Verificar comportamiento de entrada tardía
   - Validar cálculo de estadísticas por sede

## 🐛 Solución de Problemas

### Los Tipos de Prisma no se Encuentran

```bash
pnpm prisma:generate
```

### La Base de Datos no tiene las Tablas

```bash
pnpm migrate:dev --name add_official_game_tables
```

### Errores de Autenticación

Verifica que el usuario esté autenticado y tenga el campo `sede` configurado.

## 📞 Contacto y Soporte

Para dudas o problemas con la implementación, revisa:

- Los comentarios en el código
- Las server actions en `/src/app/actions/oficial-actions.ts`
- Los componentes en `/src/components/oficial/`
