# Veloce CRM: Prompts del plan de 10 días

Cómo usar: abre una conversación nueva por día en Claude Code (dentro del repo). Pega la **apertura**, luego el **prompt del día**. Al terminar, pega el **cierre**. Un día = una conversación.

---

## APERTURA (pegar siempre primero)

```
Hoy es el Día {N}. Lee CLAUDE.md y el Handoff (sección 10). No pidas el PDF del brief.
Haz SOLO el entregable de abajo. Si algo cae en "fuera de alcance", recházalo en una línea.
Primero dame un plan de máximo 10 líneas con criterios de aceptación y espera mi OK.
```

## CIERRE (pegar siempre al final)

```
Corre tests, lint y build y corrige errores. Actualiza README/DECISIONS/ROADMAP solo si
algo cambió. Reescribe el Handoff en CLAUDE.md (máx. 5 líneas: qué se completó, estado,
decisiones, pendientes, siguiente sesión). Haz commit con mensaje claro. Dime en 3 líneas
cómo verifico el resultado yo mismo.
```

---

## DÍA 1: Inspección del repo y arquitectura

```
ENTREGABLE: base técnica del proyecto, sin funcionalidades.
1. Inspecciona el repo y resume en 5 líneas qué existe y qué falta. No sobrescribas nada.
2. Crea el proyecto: Next.js (App Router) + TypeScript strict + Tailwind + cliente Supabase
   (@supabase/ssr). Configura ESLint, Prettier y Vitest.
3. Estructura de carpetas clara (app/, components/, lib/, supabase/migrations/, tests/, docs/).
4. Crea DECISIONS.md (stack elegido y por qué, 1 línea por decisión), ROADMAP.md (P0 por días,
   P1, P2), README.md base (instalar, correr, probar) y .env.example con variables vacías.
5. Página de inicio mínima en español con la paleta de marca de CLAUDE.md.
ACEPTACIÓN: `npm run dev`, `npm run lint`, `npm test` y `npm run build` pasan. No hay secretos
en el repo y .env* está en .gitignore.
NO HAGAS: auth, tablas, pantallas de negocio, dependencias de UI pesadas.
```

## DÍA 2: Esquema de base de datos y RLS

```
ENTREGABLE: migraciones SQL de Supabase con RLS. Parte del modelo de CLAUDE.md sección 7
(no hay schema_spec.sql; tú lo defines).
1. Migraciones para: organizations, memberships, customers, pipeline_stages, deals, activities,
   tasks, sales, sources. Todas las tablas de negocio con organization_id not null, claves
   foráneas, índices por organization_id y timestamps created_at/updated_at.
2. Funciones helper SQL: is_org_member(org_id) e is_org_admin(org_id).
3. RLS activado en TODAS las tablas, con políticas explícitas de select/insert/update/delete.
   Reglas: miembros leen y escriben datos de su organización; solo admin gestiona
   memberships y borra la organización.
4. Función/trigger para que al crear una organización se creen sus etapas por defecto
   (Prospectos, Seguimiento, Cerrado, Perdido) y sus fuentes por defecto.
5. Seed de desarrollo en archivo separado, con datos marcados "DEMO", que nunca corre en producción.
ACEPTACIÓN: las migraciones se aplican en una base limpia (supabase db reset). Una consulta
lista todas las tablas del esquema public y confirma que ninguna tiene RLS desactivado.
Documenta el modelo en docs/DATA_MODEL.md (máx. 1 página).
NO HAGAS: UI, auth de la app, tablas de pedidos, citas o inventario.
```

## DÍA 3: Auth y contexto multiempresa

```
ENTREGABLE: autenticación y espacios de organización funcionando.
1. Registro, inicio y cierre de sesión con Supabase Auth (email + contraseña). Textos en español.
2. Al registrarse, el usuario crea su organización y queda como admin.
3. Selector de organización activa (si pertenece a más de una) y contexto de organización
   disponible en toda la app.
4. Middleware: rutas protegidas, redirección a login y verificación de rol (admin / member).
5. Layout con panel lateral: Inicio, Clientes, Pipeline, Tareas, Ventas (páginas vacías con
   estado vacío explicativo).
6. Invitar colaboradores: propón la opción más simple (p. ej. admin agrega por email a un
   usuario existente). Si implica correo transaccional o costo, pospónla y anótalo en DECISIONS.md.
ACEPTACIÓN: dos usuarios se registran y cada uno entra solo a su organización. Un usuario sin
sesión no accede a ninguna ruta interna. Un member no ve opciones de admin.
NO HAGAS: recuperación de contraseña avanzada, login social, facturación, perfiles extensos.
```

