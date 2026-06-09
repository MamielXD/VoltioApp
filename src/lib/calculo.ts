import type { ConfigTarifa, Dispositivo } from './tipos';

export function kwhMes(dispositivo: Dispositivo): number {
  return Math.round((dispositivo.wattsActivo * dispositivo.horasDia * dispositivo.diasMes) / 1000 * 10) / 10;
}

export function costoMes(kwhTotal: number, config: ConfigTarifa): number {
  const { tarifaSubsidiada, tarifaPlena, cargoFijo, consumoSubsidio } = config;

  if (kwhTotal <= consumoSubsidio) {
    return Math.round((cargoFijo + kwhTotal * tarifaSubsidiada) * 100) / 100;
  }

  const costoSubsidio = consumoSubsidio * tarifaSubsidiada;
  const costoExceso = (kwhTotal - consumoSubsidio) * tarifaPlena;
  return Math.round((cargoFijo + costoSubsidio + costoExceso) * 100) / 100;
}

export function kwhProyectadoMes(kwhHoy: number, diaActual: number): number {
  if (diaActual <= 0) return Math.round(kwhHoy * 10) / 10;
  return Math.round((kwhHoy / diaActual) * 30 * 10) / 10;
}

export function formatPesos(value: number): string {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);
}
