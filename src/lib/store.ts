import type { ConfigTarifa, Dispositivo, RegistroMes } from './tipos';


const KEYS = {
  dispositivos: 'voltio:dispositivos',
  historial: 'voltio:historial',
  config: 'voltio:config',
} as const;

const defaultConfig: ConfigTarifa = {
  tarifaSubsidiada: 388.91,
  tarifaPlena: 740.25,
  cargoFijo: 10314,
  consumoSubsidio: 130,
};

const defaultDispositivos: Dispositivo[] = [
  {
    id: '1',
    nombre: 'Nevera',
    categoria: 'cocina',
    wattsActivo: 120,
    horasDia: 12,
    diasMes: 30,
    activo: true,
  },
  {
    id: '2',
    nombre: 'TV',
    categoria: 'entretenimiento',
    wattsActivo: 80,
    horasDia: 5,
    diasMes: 30,
    activo: true,
  },
  {
    id: '3',
    nombre: 'Ducha',
    categoria: 'agua',
    wattsActivo: 3500,
    horasDia: 0.5,
    diasMes: 30,
    activo: true,
  },
  {
    id: '4',
    nombre: 'Bombillos (x4)',
    categoria: 'iluminacion',
    wattsActivo: 40,
    horasDia: 5,
    diasMes: 30,
    activo: true,
  },
];

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getDispositivos(): Dispositivo[] {
  return safeParse<Dispositivo[]>(localStorage.getItem(KEYS.dispositivos), defaultDispositivos);
}

export function setDispositivos(dispositivos: Dispositivo[]): void {
  localStorage.setItem(KEYS.dispositivos, JSON.stringify(dispositivos));
}

export function getHistorial(): RegistroMes[] {
  return safeParse<RegistroMes[]>(localStorage.getItem(KEYS.historial), []);
}

export function setHistorial(historial: RegistroMes[]): void {
  localStorage.setItem(KEYS.historial, JSON.stringify(historial));
}

export function getConfig(): ConfigTarifa {
  return safeParse<ConfigTarifa>(localStorage.getItem(KEYS.config), defaultConfig);
}

export function setConfig(config: ConfigTarifa): void {
  localStorage.setItem(KEYS.config, JSON.stringify(config));
}
