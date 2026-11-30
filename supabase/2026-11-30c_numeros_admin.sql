-- Co-madrear · números de la prueba, visibles solo para administradoras (30/11/2026)
-- Pegar entero en Supabase > SQL Editor > New query y tocar Run.
-- Se puede volver a correr sin romper nada.

begin;

-- Marca de administradora. Las usuarias no pueden ponérsela solas:
-- en profiles solo pueden editar nombre_visible, barrio y avatar_url.
alter table public.profiles add column if not exists admin boolean not null default false;

-- Números de la prueba. A quien no es administradora no le devuelve nada.
create or replace function public.numeros_prueba()
 returns table(registradas bigint, con_perfil_completo bigint, mamas_que_publicaron bigint,
               equipos_publicados bigint, pedidos_de_equipos bigint, concretados bigint,
               busquedas_publicadas bigint, agradecimientos bigint, reportes_nuevos bigint)
 language sql stable security definer set search_path to 'public'
as $$
  select (select count(*) from auth.users),
         (select count(*) from public.profiles where barrio is not null),
         (select count(distinct proveedora_id) from public.equipos),
         (select count(*) from public.equipos),
         (select count(*) from public.reservas),
         (select count(*) from public.reservas where estado in ('en_curso','finalizada')),
         (select count(*) from public.pedidos),
         (select count(*) from public.agradecimientos),
         (select count(*) from public.reportes where estado = 'nuevo')
   where exists (select 1 from public.profiles where id = auth.uid() and admin);
$$;
revoke execute on function public.numeros_prueba() from public, anon;
grant execute on function public.numeros_prueba() to authenticated;

commit;

-- Para nombrar administradora a una mamá, cambiá el mail y corré esta línea:
-- update public.profiles set admin = true where id = (select id from auth.users where email = 'MAIL@DE.ELLA');

select '¡Listo! Ahora marcá tu perfil como administradora.' as resultado;
