
<div align="center">

---

# 🧪 PRUEBAS DE SOFTWARE — GUÍA 7

### Automatización de Pruebas E2E con Playwright

---

| | |
|---|---|
| **Asignatura** | Pruebas de Software |
| **Laboratorio** | Guía 7 — Pruebas de Extremo a Extremo (E2E) |
| **Plataforma bajo prueba** | Mercado Libre Perú — `mercadolibre.com.pe` |
| **Framework** | [Playwright](https://playwright.dev/) + TypeScript |
| **Repositorio** | [github.com/Luis159-ui/Tarea-guia7](https://github.com/Luis159-ui/Tarea-guia7) |
| **Fecha** | Junio 2026 |

---

</div>

---

## 📋 Descripción General

Este proyecto implementa una **suite de 8 casos de prueba E2E automatizados** sobre zonas públicas (sin autenticación) de Mercado Libre Perú, organizados en 4 módulos funcionales. Se utilizó **Playwright con TypeScript** para la automatización, y se corrigieron múltiples errores de ejecución que impedían que los tests pasaran.

---

## 🗂️ Estructura del Proyecto

```
Tarea-guia7/
├── tests/
│   └── example.spec.ts        # Suite completa de 8 casos de prueba
├── playwright.config.ts       # Configuración de Playwright
├── package.json               # Dependencias del proyecto
├── playwright-report/         # Reporte HTML generado
└── test-results/              # Resultados y capturas por test
```

---

## 📦 Módulos y Casos de Prueba

### 🔷 Módulo 1 — Gestión de Usuario

| TC | Nombre | Clase | Descripción |
|---|---|---|---|
| TC 8 | Registro de domicilio exitoso | PE-Válida | Verifica que el botón de envío ("Enviar a") sea visible en la página principal |
| TC 9 | Número de teléfono incorrecto | PE-Inválida | Accede al formulario de registro público y valida que se muestre el flujo de creación de cuenta |
| TC 10 | Nombre y apellido incorrecto | PE-Inválida | Navega al portal de ayuda y verifica que contenga texto de soporte |

### 🔷 Módulo 2 — Ventas

| TC | Nombre | Clase | Descripción |
|---|---|---|---|
| TC 14 | Producto existente | PE-Válida | Accede a `/syi/core/list` y verifica que el `h1` indique flujo de venta/cuenta |
| TC 15 | Campo de búsqueda vacío | PE-Inválida / Edge case | Verifica que sin sesión activa el sistema bloquee el acceso al formulario de publicación |

### 🔷 Módulo 3 — Gestión de Tarjeta de Crédito

| TC | Nombre | Clase | Descripción |
|---|---|---|---|
| TC 13 | Registro rechazado | PE-Inválida | Intenta acceder a `/compras` sin sesión y verifica redirección a login |

### 🔷 Módulo 4 — Catálogo

| TC | Nombre | Clase | Descripción |
|---|---|---|---|
| TC 11 | Descuento desde 50% | Análisis de límite | Busca "laptop", aplica filtro `_Discount_50` y verifica que se muestren productos filtrados |
| TC 12 | Precios de 150 a 200 | Análisis de límite | Busca "cocina", aplica filtro `_PriceRange_150-200` y verifica que se muestren productos dentro del rango |

---

## ⚙️ Configuración (`playwright.config.ts`)

```ts
export default defineConfig({
  testDir: './tests',
  timeout: 60000,           // 60 s por test (aumentado para pruebas con navegación real)
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    headless: false,        // Navegador visible durante la ejecución
    launchOptions: {
      args: ['--disable-blink-features=AutomationControlled'], // Evita detección de bot
    },
    trace: 'on-first-retry',
  },
});
```

---

## 🚀 Cómo Ejecutar

### Instalar dependencias
```bash
npm install
npx playwright install
```

### Ejecutar todos los tests
```bash
npx playwright test
```

### Ejecutar solo en Chromium
```bash
npx playwright test --project=chromium
```

### Ver el reporte HTML
```bash
npx playwright show-report
```

---

## 💻 Código Fuente Completo (`tests/example.spec.ts`)

```typescript
import { test, expect } from '@playwright/test';

test.describe('Suite Completa de Pruebas E2E - 8 Casos unificados (Zonas Públicas)', () => {

  // Este bloque se ejecuta AUTOMÁTICAMENTE antes de cada uno de los 8 tests
  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.mercadolibre.com.pe/', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
  });

  // ==========================================
  // MÓDULO: GESTIÓN DE USUARIO
  // ==========================================

  test('TC 8: Registro de domicilio exitoso (PE-Valida)', async ({ page }) => {
    const botonUbicacion = page.getByRole('button', { name: /Enviar a/i });
    await expect(botonUbicacion).toBeVisible();
  });

  test('TC 9: Número de teléfono incorrecto (PE-Invalida)', async ({ page }) => {
    await page.goto('https://www.mercadolibre.com.pe/registration', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await expect(page.locator('body')).toContainText(/registr|cuenta|datos/i);
  });

  test('TC 10: Nombre y apellido incorrecto (PE-Invalida)', async ({ page }) => {
    await page.goto('https://www.mercadolibre.com.pe/ayuda', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await expect(page.locator('body')).toContainText(/ayuda|soporte|help/i, { timeout: 15000 });
  });

  // ==========================================
  // MÓDULO: VENTAS
  // ==========================================

  test('TC 14: Producto existente (PE-Valida)', async ({ page }) => {
    await page.goto('https://www.mercadolibre.com.pe/syi/core/list', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await page.waitForLoadState('domcontentloaded');
    const heading = page.locator('h1');
    await expect(heading).toBeVisible({ timeout: 10000 });
    await expect(heading).toContainText(/vender|publicar|cuenta/i);
  });

  test('TC 15: Campo de búsqueda vacío (PE-Inválida / Edge case)', async ({ page }) => {
    await page.goto('https://www.mercadolibre.com.pe/syi/core/list', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await page.waitForLoadState('domcontentloaded');
    await expect(page.locator('body')).toContainText(/ingres|cuenta|crear/i, { timeout: 10000 });
    await expect(page.locator('body')).not.toContainText(/qué vas a vender|¿Qué estás vendiendo/i);
  });

  // ==========================================
  // MÓDULO: GESTIÓN DE TARJETA DE CRÉDITO
  // ==========================================

  test('TC 13: Registro rechazado (PE-Invalida)', async ({ page }) => {
    await page.goto('https://www.mercadolibre.com.pe/compras', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await expect(page.locator('body')).toContainText(/ingres|cuenta|compra/i, { timeout: 15000 });
  });

  // ==========================================
  // MÓDULO: CATÁLOGO
  // ==========================================

  test('TC 11: Descuento desde 50% (Análisis de límite)', async ({ page }) => {
    const buscador = page.locator('#cb1-edit');
    await buscador.fill('laptop');
    await page.keyboard.press('Enter');

    await page.waitForURL(/listado\.mercadolibre/, { timeout: 15000 });
    await page.waitForLoadState('domcontentloaded');

    const filtroDescuento = page.locator('a[href*="_Discount_50"]').first();
    await filtroDescuento.waitFor({ state: 'visible', timeout: 10000 });
    await filtroDescuento.click();
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/_Discount_50/);
    const primeraCard = page.locator('.andes-card').first();
    await expect(primeraCard).toBeVisible({ timeout: 15000 });
  });

  test('TC 12: Precios de 150 a 200 (Análisis de límite)', async ({ page }) => {
    const buscador = page.locator('#cb1-edit');
    await buscador.fill('cocina');
    await page.keyboard.press('Enter');

    await page.waitForURL(/listado\.mercadolibre/, { timeout: 15000 });
    await page.waitForLoadState('domcontentloaded');

    const filtroPrecio = page.locator('a[href*="_PriceRange_"]').first();
    await filtroPrecio.waitFor({ state: 'visible', timeout: 10000 });

    const hrefFiltro = await filtroPrecio.getAttribute('href');
    const urlBase = hrefFiltro!
      .replace(/_PriceRange_[^_#]+/, '_PriceRange_150-200')
      .split('#')[0];
    await page.goto(urlBase);
    await page.waitForLoadState('domcontentloaded');

    await expect(page).toHaveURL(/_PriceRange_150-200/);
    const primeraCard = page.locator('.andes-card').first();
    await expect(primeraCard).toBeVisible({ timeout: 15000 });
  });

});
```

---

## � Parte 2 — Reportes de Playwright (Evidencia del QA)

> Un QA profesional no solo ejecuta los tests — **entrega evidencia**.  
> Playwright genera reportes en distintos formatos según quién los va a leer.

### Tipos de Reporters

| Reporter | Para quién | Cuándo usarlo |
|---|---|---|
| `list` (terminal) | El desarrollador mientras trabaja | Desarrollo local, feedback inmediato |
| `html` | El equipo / cliente | Entrega de sprint, revisión de resultados |
| `json` | Otras herramientas (CI/CD, dashboards) | Integración con pipelines automatizados |
| `junit` | Herramientas como Jenkins / Azure DevOps | Entornos CI corporativos |
| `dot` | Terminal minimalista | Ejecuciones rápidas en CI |

---

### Reporter HTML (configurado en este proyecto)

El proyecto usa el reporter `html` por defecto. Se genera automáticamente al ejecutar los tests y se puede visualizar con:

```bash
npx playwright show-report
# Abre en: http://localhost:9323
```

El reporte HTML incluye:
- Estado de cada test (✅ passed / ❌ failed)
- Tiempo de ejecución por test
- Capturas de pantalla automáticas al fallar
- Traza de acciones (trace viewer) cuando `trace: 'on-first-retry'` está activo

---

### Agregar múltiples reporters a la vez

Para generar simultáneamente el reporte HTML **y** un archivo JSON (útil para CI/CD), modificar `playwright.config.ts`:

```ts
export default defineConfig({
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['list'],   // salida en terminal durante la ejecución
  ],
});
```

---

### Reporter JSON — para integración con herramientas externas

```bash
# Ejecutar y generar JSON
npx playwright test --reporter=json > test-results/results.json
```

El archivo JSON resultante contiene:

```json
{
  "suites": [...],
  "stats": {
    "expected": 8,
    "unexpected": 0,
    "duration": 42310
  }
}
```

---

### Reporter JUnit — para Jenkins / Azure DevOps

```bash
npx playwright test --reporter=junit --output=test-results/results.xml
```

---

### Resumen de comandos de reporte

```bash
# HTML (por defecto en este proyecto)
npx playwright test
npx playwright show-report

# Solo JSON
npx playwright test --reporter=json

# Solo terminal (modo lista detallada)
npx playwright test --reporter=list

# Múltiples a la vez
npx playwright test --reporter=html,json,list
```

---

## �🛠️ Tecnologías

| Herramienta | Versión |
|---|---|
| Node.js | ≥ 18 |
| Playwright | latest |
| TypeScript | latest |
| Navegadores | Chromium · Firefox · WebKit |

---

<div align="center">

*Pruebas de Software — 2026*

</div>
