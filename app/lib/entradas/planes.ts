/**
 * Planes de entradas — fuente única de /entradas y de su API.
 *
 * El cupo vive acá y no en la base: la base solo registra ventas, y la
 * función que las cuenta recibe el cupo como parámetro. Cambiar un cupo es
 * cambiar este archivo y deployar.
 *
 * Un plan con `precio: null` se muestra como "Precio a confirmar" y la API se
 * niega a cobrarlo. Los precios no se inventan: van cuando los confirma
 * Hivrido.
 */

export type PlanId = "oro" | "diamante" | "ultra-vip";

export type Plan = {
  id: PlanId;
  nombre: string;
  /** Qué acceso da, en una línea. */
  acceso: string;
  cupo: number;
  /** Pesos argentinos por entrada. null = todavía sin confirmar. */
  precio: number | null;
};

export const PLANES: readonly Plan[] = [
  { id: "oro", nombre: "Oro", acceso: "General", cupo: 100, precio: 20_000 },
  { id: "diamante", nombre: "Diamante", acceso: "VIP", cupo: 100, precio: 60_000 },
  { id: "ultra-vip", nombre: "Ultra VIP", acceso: "Con los artistas", cupo: 50, precio: 90_000 },
];

/** Tope de entradas por compra, para que nadie se lleve un plan entero. */
export const MAX_POR_COMPRA = 4;

/* TODO-CONTENIDO: nombre, fecha y lugar del evento. Mientras falten, la
   página no los muestra. */
export const EVENTO: { nombre: string | null; fecha: string | null; lugar: string | null } = {
  nombre: null,
  fecha: null,
  lugar: null,
};

export function getPlan(id: unknown): Plan | null {
  return PLANES.find((p) => p.id === id) ?? null;
}

/** La venta abre cuando todos los planes tienen precio. */
export const VENTA_LISTA = PLANES.every((p) => p.precio !== null);

export type Stock = Record<PlanId, { cupo: number; disponibles: number }>;
