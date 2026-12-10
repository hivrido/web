-- Ventas de entradas — /entradas
--
-- Se corre una sola vez, a mano, en el SQL Editor de Supabase (el mismo
-- proyecto que /cesion).
--
-- La tabla registra cada pago aprobado de Mercado Pago. Lo vendido de un plan
-- es la suma de sus filas 'aprobada'; el cupo no vive acá sino en
-- app/lib/entradas/planes.ts y llega como parámetro.

create table if not exists public.entradas_ventas (
  -- El id del pago en Mercado Pago. Es la clave: el webhook puede llegar
  -- varias veces por el mismo pago y tiene que contar una sola.
  payment_id      text        primary key,
  plan            text        not null,
  cantidad        smallint    not null check (cantidad > 0),
  monto           numeric(12, 2) not null,
  -- aprobada:  cuenta para el cupo.
  -- excedente: se pagó cuando el plan ya estaba lleno (dos pagos en
  --            paralelo por la última entrada); se devuelve solo.
  -- devuelta:  reembolso o contracargo; libera el cupo.
  estado          text        not null check (estado in ('aprobada', 'excedente', 'devuelta')),
  email           text,
  nombre          text,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);

create index if not exists idx_entradas_plan_estado on public.entradas_ventas (plan, estado);

-- Lo vendido por plan, para el contador de la página.
create or replace view public.entradas_vendidas as
  select plan, sum(cantidad)::int as vendidas
  from public.entradas_ventas
  where estado = 'aprobada'
  group by plan;

-- Registra un pago aprobado sin pasarse del cupo.
--
-- El candado por plan serializa los pagos que llegan juntos: sin él, dos
-- webhooks simultáneos por la última entrada leerían "queda 1" y entrarían
-- los dos. Con él, el segundo espera, ve el plan lleno y queda 'excedente'.
-- Si el pago ya estaba registrado devuelve su estado sin tocar nada.
create or replace function public.entradas_registrar_venta(
  p_payment_id text,
  p_plan       text,
  p_cantidad   int,
  p_cupo       int,
  p_monto      numeric,
  p_email      text,
  p_nombre     text
) returns text
language plpgsql
as $$
declare
  v_estado   text;
  v_vendidas int;
begin
  perform pg_advisory_xact_lock(hashtext('entradas:' || p_plan));

  select estado into v_estado from public.entradas_ventas where payment_id = p_payment_id;
  if found then
    return v_estado;
  end if;

  select coalesce(sum(cantidad), 0) into v_vendidas
  from public.entradas_ventas
  where plan = p_plan and estado = 'aprobada';

  v_estado := case when v_vendidas + p_cantidad <= p_cupo then 'aprobada' else 'excedente' end;

  insert into public.entradas_ventas (payment_id, plan, cantidad, monto, estado, email, nombre)
  values (p_payment_id, p_plan, p_cantidad, p_monto, v_estado, p_email, p_nombre);

  return v_estado;
end;
$$;

-- Un pago devuelto o con contracargo libera su lugar.
create or replace function public.entradas_anular_venta(p_payment_id text)
returns void
language sql
as $$
  update public.entradas_ventas
  set estado = 'devuelta', actualizado_en = now()
  where payment_id = p_payment_id and estado <> 'devuelta';
$$;

-- RLS prendido y sin políticas: solo el servidor, con la clave secreta.
alter table public.entradas_ventas enable row level security;

revoke all on public.entradas_ventas, public.entradas_vendidas from anon, authenticated;
revoke execute on function public.entradas_registrar_venta(text, text, int, int, numeric, text, text) from public, anon, authenticated;
revoke execute on function public.entradas_anular_venta(text) from public, anon, authenticated;

grant select, insert, update on public.entradas_ventas to service_role;
grant select on public.entradas_vendidas to service_role;
grant execute on function public.entradas_registrar_venta(text, text, int, int, numeric, text, text) to service_role;
grant execute on function public.entradas_anular_venta(text) to service_role;
