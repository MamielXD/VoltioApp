# agents.md — voltio_

Guía de desarrollo para agentes (IA o humanos) que trabajen en este proyecto.
Leer completo antes de tocar cualquier archivo.
Responder en español simpre.

---

## Qué es esto

**Voltio** es una PWA (Progressive Web App) para calcular, predecir y ajustar el consumo eléctrico residencial en Colombia. Diseñada para un hogar específico en Bogotá, estrato 2, Codensa.

Sin backend. Sin base de datos. Todo corre localmente en el navegador. Los datos persisten en `localStorage`.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Astro 6.x |
| Estilos | Tailwind CSS 4.3 — CSS-first, tokens via `@theme` en `global.css`. **Sin `tailwind.config.mjs`** |
| Diseño | Monocromático oscuro. Fondo `#000000`, tarjetas `#121212`–`#1d1d1d`, texto `#ffffff`, bordes `#2f2f2f`–`#424242` |
| Tipografía | Source Code Pro (Google Fonts) — única fuente en todo el proyecto |
| Lógica cliente | TypeScript vanilla. Sin React, Vue ni Svelte |
| Estado | `localStorage` vía `lib/store.ts` — nunca acceder directo desde componentes |
| PWA | `@vite-pwa/astro` |

---

## ⛔ REGLAS ABSOLUTAS — Leer antes de escribir cualquier línea

Estas son las reglas que una IA anterior rompió y causaron bugs. No tienen excepciones.

### Estructura de layouts

**NUNCA** importar ni instanciar `Navbar` o `BottomNav` dentro de una página.
`Base.astro` ya los incluye internamente. Si los pones en una página, aparecen duplicados.

```astro
<!-- ✅ CORRECTO — una página solo usa Base -->
<Base active="inicio">
  <!-- contenido -->
</Base>

<!-- ❌ MAL — Navbar y BottomNav ya están en Base -->
<Base>
  <Navbar active="inicio" />
  <main>...</main>
  <BottomNav active="inicio" />
</Base>
```

**NUNCA** poner un `<main>` dentro del slot de `Base`.
`Base.astro` ya tiene su propio `<main class="v-page">`. Anidar dos `<main>` rompe la semántica HTML y el layout.

```astro
<!-- ✅ CORRECTO -->
<Base active="inicio">
  <section>...</section>
</Base>

<!-- ❌ MAL — Base ya tiene <main> -->
<Base active="inicio">
  <main class="py-6 px-4">
    <section>...</section>
  </main>
</Base>
```

### Clases de CSS

**NUNCA** usar clases de Tailwind v3 genéricas para estilo visual. Solo para layout.

```astro
<!-- ✅ CORRECTO — .v-* para estilo, Tailwind para layout -->
<div class="v-card grid gap-3 sm:grid-cols-2">

<!-- ❌ MAL — mezcla de sistemas, colores hardcodeados de v3 -->
<div class="rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-sm">
```

Clases **prohibidas** porque pertenecen a Tailwind v3 o hardcodean colores:
`bg-white`, `bg-gray-50`, `bg-gray-100`, `rounded-xl`, `rounded-lg`, `shadow-*`,
`backdrop-blur-*`, `bg-white/95`, `text-sm`, `text-xs`, `text-lg`, `font-semibold`,
`font-bold`, `border-gray-200` (como borde sutil — en este tema es `#2f2f2f`, oscuro).

Tailwind **permitido** (layout únicamente):
`flex`, `grid`, `gap-*`, `grid-cols-*`, `col-span-*`, `items-*`, `justify-*`,
`hidden`, `block`, `sm:`, `md:`, `lg:`, `mb-*`, `mt-*`, `pt-*`, `pb-*`, `w-full`, `min-w-0`.

### Variables CSS en clases Tailwind v4

**NUNCA** usar `max-w-[var(--css-variable)]` — Tailwind v4 no interpola variables CSS en corchetes arbitrarios.

```astro
<!-- ✅ CORRECTO — valor literal o clase utilitaria -->
<div class="grid gap-3 lg:grid-cols-[1fr_260px]">

<!-- ❌ MAL — no funciona en v4 -->
<div class="max-w-[var(--max-content)] lg:max-w-[var(--max-wide)]">
```

Para anchos máximos de layout, usar `.v-page` o `.v-page--wide` del `global.css`.

### Comentarios en Astro

**NUNCA** usar comentarios JSX dentro de templates `.astro`.

