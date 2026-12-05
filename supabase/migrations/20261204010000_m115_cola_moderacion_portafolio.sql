-- ============================================================================
-- M115 · Cola de moderación de portafolio (`/moderacion/portafolio`)
--
-- Pendiente anotado desde M105 (2026-09-29): el control de ocultar/reactivar
-- una ficha de portafolio vivía solo en el perfil público (`/u/[id]`) — un
-- moderador la encontraba por azar o porque alguien le avisó, sin una
-- pantalla propia para buscarlas o ver de un vistazo qué hay oculto.
--
-- Mismo caso que M81 (moderation_queue_page): búsqueda de texto + join contra
-- `profiles` sí justifica una función SQL en vez de `.range()`/`.ilike()`
-- directo (ver nota de esa migración). `security invoker` (por defecto, sin
-- `security definer`): sigue aplicando tal cual la RLS ya existente de
-- `portfolio_items` (M105 — moderador/admin ven cualquier ficha pública,
-- oculta o no) y de `profiles` (M1/M23 — un moderador no gana visibilidad
-- sobre un perfil privado solo por esta función; si la ficha es de un perfil
-- privado, el nombre llega vacío y la UI cae a un texto genérico).
-- ============================================================================

create or replace function public.portfolio_moderation_queue_page(
  _q text default null,
  _limit int default 20,
  _offset int default 0
)
returns table (id uuid, total_count bigint)
language sql
stable
as $$
  select i.id, count(*) over () as total_count
  from public.portfolio_items i
  left join public.profiles pr on pr.id = i.profile_id
  where i.visibility = 'publico'
    and (
      _q is null or btrim(_q) = ''
      or i.titulo ilike (
        '%' || replace(replace(replace(_q, '\', '\\'), '%', '\%'), '_', '\_') || '%'
      )
      or pr.nombre ilike (
        '%' || replace(replace(replace(_q, '\', '\\'), '%', '\%'), '_', '\_') || '%'
      )
    )
  order by i.oculto_por_moderacion desc, i.created_at desc
  limit _limit offset _offset;
$$;

comment on function public.portfolio_moderation_queue_page is
  'Página de fichas de portafolio públicas para /moderacion/portafolio: las ocultas por moderación primero, luego por fecha. Busca por título de la ficha o nombre del estudiante.';
