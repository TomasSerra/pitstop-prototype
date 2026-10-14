# PitStop — Design System

Extraído del prototipo (`app/globals.css`, `app/layout.tsx`, `components/`).
Stack: **Next.js + Tailwind CSS v4** (tokens definidos con `@theme` y variables CSS en `:root`). Tema **light** únicamente.

---

## 1. Colores

### Marca (Rojo F1)

| Key | Hex | Uso |
|-----|-----|-----|
| `red-50` | `#ffebea` | Fondos suaves de estados de marca, badges leves |
| `red-600` | `#e10600` | **Color primario.** Botones principales, acentos, links, focus ring |
| `red-700` | `#b30500` | Hover/pressed del primario, texto rojo intenso |

### Neutrales

| Key | Hex | Uso |
|-----|-----|-----|
| `white` | `#ffffff` | Superficies de tarjetas, popovers |
| `neutral-50` | `#fafafa` | Fondo de página (`background`) |
| `neutral-100` | `#f4f4f5` | Superficies secundarias/muted, chips |
| `neutral-200` | `#e5e5e7` | Bordes, inputs, divisores |
| `neutral-400` | `#a1a1aa` | Iconos deshabilitados, placeholders |
| `neutral-500` | `#71717a` | Texto secundario (`muted-foreground`) |
| `neutral-700` | `#3f3f46` | Texto de énfasis medio |
| `neutral-900` | `#0a0a0a` | Texto principal (`foreground`), negro |
| `black` | `#0a0a0a` | Igual que neutral-900 |

### Funcionales

| Key | Hex | Uso |
|-----|-----|-----|
| `success` | `#16a34a` | Estados OK, servicio registrado, confirmaciones |
| `success-foreground` | `#ffffff` | Texto sobre success |
| `warning` | `#f59e0b` | Alertas próximas a vencer, avisos |
| `warning-foreground` | `#0a0a0a` | Texto sobre warning |

### Tokens semánticos (los que se usan en las clases: `bg-primary`, `text-muted-foreground`, etc.)

| Token | Valor | Uso |
|-------|-------|-----|
| `background` | `#fafafa` | Fondo de la app |
| `foreground` | `#0a0a0a` | Texto principal |
| `card` / `card-foreground` | `#ffffff` / `#0a0a0a` | Tarjetas y su texto |
| `popover` / `popover-foreground` | `#ffffff` / `#0a0a0a` | Menús, sheets, modales |
| `primary` / `primary-foreground` | `#e10600` / `#ffffff` | Acción principal |
| `secondary` / `secondary-foreground` | `#f4f4f5` / `#0a0a0a` | Acción secundaria |
| `muted` / `muted-foreground` | `#f4f4f5` / `#71717a` | Superficies apagadas / texto secundario |
| `accent` / `accent-foreground` | `#f4f4f5` / `#0a0a0a` | Hover de items, resaltados sutiles |
| `destructive` / `destructive-foreground` | `#e10600` / `#ffffff` | Eliminar, acciones peligrosas |
| `border` | `#e5e5e7` | Bordes globales |
| `input` | `#e5e5e7` | Borde de campos |
| `ring` | `#e10600` | Focus ring (accesibilidad) |

---

## 2. Tipografía

Dos familias cargadas con `next/font` (Google Fonts):

| Familia CSS | Fuente | Cuándo usarla |
|-------------|--------|---------------|
| `font-sans` | **Inter** (fallback system-ui) | Texto por defecto: body, párrafos, labels, inputs, botones. Es la base de toda la UI. |
| `font-display` | **Space Grotesk** (fallback Inter) | **Solo títulos y números destacados.** Headings (`h1`–`h3`), nombres de vehículos, KPIs, cifras grandes. Da el carácter "técnico/automotor". |
| `font-mono` | Space Grotesk | Datos monoespaciados puntuales (poco usado). |

### Escala de tamaños (Tailwind) y uso real en el proto

