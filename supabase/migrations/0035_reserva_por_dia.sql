-- 0035 — Reserva por día, por orden de llegada: con el interruptor «Atención por orden de llegada» encendido
-- (Disponibilidad), el cliente elige el DÍA (y si quiere, el barbero) pero no la hora. Se le espera todo el día y se le
-- atiende en el orden en que llega.
--
-- Esas citas se guardan con la hora de apertura del día (para ordenarlas y que caigan en el día correcto) y
-- `orden_llegada = true`. No ocupan ninguna hora de la silla: el constraint que impide cruces las deja fuera, y el bot
-- tampoco las cuenta al calcular horarios libres.
--
-- Se ejecuta de una sola vez en el SQL editor. Idempotente.

alter table citas add column if not exists orden_llegada boolean not null default false;

alter table citas drop constraint if exists citas_periodo_excl;
alter table citas add constraint citas_periodo_excl
  exclude using gist (barbero with =, periodo with &&)
  where (estado <> 'cancelada' and estado <> 'expirada' and barbero is not null and not orden_llegada);
