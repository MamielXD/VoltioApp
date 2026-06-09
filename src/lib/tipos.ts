export type CategoriaDispositivo =
  | 'cocina'
  | 'climatizacion'
  | 'iluminacion'
  | 'computo'
  | 'entretenimiento'
  | 'agua'
  | 'otro';

export interface Dispositivo {
  id: string;
  nombre: string;
  categoria: CategoriaDispositivo;
  wattsActivo: number;
  wattsStandby?: number;
  horasDia: number;
  diasMes: number;
  activo: boolean;
}

export interface RegistroMes {
  año: number;
  mes: number;
  kwhReal: number;
  kwhEstimado: number;
  costoReal?: number;
}

export interface ConfigTarifa {
  tarifaSubsidiada: number;
  tarifaPlena: number;
  cargoFijo: number;
  consumoSubsidio: number;
}

export interface ComponentePC {
  nombre: string;
  watts: number;
  cantidad: number;
  horasDia: number;
}
