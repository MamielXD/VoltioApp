# agents.md — Voltio ⚡

Guía de desarrollo para agentes (IA o humanos) que trabajen en este proyecto.

---

## Qué es esto

**Voltio** es una PWA (Progressive Web App) para calcular, predecir y ajustar el consumo eléctrico residencial en Colombia. Diseñada para un hogar en Bogotá, estrato 2, Codensa.

Sin backend. Sin base de datos. Todo corre localmente en el navegador. Los datos persisten en `localStorage`.

---

## Stack

| Capa                | Tecnología                                                                                    |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Framework           | Astro 6.x                                                                                     |
| Estilos             | Tailwind CSS 4.3 — CSS-first, tokens via `@theme` en `global.css`. Sin `tailwind.config.mjs`. |
| Lógica de cliente   | TypeScript vanilla (sin framework de UI)                                                      |
| Estado/persistencia | `localStorage` vía `lib/store.ts`                                                             |
| PWA                 | `@vite-pwa/astro`                                                                             |
| Tipografía          | Source Code Pro (Google Fonts)                                                                |

No se usa React, Vue ni Svelte.

## Setup de Tailwind v4 en Astro

Tailwind v4 **no usa `tailwind.config.mjs`**. Todo va en `global.css`:

```css
@import "tailwindcss"; /* una sola línea reemplaza @tailwind base/components/utilities */

@theme {
  --color-gray-0: #ffffff;
  /* ... todos los tokens aquí ... */
}
```

En `astro.config.mjs`:

```javascript
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
});
```

Importar `global.css` en `layouts/Base.astro`:

```astro
---
import '../styles/global.css';
---
```

Las clases generadas por `@theme` funcionan igual que v3:
`--color-gray-900` → `bg-gray-900`, `text-gray-900`, `border-gray-900`

Las clases `.v-*` del `global.css` son componentes custom, no utilidades de Tailwind. Si una página necesita interactividad, se usa un script `client:load` en Astro con TypeScript puro o una isla Astro con script inline.

---

## Estructura del proyecto

```
src/
├── components/
│   ├── Navbar.astro          — barra top, logo voltio_, enlace a /ajustes
│   ├── BottomNav.astro       — navegación móvil (fija, bottom)
│   ├── MetricCard.astro      — tarjeta de número grande (kWh, $, días)
│   ├── TariffBar.astro       — barra de progreso 0–130 kWh + zona plena
│   ├── DeviceRow.astro       — fila de dispositivo en lista
│   ├── DeviceForm.astro      — formulario add/edit dispositivo (modal inline)
│   ├── BarChart.astro        — historial mensual (barras simples)
│   └── PcCalculator.astro    — calculadora de componentes PC
├── layouts/
│   └── Base.astro            — layout raíz: <head>, fuentes, PWA, global.css
├── pages/
│   ├── index.astro           — dashboard
│   ├── dispositivos.astro    — CRUD de aparatos del hogar
│   ├── computador.astro      — calculadora PC por componentes
│   ├── historial.astro       — meses anteriores + registro consumo real
│   └── ajustes.astro         — tarifas, estrato, cargo fijo
├── lib/
│   ├── store.ts              — lectura/escritura de localStorage
│   ├── calculo.ts            — lógica de kWh y $COP
│   ├── prediccion.ts         — EWA (Exponential Weighted Average)
│   └── tipos.ts              — interfaces TypeScript
└── styles/
    └── global.css            — tokens CSS y clases de componentes
```

---

## Tipos de datos (`lib/tipos.ts`)

```typescript
// Dispositivo del hogar
interface Dispositivo {
  id: string;
  nombre: string;
  categoria:
    | "cocina"
    | "climatizacion"
    | "iluminacion"
    | "computo"
    | "entretenimiento"
    | "agua"
    | "otro";
  wattsActivo: number; // W cuando está encendido
  wattsStandby?: number; // W en standby (opcional)
  horasDia: number; // promedio de uso diario
  diasMes: number; // días del mes que se usa (default: 30)
  activo: boolean; // si se incluye en el cálculo
}

// Registro mensual real
interface RegistroMes {
  año: number;
  mes: number; // 0–11 (Date.getMonth())
  kwhReal: number; // lo que marcó el medidor
  kwhEstimado: number; // lo que calculó Voltio ese mes
  costoReal?: number; // lo que llegó en la factura (opcional)
}

// Configuración de tarifas (editable en /ajustes)
interface ConfigTarifa {
  tarifaSubsidiada: number; // $/kWh — default: 388.91
  tarifaPlena: number; // $/kWh — default: 740.25
  cargoFijo: number; // $/mes — default: 10314
  consumoSubsidio: number; // kWh   — default: 130
}

// Estado del cálculo de PC
interface ComponentePC {
  nombre: string;
  watts: number;
  cantidad: number;
  horasDia: number;
}
```

---

## Lógica de cálculo (`lib/calculo.ts`)

### kWh de un dispositivo por mes

