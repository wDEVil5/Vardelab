import { test } from 'node:test';
import assert from 'node:assert/strict';
import { queryAs, expectError, expectRlsError, SEED } from './client.mjs';

/**
 * Pruebas reales de RLS, tanda 4 (última): las funciones `security definer`
 * que las Server Actions llaman vía `.rpc(...)`. Son las más delicadas del
 * proyecto — `security definer` salta la RLS por completo, así que cada una
 * tiene que reautorizar a mano adentro; si a alguna se le olvida (o alguien
 * la rompe en el futuro), cualquier usuario autenticado podría invocarla
 * directo, sin pasar por la Server Action ni por ninguna policy.
 *
 * Mismo arnés que el resto de `tests/rls/`, ver `client.mjs` y
 * `policies.test.mjs`.
 */

// --- accept_application (M84) ------------------------------------------------

test('accept_application rechaza a quien no gestiona ese rol ni es admin', () => {
  expectError(
    () => queryAs({
      role: 'authenticated', userId: SEED.DIEGO,
      sql: `select public.accept_application('${SEED.APPLICATION_VALENTINA_EN_ORG_CAMILA}');`,
    }),
    /No autorizado/,
  );
});

test('accept_application con un id que no existe devuelve "no_encontrada"', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.CAMILA,
    sql: `select public.accept_application('00000000-0000-0000-0000-000000000000');`,
  });
  assert.deepEqual(rows, ['no_encontrada']);
});

test('accept_application sobre una postulación que ya no está "enviada" devuelve "ya_procesada"', () => {
  // f0000000-...-001 ya está 'aceptada' en el seed.
  const rows = queryAs({
    role: 'authenticated', userId: SEED.CAMILA,
    sql: `select public.accept_application('${SEED.APPLICATION_VALENTINA_EN_ORG_CAMILA}');`,
  });
  assert.deepEqual(rows, ['ya_procesada']);
});

// Postular exige ser 'estudiante' (`applications_insert_own`) — Valentina es
// la única cuenta de ese rol en el seed, y ya tiene una postulación activa en
// los dos proyectos existentes (M66: como máximo una por proyecto). Para
// poder insertar postulaciones nuevas sin chocar con eso, estas pruebas crean
// también un proyecto efímero propio (de la organización de Camila), además
// del rol — todo dentro de la misma transacción que se revierte sola.

test('accept_application da "sin_cupos" cuando el rol ya no tiene lugar', () => {
  const PROJECT_EFIMERO = 'f9000000-0000-0000-0000-00000000000b';
  const ROLE = 'f9000000-0000-0000-0000-000000000015';
  const APP_A = 'f9000000-0000-0000-0000-000000000016';
  const APP_B = 'f9000000-0000-0000-0000-000000000017';
  // Dos postulantes al mismo rol de un cupo: como Valentina (la única
  // estudiante del seed) no puede postular dos veces al mismo proyecto, la
  // segunda postulación se inserta ya en estado 'enviada' directo por la
  // gestora (fixture) — lo que importa para esta prueba es el conteo dentro
  // de `accept_application`, no cómo llegó la fila.
  const rows = queryAs({
    role: 'authenticated', userId: SEED.CAMILA,
    sql: `
      insert into public.projects (id, org_id, created_by, titulo, status) values ('${PROJECT_EFIMERO}', '${SEED.ORG_CAMILA}', '${SEED.CAMILA}', 'Proyecto efímero', 'seleccion');
      insert into public.project_roles (id, project_id, nombre, cupos) values ('${ROLE}', '${PROJECT_EFIMERO}', 'Rol de un cupo', 1);
      set request.jwt.claim.sub = '${SEED.VALENTINA}';
      insert into public.applications (id, project_role_id, project_id, applicant_id, mensaje)
        values ('${APP_A}', '${ROLE}', '${PROJECT_EFIMERO}', '${SEED.VALENTINA}', 'postulo A');
      set request.jwt.claim.sub = '${SEED.CAMILA}';
      select public.accept_application('${APP_A}');
      -- Segundo "postulante" (Marcos, moderador -- no cumpliría la RLS de
      -- insertar como estudiante): se inserta directo con role postgres
      -- (superusuario, salta la RLS) solo para armar el fixture; lo que se
      -- prueba es accept_application, no este insert.
      set role postgres;
      insert into public.applications (id, project_role_id, project_id, applicant_id, mensaje, status)
        values ('${APP_B}', '${ROLE}', '${PROJECT_EFIMERO}', '${SEED.MARCOS}', 'segundo postulante (fixture)', 'enviada');
      set role authenticated;
      set request.jwt.claim.sub = '${SEED.CAMILA}';
      select public.accept_application('${APP_B}');
    `,
  });
  assert.deepEqual(rows, ['ok', 'sin_cupos']);
});