```astro
<!-- ✅ CORRECTO — comentario HTML -->
<!-- Sección de métricas -->

{/* ❌ MAL — sintaxis JSX, no es válida en Astro puro */}
```

### Tipografía

**NUNCA** usar clases de peso o tamaño fuera de la escala del design system.

```astro
<!-- ✅ CORRECTO — clases del sistema -->
<span class="v-label">consumo</span>
<span class="v-caption">este mes</span>
<span class="v-meta">120W · 24h</span>

<!-- ❌ MAL — fuera de escala, mezcla sistemas -->
<p class="text-sm font-semibold text-gray-900">
<h2 class="text-heading font-semibold">
```

Los pesos válidos de Source Code Pro en este proyecto: `300`, `400`, `500`, `600`.
`font-semibold` de Tailwind es peso 600 — si lo necesitas, escríbelo como `style="font-weight:600"` o usa la clase `.v-*` correspondiente.

---

## Setup de Tailwind v4 en Astro

Tailwind v4 **no usa `tailwind.config.mjs`**. Los tokens van en `global.css`:

```css
@import "tailwindcss";

@theme {
  --color-gray-0:   #000000;
  --color-gray-50:  #121212;
  --color-gray-100: #1d1d1d;
  --color-gray-200: #2f2f2f;
  --color-gray-300: #424242;
  --color-gray-400: #5a5a5a;
  --color-gray-500: #8a8a8a;
  --color-gray-600: #b5b5b5;
  --color-gray-700: #d0d0d0;
  --color-gray-800: #e7e7e7;
  --color-gray-900: #ffffff;
  --font-mono: 'Source Code Pro', ui-monospace, monospace;
}
```

En `astro.config.mjs`:

```javascript
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
});
```

Importar `global.css` **solo** en `layouts/Base.astro`:

```astro
---
import '../styles/global.css';
---
```

Las clases generadas por `@theme`:
`--color-gray-900` → `bg-gray-900`, `text-gray-900`, `border-gray-900`

Las clases `.v-*` son componentes custom definidos en `global.css`. No son utilidades de Tailwind.

---

## `Base.astro` — props y uso correcto

`Base.astro` recibe dos props opcionales:

```astro
---
// En cada página:
import Base from '../layouts/Base.astro';
---
<Base active="inicio" title="Voltio ⚡">
  <!-- solo el contenido de la página va aquí -->
  <!-- Base ya incluye: <html>, <head>, fuentes, Navbar, <main class="v-page">, BottomNav -->
</Base>
```

| Prop | Tipo | Default | Valores válidos |
|------|------|---------|----------------|
| `active` | `string` | `"inicio"` | `"inicio"` · `"dispositivos"` · `"computador"` · `"historial"` · `"ajustes"` |
| `title` | `string` | `"Voltio ⚡"` | Cualquier string — aparece en `<title>` |

El valor de `active` controla qué link se resalta en `Navbar` (desktop) y `BottomNav` (móvil).

---

## Estructura del proyecto

```
src/
├── components/
│   ├── Navbar.astro        — barra top sticky. Props: active. NO instanciar en páginas.
│   ├── BottomNav.astro     — nav móvil fija abajo. Props: active. NO instanciar en páginas.
│   ├── DeviceRow.astro     — fila de dispositivo en lista (pendiente)
│   ├── DeviceForm.astro    — formulario add/edit inline (pendiente)
│   └── BarChart.astro      — historial mensual barras (pendiente)
├── layouts/
│   └── Base.astro          — layout raíz. Incluye head, fuentes, Navbar, main.v-page, BottomNav
├── pages/
│   ├── index.astro         — dashboard ✅ implementado (datos hardcodeados, pendiente store)
│   ├── dispositivos.astro  — CRUD aparatos (pendiente)
│   ├── computador.astro    — calculadora PC (pendiente)
│   ├── historial.astro     — registro mensual (pendiente)
│   └── ajustes.astro       — tarifas editables (pendiente)
├── lib/
│   ├── tipos.ts            — interfaces TypeScript (pendiente)
│   ├── store.ts            — lectura/escritura localStorage (pendiente)
│   ├── calculo.ts          — lógica kWh y $COP (pendiente)
│   └── prediccion.ts       — EWA predicción mensual (pendiente)
└── styles/
    └── global.css          — @theme tokens + clases .v-* ✅ implementado
```

---

## Sistema de diseño — clases `.v-*` disponibles

