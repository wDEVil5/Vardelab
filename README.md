<div align="center">

# 🎓 Vardelab

**Plataforma de microproyectos reales y colaboración interdisciplinaria**

Convierte necesidades reales en microproyectos acotados y acompañados, para que estudiantes universitarios puedan colaborar, entregar resultados y construir un portafolio con evidencia desde una etapa temprana de su carrera, antes de realizar su primera práctica profesional o acceder a su primer empleo.

🔗 **[vardelab.cl](https://vardelab.cl)** — en producción, piloto interno. El catálogo de proyectos y los perfiles públicos de portafolio se pueden explorar sin crear cuenta.

![Estado](https://img.shields.io/badge/estado-en%20producción%20(piloto%20interno)-brightgreen)
![Licencia](https://img.shields.io/badge/licencia-por%20definir-lightgrey)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?logo=zod&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Brevo](https://img.shields.io/badge/Brevo-0B996E?logo=brevo&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white)
![Sentry](https://img.shields.io/badge/Sentry-362D59?logo=sentry&logoColor=white)
![Figma](https://img.shields.io/badge/Figma-F24E1E?logo=figma&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-000000?logo=framermotion&logoColor=white)
![Matter.js](https://img.shields.io/badge/Matter.js-4B5563?logoColor=white)

</div>

> [!IMPORTANT]
> **Propuesta independiente.** Vardelab **no** es una plataforma oficial ni cuenta todavía con patrocinio o aprobación institucional. Es un proyecto en fase de diseño, desarrollado como iniciativa estudiantil y vehículo de aprendizaje full-stack.

---

## 📑 Tabla de contenido

- [¿Qué es Vardelab?](#-qué-es-vardelab)
- [El problema](#-el-problema)
- [Cómo funciona](#-cómo-funciona)
- [Estado del proyecto](#-estado-del-proyecto)
- [Stack tecnológico](#-stack-tecnológico)
- [Alcance del MVP](#-alcance-del-mvp)
- [Arquitectura](#-arquitectura)
- [Estructura del repositorio](#-estructura-del-repositorio)
- [Cómo leer el código](#cómo-leer-el-código)
- [Puesta en marcha](#-puesta-en-marcha)
- [Documentación](#-documentación)
- [Contribución](#-contribución)
- [Licencia](#-licencia)

---

## 🧭 ¿Qué es Vardelab?

Vardelab es una plataforma web que conecta a **estudiantes** con **necesidades reales** publicadas por profesores, organizaciones sociales, unidades internas, centros de estudiantes, emprendimientos y pequeñas empresas. Cada necesidad se transforma en un **microproyecto**: breve, acotado y verificable, con roles definidos, entregable concreto, plazo limitado (2–8 semanas) y una persona responsable de acompañar el proceso.

Su espacio está **entre la formación académica y el trabajo formal**: no reemplaza una bolsa de empleo, un aula virtual ni la intranet institucional.

La idea es crear un puente simple entre quienes tienen una necesidad concreta y quienes necesitan una primera experiencia real para demostrar lo que saben hacer. Cada proyecto debe tener un alcance comprensible, un plazo acotado, roles claros, acompañamiento y un resultado que pueda revisarse y convertirse en evidencia de aprendizaje.

Vardelab busca que la experiencia no termine cuando se entrega un archivo: el proceso completo —postulación, equipo, hitos, retroalimentación y evaluación— queda organizado para que el estudiante pueda explicar qué hizo, cómo lo hizo y qué aprendió.

> **Tesis del proyecto:** el activo principal de Vardelab no es publicar oportunidades, sino **convertir necesidades reales en experiencias formativas verificables y repetibles**.

## 🎯 El problema

Muchos estudiantes aprenden herramientas y conceptos, pero llegan a la práctica profesional **sin experiencia demostrable** ni portafolio suficiente. Al mismo tiempo, muchas organizaciones tienen problemas pequeños que podrían ser experiencias formativas, pero **no cuentan con un canal simple** para estructurarlos y encontrar equipos estudiantiles.

## ⚙️ Cómo funciona

El sitio tiene dos puntos de entrada:

- **[Para estudiantes](https://vardelab.cl/):** la portada destaca proyectos con cupos disponibles. Si no hay ninguno, las tarjetas móviles muestran ejemplos; las oportunidades publicadas se consultan en el [catálogo de proyectos](https://vardelab.cl/proyectos).
- **[Para organizaciones](https://vardelab.cl/organizaciones):** «Del problema al proyecto» ilustra el proceso con el ejemplo *Mapa de senderos*. Una organización que aún no tiene definido el alcance puede [contar su necesidad](https://vardelab.cl/contacto) antes de preparar la propuesta.

En móvil, ambas portadas aprovechan la primera pantalla con tarjetas en abanico. Los botones de navegación son independientes de las tarjetas y estas dejan de rotar si el dispositivo tiene activada la opción de reducir movimiento.

```
Patrocinador  ──▶  Moderación  ──▶  Publicación  ──▶  Postulaciones
   publica          (calidad)         (catálogo)        (estudiantes)
                                                             │
                                                             ▼
  Portafolio  ◀──  Evaluación  ◀──  Entrega  ◀──  Hitos  ◀──  Equipo
  (evidencia)                                                (formado)
```

Un patrocinador describe una necesidad mediante una **plantilla obligatoria**; un moderador verifica que sea apropiada y formativa; los estudiantes postulan a roles concretos; se forma un equipo y el proyecto avanza por hitos hasta la entrega, la evaluación y la generación de **evidencia para el portafolio**.

## 🚦 Estado del proyecto

> **Fase actual: MVP funcional de punta a punta, ya desplegado en producción para un piloto interno controlado — falta pulir diseño en pantallas secundarias y abrir la convocatoria del piloto real.**

La **especificación de producto (PRD) está completa** y el **prototipo en Figma** (todas las pantallas del MVP, mobile + desktop) también. El proyecto avanzó en código sobre esa base: **scaffold** (Next.js + Supabase), **modelo de datos completo** (108 migraciones · 26 tablas de dominio con Row Level Security en el 100%), **tipos TypeScript** generados desde el esquema y **despliegue de migraciones por CI**. Ya está construido el **circuito completo del producto**, de punta a punta, y corriendo en **producción real** en [vardelab.cl](https://vardelab.cl) (Vercel + Supabase Cloud, correo transaccional con dominio propio, monitoreo de errores con Sentry y backup diario de la base) — todavía sin abrir a usuarios externos, en fase de piloto interno controlado:

- **Público** — landing, catálogo con búsqueda/filtros, ficha de proyecto y perfil público de portafolio (SSR).
- **Autenticación** — registro con rol, ingreso, sesión, **confirmación de correo** y **recuperación de contraseña**.
- **Estudiante** — postular a un rol, seguir/retirar postulaciones, integrar equipo, chatear con el equipo, entregar hitos (con documentos adjuntos), ver evaluación recibida y publicar evidencia de portafolio.
- **Patrocinador** — crear organización (con verificación), invitar co-gestores (quedan activos cuando aceptan), ofrecer la propiedad de la organización a un miembro (también requiere aceptación), crear/editar/publicar/cancelar proyectos con roles y habilidades, revisar postulaciones, formar equipo, definir hitos, aprobar entregas y evaluar al equipo.
- **Moderador** — cola de revisión de proyectos y gestión de reportes.
- **Administrador** — métricas del piloto, vista completa de proyectos y organizaciones (incluye aprobar verificaciones y ofrecer la propiedad de una organización como rescate), gestión de catálogos, usuarios y permisos, registro de auditoría y configuración del piloto.
- **Transversal** — notificaciones in-app y por correo (postulaciones, mensajes, hitos, verificación) y mensajería en tiempo real por proyecto.

En desarrollo local, **350 pruebas automatizadas** (lógica de negocio + políticas RLS reales contra Postgres) corren en cada PR vía CI antes de que un cambio llegue a producción. Queda terminar de alinear con Figma algunas pantallas secundarias y abrir la convocatoria del piloto a usuarios externos.

| Fase | Descripción | Estado |
|------|-------------|--------|
| 0 · Descubrimiento | Entrevistas y validación del problema | ✅ Completado |
| 1 · Prototipo | Flujo completo en Figma, probado con usuarios | ✅ Completado |
| 2 · MVP | Flujo publicación → portafolio en producción | 🟢 Desplegado (piloto interno) — falta pulir diseño en pantallas secundarias |
| 3 · Piloto | 10 proyectos, 30–50 estudiantes, 8 semanas | ⬜ Pendiente |
| 4 · Institucionalización | Presentar resultados y buscar continuidad | ⬜ Pendiente |

### 🗺️ Próximos pasos

- **Abrir la Fase 3 (piloto real)**: conseguir organizaciones, sembrar proyectos y abrir la convocatoria a estudiantes externos — es trabajo operativo, no de código.
- **Pulir diseño** en las pantallas secundarias que todavía no están alineadas 1:1 con el prototipo de Figma.

## 🛠️ Stack tecnológico

| Capa | Tecnología | Rol |
|------|-----------|-----|
| Frontend | **Next.js** (React) + **TypeScript** | Web responsive con SSR para el catálogo público |
| Backend administrado | **Supabase** | Autenticación, PostgreSQL, almacenamiento y políticas de acceso |
| Base de datos | **PostgreSQL** | Modelo relacional (proyectos, roles, postulaciones, equipos…) |
| Seguridad | **Row Level Security** + headers (CSP/HSTS) + rate limiting propio + **Zod** | Permisos por rol y por propiedad del registro en la base; límites de intentos en login/registro/recuperación vía una tabla en Postgres (pensada para migrar a **Upstash Redis** si el volumen lo pide más adelante); validación de entradas en las Server Actions con Zod (migración completa desde parsing manual) |
| Correo transaccional | **Supabase Auth** (confirmación/recuperación) + **Brevo** | Confirmación de cuentas, recuperación de contraseña y notificaciones (postulaciones, mensajes, hitos, verificación). El envío está encapsulado en un único módulo (`features/notifications/email.ts`), pensado para migrar a **Amazon SES** sin tocar el resto del código |
| Despliegue | **Vercel** | Entrega continua + dominio propio (HTTPS) |
| CI/CD | **GitHub Actions** | Despliegue automático de migraciones al mergear a `main` |
| Monitoreo | **Sentry** | Reporte de errores de producción en tiempo real (cliente y servidor) |
| Diseño | **Figma** | Prototipos y pruebas antes de programar |

> Los tipos de TypeScript se **autogeneran desde el esquema de Supabase** (`supabase gen types`) para mantener sincronizados la base de datos y el código.

## 📦 Alcance del MVP

<table>
<tr><td>

**✅ Incluido**
- Registro y perfiles (estudiante / patrocinador)
- Creación de proyecto + moderación previa
- Catálogo con filtros
- Postulaciones y formación de equipos
- Organizaciones con co-gestores (invitación con aceptación) y transferencia de propiedad con consentimiento
- Hitos, entregas y evaluación
- Mensajería en tiempo real por proyecto
- Ficha de portafolio verificable
- Reportes y panel administrativo

</td><td>

**⛔ Fuera del MVP (por ahora)**
- Pagos / contratación laboral
- Matching con IA
- SSO institucional y certificados oficiales
- App móvil nativa
- Marketplace sin moderación

</td></tr>
</table>

**Definición de Terminado:** el MVP está listo cuando un patrocinador puede publicar un proyecto aprobado, estudiantes postulan, se forma un equipo, se registran hitos, se entrega un resultado, el patrocinador evalúa y la plataforma genera una evidencia de portafolio. **Ese circuito ya funciona de punta a punta y está desplegado en producción** (piloto interno); queda pulir diseño en pantallas secundarias y abrir la convocatoria del piloto real.

## 🏗️ Arquitectura

```mermaid
flowchart TD
    U["Usuarios (web responsive)"] --> FE["Frontend · Next.js + TS en Vercel"]
    FE --> SB["Supabase"]
    SB --> AU["Auth (correo)"]
    SB --> DB["PostgreSQL + Row Level Security"]
    SB --> ST["Storage (evidencias/archivos)"]
    FE --> MAIL["Correo transaccional"]
```

## 📁 Estructura del repositorio

> `app/`, `components/`, `features/`, `lib/supabase/`, `types/`, `supabase/` y `tests/` (lógica de negocio + políticas RLS reales) están en uso, con CI corriendo en cada PR.

```
vardelab/
├── app/          # Páginas y rutas (Next.js App Router)
├── components/   # Interfaz reutilizable
├── features/     # Proyectos, postulaciones, equipos (lógica de dominio)
├── lib/          # Cliente de Supabase y utilidades
├── types/        # Modelos TypeScript (autogenerados + propios)
├── tests/        # Pruebas (incluye políticas RLS)
├── docs/         # Decisiones y documentación
└── supabase/     # Migraciones y políticas
```

## Cómo leer el código

Empieza por una pantalla que conozcas y sigue sus importaciones. En Next.js, las carpetas entre paréntesis agrupan páginas sin cambiar sus URL. Por ejemplo, [la página del catálogo](app/%28site%29/proyectos/page.tsx) corresponde a `/proyectos`, no a `/site/proyectos`.

| Si quieres entender… | Empieza aquí | Después revisa… |
|---|---|---|
| Cómo se muestra un proyecto | [Catálogo](app/%28site%29/proyectos/page.tsx) | [Tarjeta de proyecto](features/projects/components/project-card.tsx). También se usa en la portada y en proyectos similares. |
| De dónde salen los resultados | [Consultas de proyectos](features/projects/queries.ts), función `getPublishedProjectsPage` | [Búsqueda en SQL](supabase/migrations/20260916140000_m78_busqueda_y_paginacion_real_del_catalogo.sql). La base filtra y pagina antes de devolver los resultados. |
| Por qué cambia el menú según la cuenta | [Layout del panel](app/%28app%29/layout.tsx) | [Consulta del usuario actual](features/auth/queries.ts), función `getCurrentUser`. El panel comprueba la sesión y construye la navegación según el rol. |
| Cómo se guarda una evidencia | [Acciones de portafolio](features/portfolio/actions.ts), función `addPortfolioItem` | [Reglas de pertenencia y divulgación](supabase/migrations/20260926010000_m102_portafolio_pertenencia_y_divulgacion.sql) y [pruebas de portafolio](tests/portfolio-actions.test.mjs). |

En `features/`, los archivos `queries.ts` suelen leer datos y los `actions.ts` procesan cambios desde el servidor. Para entender un permiso, revisa también las [migraciones](supabase/migrations): una política de acceso por fila (RLS) puede impedir una operación aunque la interfaz muestre el botón.

**Ejercicio:** busca `ProjectCard` en el repositorio. Compara las propiedades que recibe en la portada y en el catálogo. ¿Por qué el enlace de una tarjeta del catálogo puede conservar los filtros al volver?

---

## 🚀 Puesta en marcha

Requisitos: **Node.js 24** (la versión que usa [CI](.github/workflows/ci.yml)), **npm** y (para Supabase local) **Docker**.

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar Supabase local (requiere Docker) — imprime las claves locales
npx supabase start

# 3. Variables de entorno
cp .env.example .env.local
# Pegar en .env.local la API URL y la anon key que imprimió `supabase start`

# 4. Entorno de desarrollo
npm run dev        # http://localhost:3000
```

> `supabase start` aplica automáticamente las migraciones de `supabase/migrations/`. Para reconstruir la base desde cero o regenerar los tipos tras cambiar el esquema:
>
> ```bash
> npx supabase db reset                                                                    # recrea la base y reaplica todas las migraciones
> npx supabase gen types typescript --local 2>/dev/null > types/database.types.ts          # regenera los tipos TS (stderr aparte: si se mezcla con stdout corrompe el archivo)
> ```

**Variables de entorno** (`.env.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # solo servidor, nunca en el cliente
```

**Tipos y lint** (mismo orden que el CI — `next typegen` primero: `tsc` referencia tipos de rutas que Next genera):

```bash
npx next typegen
npx tsc --noEmit
npm run lint
```

**Correr las pruebas** (mismos comandos que usa el CI):

```bash
node --test tests/*.test.mjs       # lógica de negocio (no necesita Supabase corriendo)
npx supabase start                 # solo para las de RLS — necesita Docker
node --test tests/rls/*.test.mjs   # políticas RLS reales contra Postgres
```

> La app arranca aunque Supabase no esté configurado todavía: el `proxy.ts` se salta la sesión si faltan las claves.

## 📚 Documentación

- **PRD (Product Requirements Document)** — documento maestro y fuente de verdad del producto (visión, requisitos, modelo de datos, arquitectura, piloto, riesgos y ADR). *Documento vivo, en Notion.*
- El informe conceptual completo (36 páginas) sirve como base del PRD.

## 🤝 Contribución

Vardelab es actualmente un proyecto de una sola persona, en construcción del MVP. La construcción del MVP puede hacerse en solitario; **el piloto no**: requiere sumar mentores, patrocinadores y un enlace institucional. Si te interesa colaborar (mentoría, proyectos semilla o desarrollo), abre un *issue* para conversarlo.

## 📄 Licencia

Por definir. Hasta entonces, todos los derechos reservados por el autor. Cualquier uso del código o del contenido requiere autorización previa.

---

<div align="center">
<sub>Desarrollado por <a href="https://github.com/wDEVil5">W_ILNE_S</a> · Ingeniería en Computación e Informática, UNAB · 2026</sub>
</div>