## DÍA 4: Pruebas de aislamiento entre organizaciones

```
ENTREGABLE: pruebas automáticas que demuestren aislamiento de datos. No añadas funcionalidades.
1. Prepara un fixture: Org A (admin + member) y Org B (admin), con un registro en cada tabla.
2. Para CADA tabla de negocio prueba que un usuario de A no puede leer, insertar, actualizar
   ni borrar datos de B, y viceversa. Prueba también que un usuario anónimo no accede a nada.
3. Prueba permisos por rol: member no gestiona memberships ni borra la organización.
4. Prueba que no se puede insertar un registro con organization_id ajeno.
5. Si alguna prueba falla, arregla la política RLS (nueva migración, no edites las anteriores).
ACEPTACIÓN: `npm test` corre todo y pasa. docs/SECURITY_TESTS.md lista qué se prueba (tabla
tabla × operación). Si una operación no está cubierta, dilo explícitamente.
NO HAGAS: pantallas nuevas ni refactors ajenos a seguridad.
```

## DÍA 5: Clientes (CRUD y búsqueda)

```
ENTREGABLE: módulo Clientes completo.
1. Tabla de clientes con búsqueda (nombre, teléfono, email), filtro por fuente y paginación.
2. Crear y editar en modal con formulario corto: nombre (obligatorio), teléfono, email,
   fuente, notas. Validación en frontend y backend (zod), teléfonos colombianos aceptados con
   formato flexible, mensajes de error claros en español.
3. Ficha de cliente (/clientes/[id]) con datos de contacto y espacio reservado para actividad.
4. Eliminar con confirmación. Estado vacío que explique cómo crear el primer cliente.
5. Evita duplicados obvios (mismo teléfono en la organización): avisa, no bloquees.
ACEPTACIÓN: crear, editar, buscar, filtrar y eliminar funcionan; un cliente de otra
organización nunca aparece (agrega una prueba). Usable en pantalla de 375 px.
NO HAGAS: importación masiva, campos configurables, segmentación avanzada.
```

## DÍA 6: Kanban e interacciones

```
ENTREGABLE: pipeline Kanban e historial de interacciones.
1. Tablero con las etapas de la organización como columnas y oportunidades (deals) como tarjetas.
2. Crear oportunidad vinculada a un cliente (título, valor opcional en COP, responsable).
3. Arrastrar y soltar entre etapas (dnd-kit u opción más simple), persistiendo en base de datos,
   con actualización optimista y reversión si falla. Alternativa táctil: menú "mover a…".
4. Cada cambio de etapa genera una actividad automática.
5. En la ficha del cliente: línea de tiempo con interacciones (llamada, mensaje, reunión, nota).
   Formulario rápido para agregar una; muestra autor y fecha.
ACEPTACIÓN: mover una tarjeta persiste tras recargar; el historial refleja la interacción;
funciona en celular. Agrega pruebas para el movimiento de etapa y el aislamiento.
NO HAGAS: etapas personalizables por UI, automatizaciones, integración con WhatsApp/Instagram.
```

## DÍA 7: Tareas y recordatorios

```
ENTREGABLE: módulo Tareas.
1. Crear tarea con título, fecha límite, responsable y vínculo opcional a cliente u oportunidad.
2. Estados: pendiente y hecha. Marcar hecha en un clic.
3. Vista de tareas con pestañas/filtros: Hoy, Vencidas, Próximas, Hechas; filtro por responsable.
4. Recordatorio = indicador dentro de la app (insignia con vencidas/de hoy en el panel lateral).
   Sin correo, SMS ni push.
5. Desde la ficha del cliente y la tarjeta del Kanban se puede crear una tarea ya vinculada.
ACEPTACIÓN: una tarea vencida aparece resaltada y contada; cumplir una la saca de pendientes;
pruebas de aislamiento incluyen tasks.
NO HAGAS: tareas recurrentes, subtareas, calendario, notificaciones externas.
```

