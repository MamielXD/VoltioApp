import type { RegistroMes } from './tipos';

const ALPHA = 0.3;

export function predecirProximoMes(historial: RegistroMes[]): number | null {
  if (historial.length === 0) return null;
  if (historial.length === 1) return historial[0].kwhReal;

  const ordenado = [...historial].sort((a, b) => a.año * 12 + a.mes - (b.año * 12 + b.mes));
  let prediccion = ordenado[0].kwhReal;

  for (let i = 1; i < ordenado.length; i += 1) {
    prediccion = ALPHA * ordenado[i].kwhReal + (1 - ALPHA) * prediccion;
  }

  return Math.round(prediccion * 10) / 10;
}