test('accept_application, en el camino "ok", deja a la persona en el equipo del proyecto', () => {
  const PROJECT_EFIMERO = 'f9000000-0000-0000-0000-00000000000c';
  const ROLE = 'f9000000-0000-0000-0000-000000000013';
  const APP = 'f9000000-0000-0000-0000-000000000014';
  const rows = queryAs({
    role: 'authenticated', userId: SEED.CAMILA,
    sql: `
      insert into public.projects (id, org_id, created_by, titulo, status) values ('${PROJECT_EFIMERO}', '${SEED.ORG_CAMILA}', '${SEED.CAMILA}', 'Proyecto efímero', 'seleccion');
      insert into public.project_roles (id, project_id, nombre, cupos) values ('${ROLE}', '${PROJECT_EFIMERO}', 'Rol de prueba', 1);
      set request.jwt.claim.sub = '${SEED.VALENTINA}';
      insert into public.applications (id, project_role_id, project_id, applicant_id, mensaje)
        values ('${APP}', '${ROLE}', '${PROJECT_EFIMERO}', '${SEED.VALENTINA}', 'postulo');
      set request.jwt.claim.sub = '${SEED.CAMILA}';
      select public.accept_application('${APP}');
      select status::text from public.applications where id = '${APP}';
      select count(*)::text from public.team_members where user_id = '${SEED.VALENTINA}' and project_role_id = '${ROLE}';
    `,
  });
  assert.deepEqual(rows, ['ok', 'aceptada', '1']);
});

// --- set_user_role (M56) ------------------------------------------------------

test('set_user_role rechaza a quien no es admin', () => {
  expectError(
    () => queryAs({
      role: 'authenticated', userId: SEED.DIEGO,
      sql: `select public.set_user_role('${SEED.MARCOS}', 'estudiante');`,
    }),
    /No autorizado/,
  );
});

test('set_user_role, hecho por un admin, reemplaza el rol de verdad', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.ADMIN,
    sql: `
      select public.set_user_role('${SEED.MARCOS}', 'mentor');
      select role::text from public.user_roles where user_id = '${SEED.MARCOS}';
    `,
  });
  assert.deepEqual(rows, ['mentor']); // reemplazó 'moderador' por 'mentor', no lo agregó aparte
});

// --- find_user_id_by_email (M37, acceso revocado a anon en M82) --------------

test('un visitante sin sesión no puede buscar un usuario por correo', () => {
  expectRlsError(() => queryAs({
    role: 'anon',
    sql: `select public.find_user_id_by_email('estudiante@demo.cl');`,
  }));
});

test('quien gestiona una organización sí puede buscar por correo (lo necesita la invitación a organizaciones)', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.DIEGO, // dueño de la org 002
    sql: `select public.find_user_id_by_email('estudiante@demo.cl');`,
  });
  assert.deepEqual(rows, [SEED.VALENTINA]);
});

test('un usuario autenticado sin ninguna organización no puede usarla como oráculo de correos (M96)', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.MARCOS, // moderador puro, sin org
    sql: `select public.find_user_id_by_email('estudiante@demo.cl');`,
  });
  assert.deepEqual(rows, []); // null: psql imprime una fila vacía, el helper la descarta
});

// --- org_recipient_ids (M39) --------------------------------------------------

test('org_recipient_ids devuelve al dueño de la organización', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.VALENTINA, // cualquiera con sesión, no hace falta relación con la org
    sql: `select public.org_recipient_ids('${SEED.ORG_CAMILA}');`,
  });
  assert.ok(rows.includes(SEED.CAMILA));
});

// --- pilot_registro_abierto (M24) --------------------------------------------

test('pilot_registro_abierto se puede leer sin sesión (lo necesita el registro)', () => {
  assert.doesNotThrow(() => queryAs({ role: 'anon', sql: `select public.pilot_registro_abierto();` }));
});