```typescript
function kwhMes(dispositivo: Dispositivo): number {
  return (
    (dispositivo.wattsActivo * dispositivo.horasDia * dispositivo.diasMes) /
    1000
  );
}
```

### Costo total mensual (tramos)

```typescript
function costoMes(kwhTotal: number, config: ConfigTarifa): number {
  const { tarifaSubsidiada, tarifaPlena, cargoFijo, consumoSubsidio } = config;

  if (kwhTotal <= consumoSubsidio) {
    return cargoFijo + kwhTotal * tarifaSubsidiada;
  }

  const costoSubsidio = consumoSubsidio * tarifaSubsidiada;
  const costoExceso = (kwhTotal - consumoSubsidio) * tarifaPlena;
  return cargoFijo + costoSubsidio + costoExceso;
}
```

### Proyección al día actual

Para no mostrar el consumo como si fuera el mes completo cuando estamos a día 8:

```typescript
function kwhProyectadoMes(kwhHoy: number, diaActual: number): number {
  return (kwhHoy / diaActual) * 30;
}
```

---

## Predicción (`lib/prediccion.ts`)

Se usa **Exponential Weighted Average (EWA)** — el método más simple y robusto para series temporales cortas. No requiere librerías.

```typescript
const ALPHA = 0.3; // factor de aprendizaje. 0.3 = aprende despacio, estable.
// Si el usuario quiere que la app aprenda más rápido de cambios
// recientes, subir a 0.5. Documentar el tradeoff.

/**
 * Calcula la predicción para el próximo mes dado el historial.
 * Requiere al menos 2 registros para ser útil.
 * Con 1 registro, retorna ese mismo valor.
 * Con 0 registros, retorna null.
 */
function predecirProximoMes(historial: RegistroMes[]): number | null {
  if (historial.length === 0) return null;
  if (historial.length === 1) return historial[0].kwhReal;

  // Ordenar cronológicamente
  const ordenado = [...historial].sort(
    (a, b) => a.año * 12 + a.mes - (b.año * 12 + b.mes),
  );

  // Iterar con EWA
  let prediccion = ordenado[0].kwhReal;
  for (let i = 1; i < ordenado.length; i++) {
    prediccion = ALPHA * ordenado[i].kwhReal + (1 - ALPHA) * prediccion;
  }

  return Math.round(prediccion * 10) / 10;
}
```

**Cuándo mostrar predicción:**

- 0–1 meses registrados: no mostrar predicción, mostrar mensaje "Registra al menos 2 meses para activar la predicción"
- 2–3 meses: mostrar con label "estimación temprana"
- 4+ meses: mostrar normalmente

---

## Persistencia (`lib/store.ts`)

Todo a través de funciones tipadas. Nunca acceder a `localStorage` directo desde componentes.

```typescript
const KEYS = {
  dispositivos: "voltio:dispositivos",
  historial: "voltio:historial",
  config: "voltio:config",
} as const;

function getDispositivos(): Dispositivo[] {
  try {
    const raw = localStorage.getItem(KEYS.dispositivos);
    return raw ? JSON.parse(raw) : dispositivosDefault();
  } catch {
    return dispositivosDefault();
  }
}

function setDispositivos(datos: Dispositivo[]): void {
  localStorage.setItem(KEYS.dispositivos, JSON.stringify(datos));
}

// idem para historial y config
```

### Datos default (para primera carga)

Incluir dispositivos típicos de un hogar estrato 2 en Bogotá como punto de partida:

```typescript
function dispositivosDefault(): Dispositivo[] {
  return [
    {
      id: "1",
      nombre: "Nevera",
      categoria: "cocina",
      wattsActivo: 120,
      horasDia: 24,
      diasMes: 30,
      activo: true,
    },
    {
      id: "2",
      nombre: "TV",
      categoria: "entretenimiento",
      wattsActivo: 80,
      horasDia: 5,
      diasMes: 30,
      activo: true,
    },
    {
      id: "3",
      nombre: "Ducha",
      categoria: "agua",
      wattsActivo: 3500,
      horasDia: 0.5,
      diasMes: 30,
      activo: true,
    },
    {
      id: "4",
      nombre: "Bombillos (x4)",
      categoria: "iluminacion",
      wattsActivo: 40,
      horasDia: 5,
      diasMes: 30,
      activo: true,
    },
  ];
}
```

---

## Páginas — qué hace cada una

### `/` — Dashboard

El número más importante primero: **consumo estimado del mes en curso** (proyectado al día actual) y su costo.

Layout:

```
[kWh estimado mes]   [$ estimado mes]   [días restantes]
────────────────────────────────────────────────────────
Barra tarifaria: ██████░░░░ 80.6 / 130 kWh  ← ¡aviso si se acerca!
────────────────────────────────────────────────────────
Top 3 consumidores del mes
────────────────────────────────────────────────────────
Historial (últimos 6 meses) + predicción próximo mes
```

### `/dispositivos` — CRUD

Lista de todos los aparatos con su consumo mensual calculado.