## DÍA 8: Ventas, fuente y dashboard

```
ENTREGABLE: registro de ventas y dashboard P0.
1. Registrar venta: cliente, monto en COP, fecha, fuente/canal, oportunidad opcional.
   Al mover una oportunidad a "Cerrado", ofrece registrar la venta con datos prellenados.
2. Lista de ventas con filtro por fecha y fuente.
3. Dashboard con cifras claras: total de clientes, oportunidades abiertas por etapa, ventas del
   mes y total por fuente, tareas pendientes y vencidas. Tablas o barras simples.
4. Cada indicador muestra qué mide en una frase corta. Estado vacío cuando no hay datos.
ACEPTACIÓN: crear una venta cambia las cifras del dashboard; los números coinciden con las
listas; los datos son solo de la organización activa (prueba incluida).
NO HAGAS: gráficas decorativas, predicciones, comparativos complejos, facturación.
```

## DÍA 9: Exportación y pulido de UX

```
ENTREGABLE: exportación de datos y pulido.
1. Exportar a CSV (UTF-8 con BOM para que Excel lea tildes): clientes, oportunidades,
   actividades, tareas y ventas. Solo datos de la organización activa. Decide y documenta si es
   solo admin (recomendado).
2. Botón "Exportar todos mis datos" para admin. Documenta en docs/DATA_PRIVACY.md el
   procedimiento de eliminación de datos de una organización (finalidad, datos que se guardan,
   cómo exportar y cómo borrar). No afirmes certificación legal.
3. Revisión responsive a 375 px en todas las pantallas; corrige lo roto.
4. Estados vacíos, estados de carga y mensajes de error útiles en todas las vistas.
5. Validación de formularios consistente. Revisión básica de accesibilidad (labels, foco, contraste).
ACEPTACIÓN: los CSV abren bien en Excel; ninguna pantalla tiene scroll horizontal en móvil;
exportar nunca incluye datos de otra organización (prueba incluida).
NO HAGAS: importación CSV/Excel (es P1), reportes PDF, personalización de marca por cliente.
```

## DÍA 10: Datos demo, QA y checklist de piloto

```
ENTREGABLE: producto listo para presentar a un negocio piloto.
1. Seed de demostración solo para desarrollo: una organización "Demo Veloce" con datos
   claramente marcados [DEMO]. Debe negarse a correr si el entorno es producción.
2. Recorre los 10 criterios de aceptación del MVP y reporta cada uno como OK/FALLA con evidencia:
   (1) iniciar sesión, (2) entrar a su organización, (3) registrar y buscar cliente,
   (4) crear oportunidad y moverla, (5) registrar interacción, (6) crear tarea con vencimiento,
   (7) registrar venta y fuente, (8) ver indicadores, (9) exportar información,
   (10) comprobar que no accede a datos de otra organización. Corrige las FALLAS.
3. Completa README.md (instalar, correr, probar, desplegar en Vercel + Supabase) y ROADMAP.md
   (P1 y P2 con el orden sugerido).
4. Crea PILOT_CHECKLIST.md: variables de entorno de producción, copias de seguridad de
   Supabase, usuario admin del piloto, texto de finalidad de datos para el negocio, qué medir
   en las primeras 2 semanas (usuarios activos, registros creados, tareas completadas).
ACEPTACIÓN: test, lint y build pasan; el despliegue de prueba funciona; ninguna FALLA queda abierta
sin justificación escrita en ROADMAP.md.
NO HAGAS: nuevas funcionalidades, ni "mejoras" fuera de lo corregido en el punto 2.
```

---

## Reglas rápidas

- Si Claude propone facturación, POS, app móvil, IA o integración con WhatsApp/Instagram: respóndele "fuera de alcance P0".
- Si un día falla y no termina, haz otra conversación con el mismo día y escribe: "Continúa el Día N desde el Handoff".
- No pegues archivos grandes ni el PDF. Si Claude necesita un archivo, que lo lea del repo.
