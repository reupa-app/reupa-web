-- Co-madrear · cambios del 30/11/2026
-- Pegar entero en Supabase > SQL Editor > New query y tocar Run.
-- Se puede volver a correr sin romper nada.

begin;

-- =====================================================================
-- 1. Marca nueva: nombre por defecto de las mamás nuevas
-- =====================================================================
alter table public.profiles alter column nombre_visible set default 'Mamá Co-madrear';
update public.profiles set nombre_visible = 'Mamá Co-madrear' where nombre_visible = 'Mamá Re-UPA';

create or replace function public.handle_new_user()
 returns trigger language plpgsql security definer set search_path to 'public'
as $$
begin
  insert into public.profiles (id, nombre_visible)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'nombre', ''), 'Mamá Co-madrear'));
  insert into public.datos_privados (id) values (new.id);
  return new;
end $$;

-- =====================================================================
-- 2. Embajadoras de barrio (se asignan a mano desde el Table Editor)
-- =====================================================================
alter table public.profiles add column if not exists embajadora boolean not null default false;

-- =====================================================================
-- 3. Bloqueos y reportes
-- =====================================================================
create table if not exists public.bloqueos (
  bloqueadora_id uuid not null references public.profiles(id) on delete cascade,
  bloqueada_id   uuid not null references public.profiles(id) on delete cascade,
  created_at     timestamptz not null default now(),
  primary key (bloqueadora_id, bloqueada_id),
  check (bloqueadora_id <> bloqueada_id)
);
alter table public.bloqueos enable row level security;
drop policy if exists "mis bloqueos" on public.bloqueos;
create policy "mis bloqueos" on public.bloqueos for all to authenticated
  using (bloqueadora_id = auth.uid()) with check (bloqueadora_id = auth.uid());
revoke all on public.bloqueos from anon;
grant select, insert, delete on public.bloqueos to authenticated;

-- ¿Alguna de las dos bloqueó a la otra? (sin revelar quién)
create or replace function public.hay_bloqueo(a uuid, b uuid)
 returns boolean language sql stable security definer set search_path to 'public'
as $$
  select exists (select 1 from public.bloqueos
                  where (bloqueadora_id = a and bloqueada_id = b)
                     or (bloqueadora_id = b and bloqueada_id = a));
$$;
revoke execute on function public.hay_bloqueo(uuid, uuid) from public, anon;
grant execute on function public.hay_bloqueo(uuid, uuid) to authenticated;

create table if not exists public.reportes (
  id              uuid primary key default gen_random_uuid(),
  autora_id       uuid not null references public.profiles(id) on delete cascade,
  equipo_id       uuid references public.equipos(id) on delete set null,
  usuaria_id      uuid references public.profiles(id) on delete set null,
  conversacion_id uuid references public.conversaciones(id) on delete set null,
  motivo  text not null check (motivo in ('inseguro','engano','datos_por_fuera','cobro_prestamo','trato','otro')),
  detalle text check (char_length(detalle) <= 500),
  estado  text not null default 'nuevo' check (estado in ('nuevo','revisado','cerrado')),
  created_at timestamptz not null default now(),
  check (equipo_id is not null or usuaria_id is not null)
);
alter table public.reportes enable row level security;
drop policy if exists "enviar reporte" on public.reportes;
create policy "enviar reporte" on public.reportes for insert to authenticated
  with check (autora_id = auth.uid() and estado = 'nuevo');
drop policy if exists "ver mis reportes" on public.reportes;
create policy "ver mis reportes" on public.reportes for select to authenticated
  using (autora_id = auth.uid());
revoke all on public.reportes from anon;
grant select, insert on public.reportes to authenticated;

-- Con un bloqueo no se puede abrir un chat, mandar mensajes ni reservar
create or replace function public.preparar_conversacion()
 returns trigger language plpgsql security definer set search_path to 'public'
as $$
begin
  select proveedora_id into new.proveedora_id from public.equipos where id = new.equipo_id;
  if new.proveedora_id = new.interesada_id then
    raise exception 'No podés iniciar una conversación sobre tu propio equipo';
  end if;
  if public.hay_bloqueo(new.proveedora_id, new.interesada_id) then
    raise exception 'No podés escribirle a esta usuaria';
  end if;
  return new;
end $$;

create or replace function public.verificar_bloqueo_mensaje()
 returns trigger language plpgsql security definer set search_path to 'public'
as $$
declare c public.conversaciones;
begin
  select * into c from public.conversaciones where id = new.conversacion_id;
  if public.hay_bloqueo(c.interesada_id, c.proveedora_id) then
    raise exception 'No podés enviar mensajes en esta conversación';
  end if;
  return new;
end $$;
drop trigger if exists mensajes_bloqueo on public.mensajes;
create trigger mensajes_bloqueo before insert on public.mensajes
  for each row execute function public.verificar_bloqueo_mensaje();