| Clase | Uso típico |
|-------|-----------|
| `text-4xl` | Cifra hero puntual (1 uso) |
| `text-2xl` | Título de pantalla principal (`font-display font-bold tracking-[-0.03em]`) |
| `text-xl` | Títulos de sección / modales (`font-display font-bold`) |
| `text-lg` | Títulos de tarjeta, empty states (`font-display font-bold`) |
| `text-base` | Nombre de vehículo en tarjeta (`font-display font-bold`) |
| `text-sm` | **Tamaño base de la UI** (body, labels, botones). El más usado. |
| `text-xs` | Texto secundario, metadatos, chips, captions |

### Pesos

| Clase | Uso |
|-------|-----|
| `font-bold` (700) | Títulos con `font-display`, cifras destacadas |
| `font-semibold` (600) | **El énfasis más común**: subtítulos, labels importantes, nombres |
| `font-medium` (500) | Botones, texto de énfasis leve, items de navegación |
| `font-normal` (400) | Body corrido |

**Regla práctica:** título = `font-display` + `font-bold`; el resto = `font-sans`, con `font-semibold`/`font-medium` para jerarquía. Títulos grandes llevan `tracking-[-0.03em]` y `text-balance`.

---

## 3. Border radius

### Tokens definidos

| Token | Valor | Escala |
|-------|-------|--------|
| `--radius-sm` | `10px` | |
| `--radius-md` | `12px` | |
| `--radius-lg` | `16px` | |
| `--radius-xl` | `20px` | |
| `--radius-2xl` | `24px` | |
| `--radius` (base) | `16px` | referencia general |

### Radio por componente (cómo se aplica realmente)

| Componente | Radio | Notas |
|-----------|-------|-------|
| **Botón** (default/lg) | `rounded-lg` (16px) | `size=sm` → 12px, `size=xs`/icon-xs → 10px |
| **Tarjeta pequeña / list item** | `rounded-[16px]` | Item de servicio, filas seleccionables |
| **Tarjeta principal / vehículo** | `rounded-[20px]` | Tarjeta destacada, empty state |
| **Contenedor grande / sheet** | `rounded-[24px]` | Bottom sheets, contenedores hero |
| **Chips, badges, avatares, pills, botones redondos** | `rounded-full` | El patrón más frecuente (estados, tags, FAB, iconos circulares) |
| **Inputs / campos** | `rounded-lg`–`rounded-[14px]` | Alineado a superficies internas |
| **Divisores / elementos cuadrados** | `rounded-sm` (10px) / `rounded-none` | Casos puntuales |

**Regla práctica:**
- Elementos **interactivos redondos y estados** (chips/badges/avatares/FAB) → `rounded-full`.
- **Tarjetas y superficies**: cuanto más grande/prominente el contenedor, mayor el radio (16 → 20 → 24 px).
- **Controles** (botones, inputs) → `rounded-lg` (16px) por defecto; se reduce a 12/10px en tamaños chicos para mantener proporción.

---

## 4. Sombras

| Token | Valor | Uso |
|-------|-------|-----|
| `--shadow-sm` | `0 1px 2px rgba(10,10,10,.06)` | Tarjetas en reposo |
| `--shadow-md` | `0 4px 16px rgba(10,10,10,.08)` | Hover de tarjetas, elevación media |
| `--shadow-lg` | `0 8px 30px rgba(10,10,10,.12)` | Sheets, modales, popovers flotantes |

Patrón: tarjeta con `shadow-sm` → `hover:shadow-md`. Elementos flotantes (navbar, FAB, sheets) usan `shadow-lg`.

---

## 5. Motion (animaciones)

| Clase | Efecto | Uso |
|-------|--------|-----|
| `animate-sheet-up` | Desliza desde abajo (0.3s, easing custom) | Apertura de bottom sheets |
| `animate-fade-in` | Fade 0.25s | Aparición de overlays/contenido |
| `animate-slide-in` | Slide-in lateral 0.28s | Entrada de items/paneles |

Curva de easing característica: `cubic-bezier(0.32, 0.72, 0, 1)` (spring suave).

---

## 6. Utilidades propias

| Clase | Función |
|-------|---------|
| `tabular-nums` | Números con ancho fijo (KPIs, kilometraje) |
| `safe-top` / `safe-bottom` | Padding para safe areas (PWA / notch mobile) |
| `no-scrollbar` | Oculta scrollbar manteniendo scroll |