Estas son las clases definidas en `global.css`. Usar estas primero antes de escribir CSS nuevo.

### Tipografía
| Clase | Uso | Tamaño |
|-------|-----|--------|
| `.v-label` | Labels de sección, uppercase | 10px / 500 / tracking wide |
| `.v-caption` | Metadatos secundarios | 11px |
| `.v-meta` | Info de dispositivos, subtítulos | 12px |

### Contenedores
| Clase | Uso |
|-------|-----|
| `.v-card` | Tarjeta con borde y fondo oscuro secundario |
| `.v-card-surface` | Superficie sin borde, fondo terciario |
| `.v-page` | Contenedor de página, max-width centrado, padding |
| `.v-page--wide` | Igual pero más ancho (dashboard) |
| `.v-divider` | `<hr>` hairline |

### Métricas
| Clase | Uso |
|-------|-----|
| `.v-metric` | Wrapper flex-col para número grande |
| `.v-metric__label` | Label superior de la métrica |
| `.v-metric__value` | Número grande (28px / 300) |
| `.v-metric__unit` | Unidad junto al número (kWh, días) |

### Interacción
| Clase | Uso |
|-------|-----|
| `.v-btn` | Botón base |
| `.v-btn--primary` | Botón primario (blanco sobre negro) |
| `.v-btn--ghost` | Botón sin borde visible |
| `.v-btn--sm` | Botón pequeño (28px alto) |
| `.v-btn--danger` | Botón de acción destructiva |
| `.v-chip` | Filtro/tag pill |
| `.v-chip--active` | Filtro activo |
| `.v-input` | Input de texto/número |

### Dispositivos
| Clase | Uso |
|-------|-----|
| `.v-device-row` | Fila de dispositivo con border-bottom |
| `.v-device-row__name` | Nombre del dispositivo |
| `.v-device-row__meta` | Watts · horas (texto terciario) |
| `.v-device-row__kwh` | kWh/mes (derecha, bold) |

### Tarifa
| Clase | Uso |
|-------|-----|
| `.v-tariff-track` | Track de la barra de progreso (3px) |
| `.v-tariff-fill` | Fill de la barra |
| `.v-tariff-fill--near` | Fill cuando está entre 80–99% del límite |
| `.v-tariff-fill--over` | Fill cuando superó el límite |
| `.v-tariff-warn` | Caja de aviso tarifario |
| `.v-tariff-warn--critical` | Aviso crítico (fondo blanco, texto negro) |

### Historial
| Clase | Uso |
|-------|-----|
| `.v-bars` | Contenedor flex del gráfico de barras |
| `.v-bar` | Barra individual (opacidad baja = meses anteriores) |
| `.v-bar--current` | Barra del mes actual (opacidad plena) |
| `.v-bar--predicted` | Barra predicha (dashed border) |

---

## Tipos de datos (`lib/tipos.ts`)

```typescript
interface Dispositivo {
  id: string;
  nombre: string;
  categoria: 'cocina' | 'climatizacion' | 'iluminacion' | 'computo' | 'entretenimiento' | 'agua' | 'otro';
  wattsActivo: number;       // W cuando está encendido
  wattsStandby?: number;     // W en standby (opcional)
  horasDia: number;          // promedio de uso diario
  diasMes: number;           // días del mes que se usa (default: 30)
  activo: boolean;           // si se incluye en el cálculo
}

interface RegistroMes {
  año: number;
  mes: number;               // 0–11 (Date.getMonth())
  kwhReal: number;           // lo que marcó el medidor
  kwhEstimado: number;       // lo que calculó Voltio ese mes
  costoReal?: number;        // lo que llegó en la factura (opcional)
}

interface ConfigTarifa {
  tarifaSubsidiada: number;  // $/kWh — default: 388.91
  tarifaPlena: number;       // $/kWh — default: 740.25
  cargoFijo: number;         // $/mes — default: 10314
  consumoSubsidio: number;   // kWh   — default: 130
}

interface ComponentePC {
  nombre: string;
  watts: number;
  cantidad: number;
  horasDia: number;
}
```

---

## Lógica de cálculo (`lib/calculo.ts`)