create or replace function public.preparar_reserva()
 returns trigger language plpgsql security definer set search_path to 'public'
as $$
declare e public.equipos;
begin
  select * into e from public.equipos where id = new.equipo_id;
  if not found then raise exception 'Equipo inexistente'; end if;
  if not e.disponible then raise exception 'Este equipo no está disponible'; end if;
  if e.proveedora_id = new.solicitante_id then
    raise exception 'No podés reservar tu propio equipo';
  end if;
  if public.hay_bloqueo(e.proveedora_id, new.solicitante_id) then
    raise exception 'No podés reservar este equipo';
  end if;
  if not (new.modalidad = any(e.modalidades)) then
    raise exception 'Este equipo no se ofrece como %', new.modalidad;
  end if;

  new.proveedora_id := e.proveedora_id;
  new.estado := 'pendiente';

  if new.modalidad = 'alquiler' then
    if new.precio_total > e.valor_nuevo then
      raise exception 'El alquiler no puede superar el valor del equipo nuevo';
    end if;
    new.deposito := round(e.valor_nuevo * e.deposito_pct / 100.0, 2);
  else
    new.precio_total := 0;
    new.deposito := case when new.modalidad = 'prestamo'
                         then round(e.valor_nuevo * e.deposito_pct / 100.0, 2) else 0 end;
  end if;
  return new;
end $$;

-- =====================================================================
-- 4. Reservas: los estados solo avanzan en el orden correcto
-- =====================================================================
create or replace function public.proteger_reserva()
 returns trigger language plpgsql
as $$
begin
  if (new.equipo_id, new.solicitante_id, new.proveedora_id, new.modalidad,
      new.fecha_inicio, new.fecha_fin, new.precio_total, new.deposito)
     is distinct from
     (old.equipo_id, old.solicitante_id, old.proveedora_id, old.modalidad,
      old.fecha_inicio, old.fecha_fin, old.precio_total, old.deposito) then
    raise exception 'Solo se puede cambiar el estado de la reserva';
  end if;
  if new.estado is distinct from old.estado and not (
       (old.estado = 'pendiente' and new.estado in ('aceptada','rechazada','cancelada'))
    or (old.estado = 'aceptada'  and new.estado in ('en_curso','finalizada','cancelada'))
    or (old.estado = 'en_curso'  and new.estado = 'finalizada')
  ) then
    raise exception 'Esta reserva no puede pasar de % a %', old.estado, new.estado;
  end if;
  -- aceptar, rechazar, entregar y finalizar lo decide la proveedora; cancelar, cualquiera de las dos
  if new.estado in ('aceptada','rechazada','en_curso','finalizada')
     and new.estado is distinct from old.estado
     and auth.uid() is distinct from old.proveedora_id then
    raise exception 'Solo la proveedora puede cambiar a %', new.estado;
  end if;
  return new;
end $$;

-- =====================================================================
-- 5. Chat y pedidos: ocultar datos de contacto sin tapar precios
--    (teléfonos y CBU de 8 dígitos o más, mails, links y @usuarias)
-- =====================================================================
create or replace function public.ocultar_contacto(t text)
 returns text language sql immutable
as $$
  select regexp_replace(
         regexp_replace(
         regexp_replace(
         regexp_replace(t,
           '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', '[dato oculto]', 'g'),
           '(^|[^A-Za-z0-9._%+-])@[A-Za-z0-9._]{3,30}', '\1[dato oculto]', 'g'),
           '(https?://|www\.|wa\.me/|(instagram|facebook|tiktok)\.com/)\S+', '[link oculto]', 'gi'),
           '\+?\d([\s().-]{0,2}\d){7,}', '[dato oculto]', 'g');
$$;

create or replace function public.filtrar_datos_personales()
 returns trigger language plpgsql
as $$
begin
  new.texto := public.ocultar_contacto(new.texto);
  return new;
end $$;

create or replace function public.filtrar_detalle_pedido()
 returns trigger language plpgsql
as $$
begin
  if new.detalle is not null then
    new.detalle := nullif(trim(public.ocultar_contacto(new.detalle)), '');
  end if;
  return new;
end $$;

-- =====================================================================
-- 6. Equipos: marca, modelo, edad, características y datos de butacas
-- =====================================================================
alter table public.equipos
  add column if not exists marca  text,
  add column if not exists modelo text,
  add column if not exists edad_desde_meses int,
  add column if not exists edad_hasta_meses int,
  add column if not exists caracteristicas text[] not null default '{}',
  add column if not exists fecha_fabricacion date,
  add column if not exists fecha_vencimiento date,
  add column if not exists sin_choques boolean;

alter table public.equipos drop constraint if exists equipos_marca_modelo_check;
alter table public.equipos add constraint equipos_marca_modelo_check
  check (char_length(marca) <= 60 and char_length(modelo) <= 60);
