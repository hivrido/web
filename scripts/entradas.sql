-- Ventas de entradas — /entradas
--
-- Se corre una sola vez, a mano, en el SQL Editor de Supabase (el mismo
-- proyecto que /cesion).
--
-- Cada fila es un pago aprobado de Mercado Pago y su QR: una compra de 3
-- entradas es una fila con cantidad 3 y un solo QR que deja pasar a 3
-- personas. Lo vendido de un plan es la suma de sus filas 'aprobada'; el cupo
-- no vive acá sino en app/lib/entradas/planes.ts y llega como parámetro.

create table if not exists public.entradas_ventas (
  -- El id del pago en Mercado Pago. Es la clave: el webhook puede llegar
  -- varias veces por el mismo pago y tiene que contar una sola.
  payment_id      text        primary key,
  -- Lo que lleva el QR. Aleatorio e imposible de adivinar: el número de pago
  -- es casi correlativo y no sirve como comprobante.
  token           text        not null unique,
  plan            text        not null,
  cantidad        smallint    not null check (cantidad > 0),
  monto           numeric(12, 2) not null,
  -- aprobada:  cuenta para el cupo y el QR vale.
  -- excedente: se pagó cuando el plan ya estaba lleno (dos pagos en
  --            paralelo por la última entrada); se devuelve solo.
  -- devuelta:  reembolso o contracargo; libera el cupo y el QR deja de valer.
  estado          text        not null check (estado in ('aprobada', 'excedente', 'devuelta')),
  email           text,
  nombre          text,
  -- Cuántas personas ya pasaron con este QR, y cuándo la última.
  ingresos        smallint    not null default 0 check (ingresos >= 0 and ingresos <= cantidad),
  ultimo_ingreso  timestamptz,
  mail_enviado_en timestamptz,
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
-- Si el pago ya estaba registrado devuelve lo que hay sin tocar nada.
create or replace function public.entradas_registrar_venta(
  p_payment_id text,
  p_token      text,
  p_plan       text,
  p_cantidad   int,
  p_cupo       int,
  p_monto      numeric,
  p_email      text,
  p_nombre     text
) returns setof public.entradas_ventas
language plpgsql
as $$
declare
  v_vendidas int;
begin
  perform pg_advisory_xact_lock(hashtext('entradas:' || p_plan));

  if exists (select 1 from public.entradas_ventas where payment_id = p_payment_id) then
    return query select * from public.entradas_ventas where payment_id = p_payment_id;
    return;
  end if;

  select coalesce(sum(cantidad), 0) into v_vendidas
  from public.entradas_ventas
  where plan = p_plan and estado = 'aprobada';

  return query
  insert into public.entradas_ventas (payment_id, token, plan, cantidad, monto, estado, email, nombre)
  values (
    p_payment_id, p_token, p_plan, p_cantidad, p_monto,
    case when v_vendidas + p_cantidad <= p_cupo then 'aprobada' else 'excedente' end,
    p_email, p_nombre
  )
  returning *;
end;
$$;

-- Un pago devuelto o con contracargo libera su lugar y anula el QR.
create or replace function public.entradas_anular_venta(p_payment_id text)
returns void
language sql
as $$
  update public.entradas_ventas
  set estado = 'devuelta', actualizado_en = now()
  where payment_id = p_payment_id and estado <> 'devuelta';
$$;

-- Hace pasar a `p_personas` con un QR. Atómico: dos celulares escaneando el
-- mismo QR a la vez no pueden pasar a más gente de la que pagó. Si no
-- alcanza, no devuelve nada y no cambia nada.
create or replace function public.entradas_registrar_ingreso(p_token text, p_personas int)
returns setof public.entradas_ventas
language sql
as $$
  update public.entradas_ventas
  set ingresos = ingresos + p_personas, ultimo_ingreso = now(), actualizado_en = now()
  where token = p_token
    and estado = 'aprobada'
    and p_personas > 0
    and ingresos + p_personas <= cantidad
  returning *;
$$;

-- RLS prendido y sin políticas: solo el servidor, con la clave secreta.
alter table public.entradas_ventas enable row level security;

revoke all on public.entradas_ventas, public.entradas_vendidas from anon, authenticated;
revoke execute on function public.entradas_registrar_venta(text, text, text, int, int, numeric, text, text) from public, anon, authenticated;
revoke execute on function public.entradas_anular_venta(text) from public, anon, authenticated;
revoke execute on function public.entradas_registrar_ingreso(text, int) from public, anon, authenticated;

grant select, insert, update on public.entradas_ventas to service_role;
grant select on public.entradas_vendidas to service_role;
grant execute on function public.entradas_registrar_venta(text, text, text, int, int, numeric, text, text) to service_role;
grant execute on function public.entradas_anular_venta(text) to service_role;
grant execute on function public.entradas_registrar_ingreso(text, int) to service_role;