```typescript
// kWh de un dispositivo por mes
function kwhMes(d: Dispositivo): number {
  return (d.wattsActivo * d.horasDia * d.diasMes) / 1000;
}

// Costo total mensual con tramos tarifarios
function costoMes(kwhTotal: number, config: ConfigTarifa): number {
  const { tarifaSubsidiada, tarifaPlena, cargoFijo, consumoSubsidio } = config;
  if (kwhTotal <= consumoSubsidio) {
    return cargoFijo + kwhTotal * tarifaSubsidiada;
  }
  return cargoFijo
    + consumoSubsidio * tarifaSubsidiada
    + (kwhTotal - consumoSubsidio) * tarifaPlena;
}

// Proyección al mes completo dado el día actual
// Usar para el dashboard: no mostrar consumo como si fuera mes completo
function kwhProyectadoMes(kwhHastaHoy: number, diaActual: number): number {
  return (kwhHastaHoy / diaActual) * 30;
}
```

---

## Predicción (`lib/prediccion.ts`)

**Exponential Weighted Average (EWA)** — sin librerías externas.

```typescript
const ALPHA = 0.3;
// 0.3 = aprende despacio, estable ante meses atípicos.
// Subir a 0.5 si el usuario quiere más sensibilidad a cambios recientes.

function predecirProximoMes(historial: RegistroMes[]): number | null {
  if (historial.length === 0) return null;
  if (historial.length === 1) return historial[0].kwhReal;

  const ordenado = [...historial].sort(
    (a, b) => (a.año * 12 + a.mes) - (b.año * 12 + b.mes)
  );

  let pred = ordenado[0].kwhReal;
  for (let i = 1; i < ordenado.length; i++) {
    pred = ALPHA * ordenado[i].kwhReal + (1 - ALPHA) * pred;
  }
  return Math.round(pred * 10) / 10;
}
```

**Cuándo mostrar predicción en la UI:**
- 0–1 meses: no mostrar — mensaje "Registra al menos 2 meses para activar la predicción"
- 2–3 meses: mostrar con label `v-label` que diga "estimación temprana"
- 4+ meses: mostrar normalmente

---

## Persistencia (`lib/store.ts`)

**NUNCA** acceder a `localStorage` directamente desde componentes Astro o páginas.
Siempre a través de las funciones de `lib/store.ts`.

```typescript
const KEYS = {
  dispositivos: 'voltio:dispositivos',
  historial:    'voltio:historial',
  config:       'voltio:config',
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
```

### Datos default (primera carga)

```typescript
function dispositivosDefault(): Dispositivo[] {
  return [
    { id: '1', nombre: 'Nevera',         categoria: 'cocina',          wattsActivo: 120,  horasDia: 24,  diasMes: 30, activo: true },
    { id: '2', nombre: 'TV',             categoria: 'entretenimiento', wattsActivo: 80,   horasDia: 5,   diasMes: 30, activo: true },
    { id: '3', nombre: 'Ducha eléctrica',categoria: 'agua',            wattsActivo: 3600, horasDia: 0.5, diasMes: 30, activo: true },
    { id: '4', nombre: 'Bombillos (x4)', categoria: 'iluminacion',     wattsActivo: 40,   horasDia: 5,   diasMes: 30, activo: true },
    { id: '5', nombre: 'Router',         categoria: 'computo',         wattsActivo: 10,   horasDia: 24,  diasMes: 30, activo: true },
  ];
}
```

---

## Páginas — qué hace cada una

### `/` — Dashboard (`index.astro`)

El número más importante primero: consumo estimado del mes en curso proyectado al día actual.

```
[kWh estimado]   [$ estimado]   [días restantes]
────────────────────────────────────────────────
Barra tarifaria 0 → 130 kWh (con warning si pct ≥ 80%)
────────────────────────────────────────────────
grid [columna principal | aside 260px]
  izq: barra tarifaria + historial barras + predicción
  der: top 3 consumidores + enlace a /dispositivos
```

### `/dispositivos` — CRUD

- Lista con filtros por categoría (`.v-chip`)
- Botón "+ agregar" → formulario inline debajo de la lista (no modal, no navegación)
- Cada fila: `.v-device-row` con nombre, meta (Xw · Xh/día), kWh/mes, toggle activo/inactivo, editar, eliminar
- El toggle activo/inactivo NO borra el dispositivo, solo lo excluye del cálculo

### `/computador` — Calculadora PC

- Formulario de componentes: CPU, GPU, RAM, almacenamiento, monitor/TV, cargador portátil
- El usuario ingresa watts manualmente (busca los specs en internet)
- Calcula consumo bajo carga (100%), idle (20%), y uso mixto (70% carga / 30% idle)
- Muestra kWh/mes y costo mensual estimado
- Tabla de referencia orientativa (editable por el usuario):