alter table public.equipos drop constraint if exists equipos_edad_check;
alter table public.equipos add constraint equipos_edad_check
  check (edad_desde_meses between 0 and 144 and edad_hasta_meses between 0 and 144
         and (edad_desde_meses is null or edad_hasta_meses is null or edad_hasta_meses >= edad_desde_meses));
alter table public.equipos drop constraint if exists equipos_caracteristicas_check;
alter table public.equipos add constraint equipos_caracteristicas_check
  check (cardinality(caracteristicas) <= 40);

-- Butacas y huevitos: fecha de fabricación y declaración de no choques obligatorias, nunca vencidas
create or replace function public.validar_equipo()
 returns trigger language plpgsql
as $$
begin
  if new.categoria in ('butaca','huevito') then
    if new.fecha_fabricacion is null then
      raise exception 'Para butacas y huevitos completá la fecha de fabricación (está en la etiqueta)';
    end if;
    if new.fecha_fabricacion > current_date then
      raise exception 'La fecha de fabricación no puede ser futura';
    end if;
    if new.sin_choques is not true then
      raise exception 'Solo se pueden publicar butacas y huevitos que nunca tuvieron un choque';
    end if;
    if new.fecha_vencimiento is not null and new.fecha_vencimiento < date_trunc('month', current_date) then
      raise exception 'Esta butaca está vencida: por seguridad no se puede publicar';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists equipos_validar on public.equipos;
create trigger equipos_validar
  before insert or update of categoria, fecha_fabricacion, fecha_vencimiento, sin_choques on public.equipos
  for each row execute function public.validar_equipo();

drop function if exists public.equipos_cercanos(double precision, double precision, double precision, text);
create function public.equipos_cercanos(p_lat double precision, p_lng double precision,
                                        p_radio_km double precision default 5, p_categoria text default null)
 returns table(id uuid, titulo text, categoria text, estado estado_equipo, valor_nuevo numeric,
               modalidades modalidad[], precio_dia numeric, precio_semana numeric, precio_mes numeric,
               fotos text[], proveedora_id uuid, nombre_visible text, barrio text, distancia_km double precision,
               marca text, modelo text, edad_desde_meses int, edad_hasta_meses int,
               caracteristicas text[], embajadora boolean)
 language sql stable set search_path to 'public'
as $$
  select * from (
    select e.id, e.titulo, e.categoria, e.estado, e.valor_nuevo, e.modalidades,
           e.precio_dia, e.precio_semana, e.precio_mes, e.fotos,
           e.proveedora_id, p.nombre_visible, p.barrio,
           round((6371 * acos(least(1, greatest(-1,
             cos(radians(p_lat)) * cos(radians(p.lat_aprox))
             * cos(radians(p.lng_aprox) - radians(p_lng))
             + sin(radians(p_lat)) * sin(radians(p.lat_aprox))))))::numeric, 1)::double precision
             as distancia_km,
           e.marca, e.modelo, e.edad_desde_meses, e.edad_hasta_meses, e.caracteristicas, p.embajadora
      from public.equipos e
      join public.profiles p on p.id = e.proveedora_id
     where e.disponible
       and p.lat_aprox is not null
       and e.proveedora_id is distinct from auth.uid()
       and not public.hay_bloqueo(e.proveedora_id, auth.uid())
       and (p_categoria is null or e.categoria = p_categoria)
  ) t
  where t.distancia_km <= p_radio_km
  order by t.distancia_km;
$$;
revoke execute on function public.equipos_cercanos(double precision, double precision, double precision, text) from public, anon;
grant execute on function public.equipos_cercanos(double precision, double precision, double precision, text) to authenticated;

-- =====================================================================
-- 7. Pedidos: varias modalidades (las tres = "cualquiera")
-- =====================================================================
alter table public.pedidos add column if not exists modalidades modalidad[] not null default '{}';
update public.pedidos
   set modalidades = case when modalidad is null then '{prestamo,alquiler,regalo}'::modalidad[]
                          else array[modalidad] end
 where cardinality(modalidades) = 0;

create or replace function public.completar_modalidades_pedido()
 returns trigger language plpgsql
as $$
begin
  if new.modalidades is null or cardinality(new.modalidades) = 0 then
    new.modalidades := case when new.modalidad is null then '{prestamo,alquiler,regalo}'::modalidad[]
                            else array[new.modalidad] end;
  end if;
  return new;
end $$;
drop trigger if exists pedidos_modalidades on public.pedidos;
create trigger pedidos_modalidades before insert or update on public.pedidos
  for each row execute function public.completar_modalidades_pedido();