// --- get_pilot_metrics (M98) --------------------------------------------------

test('get_pilot_metrics rechaza a quien no es admin', () => {
  expectError(
    () => queryAs({
      role: 'authenticated', userId: SEED.CAMILA,
      sql: `select public.get_pilot_metrics();`,
    }),
    /No autorizado/,
  );
});

test('get_pilot_metrics agrega bien los conteos reales del seed', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.ADMIN,
    sql: `select public.get_pilot_metrics();`,
  });
  const metrics = JSON.parse(rows[0]);
  // Valores del seed (supabase/seed.sql): 4 proyectos, 2 postulaciones (ambas
  // aceptadas), 2 equipos, 6 hitos (1 aprobado), sin reportes ni evidencias.
  // Las 2 filas de team_members son de la MISMA estudiante (dos equipos
  // distintos) — 1 participante activo (M114), sin ninguna ficha pública.
  assert.equal(metrics.totalProyectos, 4);
  assert.equal(metrics.equiposFormados, 2);
  assert.equal(metrics.evidenciasPortafolio, 0);
  assert.deepEqual(metrics.postulaciones, { total: 2, aceptadas: 2 });
  assert.deepEqual(metrics.hitos, { total: 6, aprobados: 1 });
  assert.deepEqual(metrics.reportes, { abiertos: 0, resueltos: 0 });
  assert.deepEqual(metrics.participantes, { activos: 1, conEvidencia: 0 });
  assert.equal(
    metrics.porEstado.publicado + metrics.porEstado.seleccion,
    4,
  );
});

// --- close_project (M103) ----------------------------------------------------
//
// Proyecto 1 del seed (`PROJECT_ORG_CAMILA`): estado 'publicado', equipo con
// Valentina como única integrante, hito final `e...002` en 'pendiente' (M8:
// default de `milestone_status`). Cada prueba deja el proyecto en el estado
// que necesita dentro de su propia transacción (se revierte al final).

const HITO_FINAL = 'e0000000-0000-0000-0000-000000000002';

test('close_project rechaza a quien no gestiona el proyecto ni es admin', () => {
  expectError(
    () => queryAs({
      role: 'authenticated', userId: SEED.DIEGO,
      sql: `select public.close_project('${SEED.PROJECT_ORG_CAMILA}', '${HITO_FINAL}');`,
    }),
    /No autorizado/,
  );
});

test('close_project devuelve "no_activo" si el proyecto todavía no está activo', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.CAMILA,
    sql: `select public.close_project('${SEED.PROJECT_ORG_CAMILA}', '${HITO_FINAL}');`,
  });
  assert.deepEqual(rows, ['no_activo']);
});

test('close_project devuelve "sin_hito_final" si el hito final no fue entregado', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.CAMILA,
    sql: `
      update public.projects set status = 'activo' where id = '${SEED.PROJECT_ORG_CAMILA}';
      select public.close_project('${SEED.PROJECT_ORG_CAMILA}', '${HITO_FINAL}');
    `,
  });
  assert.deepEqual(rows, ['sin_hito_final']);
});

// D3 de la auditoría de reglas de negocio (confirmada por el dueño): cerrar
// exige evaluar a TODOS los integrantes activos del equipo, no solo la
// entrega final — antes de M103 esto no se comprobaba en ningún punto.
test('close_project devuelve "faltan_evaluaciones" si no se evaluó a todo el equipo', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.CAMILA,
    sql: `
      update public.projects set status = 'activo' where id = '${SEED.PROJECT_ORG_CAMILA}';
      update public.milestones set estado = 'entregado' where id = '${HITO_FINAL}';
      select public.close_project('${SEED.PROJECT_ORG_CAMILA}', '${HITO_FINAL}');
    `,
  });
  assert.deepEqual(rows, ['faltan_evaluaciones']);
});