| Componente | Idle típico | Carga típica |
|-----------|------------|-------------|
| CPU gama media | 15–30W | 65–125W |
| GPU gama media | 10–20W | 100–200W |
| Monitor 24" | 20–30W | 20–30W |
| Router WiFi | 5–15W | 5–15W |
| Cargador portátil | 20–45W | 45–95W |

### `/historial` — Registro mensual

- Tabla: mes, kWh estimado Voltio, kWh real (editable), diferencia %, predicción siguiente
- Botón "Registrar consumo real" activo al final del mes
- Al registrar, se guarda en `localStorage` y se recalcula la predicción

### `/ajustes` — Configuración de tarifas

- Campos editables: tarifa subsidiada ($/kWh), tarifa plena ($/kWh), cargo fijo ($/mes), límite subsidio (kWh)
- Valores default Codensa enero 2026: `388.91` / `740.25` / `10314` / `130`
- Al guardar → `setConfig()` → se reaplican a todos los cálculos inmediatamente
- Nota al usuario: las tarifas cambian mensualmente — revisar el recibo físico y actualizar aquí

---

## Convenciones de código

### Archivos
- Componentes: `PascalCase.astro`
- Páginas: `kebab-case.astro`
- Utilidades TypeScript: `camelCase.ts`

### TypeScript
- Sin `any` — usar `unknown` y validar si la forma no se conoce
- Todas las funciones de `lib/` con tipos de retorno explícitos
- Siempre manejar `localStorage` vacío o corrupto con try/catch

### Números en UI
- kWh: 1 decimal — `81.4 kWh`
- Pesos COP: entero con separador de miles — `$24.600` (usar `toLocaleString('es-CO')`)
- Porcentajes: entero — `62%`
- Watts: entero — `3600W`
- Nunca mostrar flotantes sin redondear (`0.30000000000000004` es inaceptable)

```typescript
// Para redondear a 1 decimal:
Math.round(n * 10) / 10

// Para pesos COP:
value.toLocaleString('es-CO')

// Para porcentajes:
Math.round(pct) + '%'
```

### IDs de dispositivos
```typescript
function nuevoId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
}
```

---

## PWA — configuración correcta

```javascript
// astro.config.mjs
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import AstroPWA from '@vite-pwa/astro';

export default defineConfig({
  integrations: [
    AstroPWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Voltio',
        short_name: 'voltio_',
        description: 'Control de consumo eléctrico',
        theme_color: '#000000',
        background_color: '#000000',   // tema oscuro
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
```

---

## Lo que NO está en scope (no implementar sin pedirlo explícitamente)

- Autenticación
- Sincronización en la nube
- Múltiples hogares o perfiles de usuario
- Comparación con promedios nacionales o vecinos
- Integración con API de Codensa (no existe API pública)
- Notificaciones push
- Modo claro / light mode
- Internacionalización (i18n)

---

## Orden de implementación

1. `lib/tipos.ts` — interfaces TypeScript
2. `lib/calculo.ts` — lógica de kWh y costos
3. `lib/store.ts` — persistencia localStorage
4. `lib/prediccion.ts` — EWA
5. `/ajustes.astro` — primero, para tener tarifas configurables
6. `/dispositivos.astro` + `DeviceRow.astro` + `DeviceForm.astro`
7. `index.astro` — conectar datos reales desde store (actualmente hardcodeado)
8. `/historial.astro`
9. `/computador.astro`
10. PWA — icons + service worker (lo último)

---

## Glosario del dominio

| Término | Definición |
|---------|-----------|
| CS (Consumo de Subsistencia) | Límite del tramo subsidiado. En Bogotá: **130 kWh/mes** |
| Tarifa subsidiada | Lo que paga estrato 2 por los primeros 130 kWh. Enero 2026: **$388.91/kWh** |
| Tarifa plena | CU sin subsidio. Enero 2026: **$740.25/kWh** |
| Cargo fijo | Costo fijo mensual. Enero 2026: **$10.314/mes** |
| EWA | Exponential Weighted Average — método de predicción mensual |
| kWh | Kilovatio-hora. `kWh = W × h / 1000` |
| CREG | Comisión de Regulación de Energía y Gas — fija las tarifas mensualmente |
| Codensa / Enel Colombia | Operador de red eléctrica en Bogotá |