drop function if exists public.pedidos_cercanos(double precision, double precision, double precision, text);
create function public.pedidos_cercanos(p_lat double precision, p_lng double precision,
                                        p_radio_km double precision default 3, p_categoria text default null)
 returns table(id uuid, categoria text, detalle text, modalidad modalidad, created_at timestamptz,
               autora_id uuid, nombre_visible text, barrio text, distancia_km double precision,
               modalidades modalidad[])
 language sql stable set search_path to 'public'
as $$
  select * from (
    select pe.id, pe.categoria, pe.detalle, pe.modalidad, pe.created_at,
           pe.autora_id, p.nombre_visible, p.barrio,
           round((6371 * acos(least(1, greatest(-1,
             cos(radians(p_lat)) * cos(radians(p.lat_aprox))
             * cos(radians(p.lng_aprox) - radians(p_lng))
             + sin(radians(p_lat)) * sin(radians(p.lat_aprox))))))::numeric, 1)::double precision
             as distancia_km,
           pe.modalidades
      from public.pedidos pe
      join public.profiles p on p.id = pe.autora_id
     where pe.estado = 'abierto'
       and pe.expira_at > now()
       and p.lat_aprox is not null
       and not public.hay_bloqueo(pe.autora_id, auth.uid())
       and (p_categoria is null or pe.categoria = p_categoria)
  ) t
  where t.distancia_km <= p_radio_km
  order by t.created_at desc;
$$;
revoke execute on function public.pedidos_cercanos(double precision, double precision, double precision, text) from public, anon;
grant execute on function public.pedidos_cercanos(double precision, double precision, double precision, text) to authenticated;

-- =====================================================================
-- 8. Comunidad: muro de agradecimientos
-- =====================================================================
create table if not exists public.agradecimientos (
  id              uuid primary key default gen_random_uuid(),
  reserva_id      uuid not null references public.reservas(id) on delete cascade,
  equipo_id       uuid references public.equipos(id) on delete set null,
  autora_id       uuid not null references public.profiles(id) on delete cascade,
  destinataria_id uuid not null references public.profiles(id) on delete cascade,
  texto           text not null check (char_length(texto) between 1 and 300),
  created_at      timestamptz not null default now(),
  unique (reserva_id, autora_id)
);
alter table public.agradecimientos enable row level security;
drop policy if exists "muro visible" on public.agradecimientos;
create policy "muro visible" on public.agradecimientos for select to authenticated using (true);
drop policy if exists "dejar gracias" on public.agradecimientos;
create policy "dejar gracias" on public.agradecimientos for insert to authenticated
  with check (autora_id = auth.uid());
drop policy if exists "borrar mi gracias" on public.agradecimientos;
create policy "borrar mi gracias" on public.agradecimientos for delete to authenticated
  using (autora_id = auth.uid());
revoke all on public.agradecimientos from anon;
grant select, insert, delete on public.agradecimientos to authenticated;

-- Solo agradece quien recibió el equipo, y va para quien lo dio
create or replace function public.preparar_agradecimiento()
 returns trigger language plpgsql security definer set search_path to 'public'
as $$
declare r public.reservas;
begin
  select * into r from public.reservas where id = new.reserva_id;
  if not found or r.solicitante_id <> new.autora_id then
    raise exception 'Solo puede agradecer quien recibió el equipo';
  end if;
  if r.estado not in ('aceptada','en_curso','finalizada') then
    raise exception 'Podés agradecer cuando la reserva esté confirmada';
  end if;
  new.destinataria_id := r.proveedora_id;
  new.equipo_id := r.equipo_id;
  new.texto := public.ocultar_contacto(trim(new.texto));
  return new;
end $$;
drop trigger if exists agradecimientos_preparar on public.agradecimientos;
create trigger agradecimientos_preparar before insert on public.agradecimientos
  for each row execute function public.preparar_agradecimiento();

-- =====================================================================
-- 9. Comunidad: contador de impacto (estimado) por barrio o total
-- =====================================================================
create or replace function public.impacto(p_barrio text default null)
 returns table(equipos_reutilizados bigint, ahorro numeric, regalos_y_prestamos bigint, agradecimientos bigint)
 language sql stable security definer set search_path to 'public'
as $$
  select count(*),
         coalesce(sum(greatest(e.valor_nuevo - r.precio_total, 0)), 0),
         count(*) filter (where r.modalidad in ('prestamo','regalo')),
         (select count(*) from public.agradecimientos a
            join public.profiles pa on pa.id = a.destinataria_id
           where p_barrio is null or pa.barrio = p_barrio)
    from public.reservas r
    join public.equipos e on e.id = r.equipo_id
    join public.profiles p on p.id = r.proveedora_id
   where r.estado in ('en_curso','finalizada')
     and (p_barrio is null or p.barrio = p_barrio);
$$;
revoke execute on function public.impacto(text) from public, anon;
grant execute on function public.impacto(text) to authenticated;

commit;

select '¡Listo! Los cambios se aplicaron bien.' as resultado;