- Filtros por categoría (chips)
- Botón "+ agregar dispositivo" → formulario inline (no modal, no navegación nueva)
- Cada fila: nombre, meta (Xw · Xh/día), kWh/mes, acciones (editar, eliminar)
- Toggle activo/inactivo sin borrar

### `/computador` — Calculadora PC

Formulario de componentes: CPU, GPU, RAM, almacenamiento, monitor/TV, cargador portátil. El usuario ingresa watts manualmente. Se calcula consumo bajo carga, idle y mixto (70/30).

Incluir tabla de referencia orientativa (no obligatoria, editable):

| Componente     | Idle típico | Carga típica |
| -------------- | ----------- | ------------ |
| CPU gama media | 15–30W      | 65–125W      |
| GPU gama media | 10–20W      | 100–200W     |
| Monitor 24"    | 20–30W      | 20–30W       |
| Router WiFi    | 5–15W       | 5–15W        |

### `/historial` — Registro mensual

Tabla de meses con: estimado Voltio, real (editable), diferencia %, predicción siguiente. Botón "Registrar mes actual" al final del mes.

### `/ajustes` — Configuración

Campos editables: tarifa subsidiada, tarifa plena, cargo fijo, límite subsidio (kWh), estrato (informativo). Al guardar, se persisten en localStorage y se reaplican a todos los cálculos.

**Nota importante:** Las tarifas de Codensa cambian mensualmente. Recomendar al usuario revisar su recibo físico y actualizar los valores aquí cada mes.

---

## PWA — configuración

En `astro.config.mjs`:

```javascript
import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  integrations: [tailwind()],
  vite: {
    plugins: [
      VitePWA({
        registerType: "autoUpdate",
        manifest: {
          name: "Voltio",
          short_name: "voltio_",
          description: "Control de consumo eléctrico",
          theme_color: "#000000",
          background_color: "#ffffff",
          display: "standalone",
          start_url: "/",
          icons: [
            { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        },
      }),
    ],
  },
});
```

---

## Convenciones de código

### Nombres de archivos

- Componentes Astro: `PascalCase.astro`
- Páginas Astro: `kebab-case.astro`
- Utilidades TS: `camelCase.ts`

### CSS

- Usar clases del `global.css` primero (`card`, `btn`, `metric`, etc.)
- Tailwind para layout puntual (`flex`, `grid`, `gap-*`, `mt-*`)
- Sin `@apply` — las clases componente viven en `global.css` como `.v-*`
- Sin estilos inline salvo variables dinámicas (ej. `style="width: {pct}%"`)

### TypeScript

- Sin `any`. Si la forma no se conoce, tipar como `unknown` y validar.
- Todas las funciones de `lib/` deben tener tipos explícitos de retorno.
- Manejar siempre el caso de `localStorage` vacío o corrupto.

### Números

- Redondear siempre antes de mostrar: `Math.round(n * 10) / 10` para 1 decimal
- kWh: 1 decimal (ej. `81.4 kWh`)
- Pesos: entero con separador de miles (ej. `$24.600`)
- Porcentajes: entero (ej. `62%`)

### IDs de dispositivos

```typescript
function nuevoId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
}
```

---

## Lo que NO está en scope

- Autenticación de ningún tipo
- Sincronización en la nube
- Múltiples hogares / perfiles
- Comparación con vecinos o promedios nacionales
- Integración con API de Codensa (no existe API pública)
- Notificaciones push (puede añadirse en v2)

---

## Orden de implementación sugerido

1. `lib/tipos.ts` + `lib/store.ts` + `lib/calculo.ts` — la base de datos y la lógica
2. `layouts/Base.astro` + `Navbar.astro` + `BottomNav.astro` — el shell
3. `/ajustes.astro` — primero esto, para tener las tarifas configurables desde el inicio
4. `/dispositivos.astro` + `DeviceRow.astro` + `DeviceForm.astro`
5. `/` (dashboard) + `MetricCard.astro` + `TariffBar.astro`
6. `lib/prediccion.ts` + `/historial.astro`
7. `/computador.astro` + `PcCalculator.astro`
8. PWA: icons + manifest + service worker

---

## Glosario del dominio

| Término                      | Definición                                                                  |
| ---------------------------- | --------------------------------------------------------------------------- |
| CS (Consumo de Subsistencia) | Límite del tramo subsidiado. En Bogotá: **130 kWh/mes**                     |
| Tarifa subsidiada            | Lo que paga estrato 2 por los primeros 130 kWh. Enero 2026: **$388.91/kWh** |
| Tarifa plena                 | CU sin subsidio. Enero 2026: **$740.25/kWh**                                |
| Cargo fijo                   | Costo fijo mensual independiente del consumo. Enero 2026: **$10.314/mes**   |
| EWA                          | Exponential Weighted Average — método de predicción mensual                 |
| kWh                          | Kilovatio-hora. Unidad de consumo eléctrico. `kWh = W × h / 1000`           |
| CREG                         | Comisión de Regulación de Energía y Gas — entidad que fija las tarifas      |
| Codensa / Enel Colombia      | Operador de red en Bogotá                                                   |