test('close_project cierra el proyecto de forma atómica cuando hay entrega y evaluación de todo el equipo', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.CAMILA,
    sql: `
      update public.projects set status = 'activo' where id = '${SEED.PROJECT_ORG_CAMILA}';
      update public.milestones set estado = 'entregado' where id = '${HITO_FINAL}';
      insert into public.evaluations (project_id, evaluatee_id, evaluator_id, puntaje)
        values ('${SEED.PROJECT_ORG_CAMILA}', '${SEED.VALENTINA}', '${SEED.CAMILA}', 5);
      select public.close_project('${SEED.PROJECT_ORG_CAMILA}', '${HITO_FINAL}');
      select status from public.projects where id = '${SEED.PROJECT_ORG_CAMILA}';
      select estado from public.milestones where id = '${HITO_FINAL}';
    `,
  });
  assert.deepEqual(rows, ['ok', 'completado', 'aprobado']);
});

// --- set_portfolio_item_moderacion (M105) ------------------------------------
//
// Propuesta confirmada de REGLAS_NEGOCIO.md: admin/moderador pueden ocultar
// una ficha de portafolio que divulgue datos no autorizados. Cada prueba crea
// su propia ficha dentro de la transacción (se revierte al final).

const PORTFOLIO_ITEM_MOD = 'f9000000-0000-0000-0000-000000000009';

test('set_portfolio_item_moderacion rechaza a quien no es moderador ni admin', () => {
  expectError(
    () => queryAs({
      // El insert lo hace la dueña (Valentina) — si lo hiciera Diego, ni
      // siquiera llegaría a probar la función: reventaría antes, por la
      // policy de escritura (M102), que es un fallo distinto al que prueba
      // este test.
      role: 'authenticated', userId: SEED.VALENTINA,
      sql: `
        insert into public.portfolio_items (id, profile_id, titulo, visibility)
          values ('${PORTFOLIO_ITEM_MOD}', '${SEED.VALENTINA}', 'App de tareas', 'publico');
        set request.jwt.claim.sub = '${SEED.DIEGO}';
        select public.set_portfolio_item_moderacion('${PORTFOLIO_ITEM_MOD}', true, 'expone datos internos');
      `,
    }),
    /No autorizado/,
  );
});

test('el propio dueño tampoco puede ocultar su ficha por esta vía', () => {
  expectError(
    () => queryAs({
      role: 'authenticated', userId: SEED.VALENTINA,
      sql: `
        insert into public.portfolio_items (id, profile_id, titulo, visibility)
          values ('${PORTFOLIO_ITEM_MOD}', '${SEED.VALENTINA}', 'App de tareas', 'publico');
        select public.set_portfolio_item_moderacion('${PORTFOLIO_ITEM_MOD}', true, 'expone datos internos');
      `,
    }),
    /No autorizado/,
  );
});

test('ocultar sin motivo no se permite', () => {
  expectError(
    () => queryAs({
      role: 'authenticated', userId: SEED.VALENTINA,
      sql: `
        insert into public.portfolio_items (id, profile_id, titulo, visibility)
          values ('${PORTFOLIO_ITEM_MOD}', '${SEED.VALENTINA}', 'App de tareas', 'publico');
        set request.jwt.claim.sub = '${SEED.MARCOS}';
        select public.set_portfolio_item_moderacion('${PORTFOLIO_ITEM_MOD}', true, '');
      `,
    }),
    /Falta el motivo/,
  );
});

test('un moderador oculta una ficha pública y deja de ser visible para un desconocido, aunque el dueño la vuelva a marcar pública', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.VALENTINA,
    sql: `
      insert into public.portfolio_items (id, profile_id, titulo, visibility)
        values ('${PORTFOLIO_ITEM_MOD}', '${SEED.VALENTINA}', 'App de tareas', 'publico');
      set request.jwt.claim.sub = '${SEED.MARCOS}';
      select public.set_portfolio_item_moderacion('${PORTFOLIO_ITEM_MOD}', true, 'expone datos internos del proyecto');
      -- El dueño intenta revertirlo marcándola pública de nuevo (ya lo estaba,
      -- pero simula el intento real: su propio UPDATE no toca oculto_por_moderacion).
      set request.jwt.claim.sub = '${SEED.VALENTINA}';
      update public.portfolio_items set visibility = 'publico' where id = '${PORTFOLIO_ITEM_MOD}';
      -- "Desconocido": auth.uid() = null (JWT claim vacío) — no cualquier
      -- otro id del seed, que casi siempre resulta ser gestor de Valentina en
      -- algún otro proyecto (M71) y vería la ficha por esa vía, ajena a esta
      -- prueba. Cambiar de rol a mitad de sesión tampoco sirve: no borra el
      -- request.jwt.claim.sub ya seteado (auth.uid() seguiría resolviendo a
      -- Valentina). Ver auth.uid(): nullif(current_setting(...), '').
      set request.jwt.claim.sub = '';
      select id from public.portfolio_items where id = '${PORTFOLIO_ITEM_MOD}';
    `,
  });
  // Solo la fila del RPC ('t'): el SELECT final del desconocido no devuelve
  // nada — RLS la bloquea por completo, ni siquiera una fila vacía marcable.
  assert.deepEqual(rows, ['t']);
});

