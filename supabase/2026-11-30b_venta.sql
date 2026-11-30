-- Co-madrear · venta de equipos (30/11/2026, segunda parte)
-- Pegar entero en Supabase > SQL Editor > New query y tocar Run.
-- Se puede volver a correr sin romper nada.

-- Nueva modalidad. Va sola, antes del resto: Postgres no deja usar un valor
-- nuevo en la misma transacción en que se crea, y este script no lo necesita.
alter type public.modalidad add value if not exists 'venta';

begin;

-- =====================================================================
-- 1. Precio de venta: nunca más que un equipo nuevo similar
-- =====================================================================
alter table public.equipos add column if not exists precio_venta numeric;
alter table public.equipos drop constraint if exists equipos_precio_venta_check;
alter table public.equipos add constraint equipos_precio_venta_check
  check (precio_venta is null or (precio_venta > 0 and precio_venta <= valor_nuevo));

-- Butacas (igual que antes) y, si se vende, precio obligatorio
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
  if 'venta' = any(new.modalidades::text[]) and new.precio_venta is null then
    raise exception 'Para vender, completá el precio de venta';
  end if;
  if not ('venta' = any(new.modalidades::text[])) then
    new.precio_venta := null;
  end if;
  return new;
end $$;
drop trigger if exists equipos_validar on public.equipos;
create trigger equipos_validar
  before insert or update of categoria, fecha_fabricacion, fecha_vencimiento, sin_choques, modalidades, precio_venta
  on public.equipos
  for each row execute function public.validar_equipo();

-- =====================================================================
-- 2. Reservas de compra: el precio lo pone la base, sin depósito
-- =====================================================================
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

  if new.modalidad::text = 'alquiler' then
    if new.precio_total > e.valor_nuevo then
      raise exception 'El alquiler no puede superar el valor del equipo nuevo';
    end if;
    new.deposito := round(e.valor_nuevo * e.deposito_pct / 100.0, 2);
  elsif new.modalidad::text = 'venta' then
    new.precio_total := e.precio_venta;
    new.deposito := 0;
    new.fecha_fin := null;
  else
    new.precio_total := 0;
    new.deposito := case when new.modalidad::text = 'prestamo'
                         then round(e.valor_nuevo * e.deposito_pct / 100.0, 2) else 0 end;
  end if;
  return new;
end $$;

-- Un regalo o una venta terminada deja de publicarse sola
create or replace function public.cerrar_equipo_entregado()
 returns trigger language plpgsql security definer set search_path to 'public'
as $$
begin
  if new.estado = 'finalizada' and old.estado is distinct from 'finalizada'
     and new.modalidad::text in ('regalo','venta') then
    update public.equipos set disponible = false where id = new.equipo_id;
  end if;
  return new;
end $$;
drop trigger if exists reservas_cerrar_equipo on public.reservas;
create trigger reservas_cerrar_equipo after update of estado on public.reservas
  for each row execute function public.cerrar_equipo_entregado();

-- =====================================================================
-- 3. Explorar: devolver también el precio de venta
-- =====================================================================
drop function if exists public.equipos_cercanos(double precision, double precision, double precision, text);
create function public.equipos_cercanos(p_lat double precision, p_lng double precision,
                                        p_radio_km double precision default 5, p_categoria text default null)
 returns table(id uuid, titulo text, categoria text, estado estado_equipo, valor_nuevo numeric,
               modalidades modalidad[], precio_dia numeric, precio_semana numeric, precio_mes numeric,
               fotos text[], proveedora_id uuid, nombre_visible text, barrio text, distancia_km double precision,
               marca text, modelo text, edad_desde_meses int, edad_hasta_meses int,
               caracteristicas text[], embajadora boolean, precio_venta numeric)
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
           e.marca, e.modelo, e.edad_desde_meses, e.edad_hasta_meses, e.caracteristicas, p.embajadora,
           e.precio_venta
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

commit;

select '¡Listo! Ya se puede vender.' as resultado;