test('un moderador reactiva una ficha oculta y vuelve a ser visible para un desconocido', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.VALENTINA,
    sql: `
      insert into public.portfolio_items (id, profile_id, titulo, visibility, oculto_por_moderacion, oculto_motivo)
        values ('${PORTFOLIO_ITEM_MOD}', '${SEED.VALENTINA}', 'App de tareas', 'publico', true, 'motivo previo');
      set request.jwt.claim.sub = '${SEED.MARCOS}';
      select public.set_portfolio_item_moderacion('${PORTFOLIO_ITEM_MOD}', false, '');
      set request.jwt.claim.sub = '';
      select id from public.portfolio_items where id = '${PORTFOLIO_ITEM_MOD}';
    `,
  });
  assert.deepEqual(rows, ['t', PORTFOLIO_ITEM_MOD]);
});

test('ocultar una ficha inexistente devuelve false, sin reventar', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.MARCOS,
    sql: `select public.set_portfolio_item_moderacion('00000000-0000-0000-0000-000000000000', true, 'motivo');`,
  });
  assert.deepEqual(rows, ['f']);
});

test('un moderador NO gana visibilidad sobre fichas privadas ajenas (solo puede moderar lo que ya es público)', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.VALENTINA,
    sql: `
      insert into public.portfolio_items (id, profile_id, titulo, visibility)
        values ('${PORTFOLIO_ITEM_MOD}', '${SEED.VALENTINA}', 'Nota privada', 'privado');
      set request.jwt.claim.sub = '${SEED.MARCOS}';
      select id from public.portfolio_items where id = '${PORTFOLIO_ITEM_MOD}';
    `,
  });
  assert.deepEqual(rows, []);
});

// --- portfolio_moderation_queue_page (M115) -----------------------------------
//
// Cola de moderación de portafolio: `security invoker` (sin `security
// definer`), así que la RLS de `portfolio_items`/`profiles` ya existente
// (M105/M1/M23) tiene que seguir aplicando tal cual, sin que esta función
// abra un camino nuevo para ver lo que la RLS ya bloquea.

test('portfolio_moderation_queue_page muestra una ficha oculta a un moderador', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.VALENTINA,
    sql: `
      insert into public.portfolio_items (id, profile_id, titulo, visibility, oculto_por_moderacion, oculto_motivo)
        values ('${PORTFOLIO_ITEM_MOD}', '${SEED.VALENTINA}', 'Ficha oculta de prueba M115', 'publico', true, 'motivo de prueba');
      set request.jwt.claim.sub = '${SEED.MARCOS}';
      select id from public.portfolio_moderation_queue_page('Ficha oculta de prueba M115');
    `,
  });
  assert.deepEqual(rows, [PORTFOLIO_ITEM_MOD]);
});

test('portfolio_moderation_queue_page no muestra una ficha oculta a un desconocido', () => {
  const rows = queryAs({
    role: 'authenticated', userId: SEED.VALENTINA,
    sql: `
      insert into public.portfolio_items (id, profile_id, titulo, visibility, oculto_por_moderacion, oculto_motivo)
        values ('${PORTFOLIO_ITEM_MOD}', '${SEED.VALENTINA}', 'Ficha oculta de prueba M115', 'publico', true, 'motivo de prueba');
      -- "Desconocido": auth.uid() = null (JWT claim vacío) — no cualquier
      -- otro id del seed, que casi siempre resulta ser gestor de Valentina en
      -- algún otro proyecto (M71) y vería la ficha por esa vía, ajena a esta
      -- prueba (mismo cuidado que el test de M105 más arriba).
      set request.jwt.claim.sub = '';
      select id from public.portfolio_moderation_queue_page('Ficha oculta de prueba M115');
    `,
  });
  assert.deepEqual(rows, []);
});
