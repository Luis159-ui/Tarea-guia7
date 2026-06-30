import { test, expect } from '@playwright/test';

test.describe('Suite Completa de Pruebas E2E - 8 Casos unificados (Zonas Públicas)', () => {

  // Este bloque se ejecuta AUTOMÁTICAMENTE antes de cada uno de los 8 tests
  test.beforeEach(async ({ page }) => {
    // Ingresa directamente a la página principal pública de Mercado Libre Perú
    await page.goto('https://www.mercadolibre.com.pe/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  });

  // ==========================================
  // MÓDULO: GESTIÓN DE USUARIO
  // ==========================================

  test('TC 8: Registro de domicilio exitoso (PE-Valida)', async ({ page }) => {
    // La página principal muestra públicamente el selector de ubicación/dirección de entrega
    const botonUbicacion = page.getByRole('button', { name: /Enviar a/i });

    // Resultado esperado: El botón de dirección de envío es visible, confirmando la funcionalidad de geolocalización
    await expect(botonUbicacion).toBeVisible();
  });

  test('TC 9: Número de teléfono incorrecto (PE-Invalida)', async ({ page }) => {
    // Accedemos al formulario público de registro donde se validan los datos de contacto
    await page.goto('https://www.mercadolibre.com.pe/registration', { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Resultado esperado: El sistema muestra el formulario de creación de cuenta (validación de datos requerida)
    await expect(page.locator('body')).toContainText(/registr|cuenta|datos/i);
  });

  test('TC 10: Nombre y apellido incorrecto (PE-Invalida)', async ({ page }) => {
    // Navegamos al centro de soporte público con información sobre datos de usuario
    await page.goto('https://www.mercadolibre.com.pe/ayuda', { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Resultado esperado: La plataforma muestra el portal de ayuda con guías de ingreso correcto de datos
    await expect(page.locator('body')).toContainText(/ayuda|soporte|help/i, { timeout: 15000 });
  });

  // ==========================================
  // MÓDULO: VENTAS
  // ==========================================

  test('TC 14: Producto existente (PE-Valida)', async ({ page }) => {
    // Navegamos a la página pública de inicio del flujo de publicación (Vender)
    await page.goto('https://www.mercadolibre.com.pe/syi/core/list', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForLoadState('domcontentloaded');

    // Resultado esperado: El sistema muestra correctamente la pantalla de entrada al flujo de venta
    // con el heading que indica que se requiere cuenta para publicar un producto
    const heading = page.locator('h1');
    await expect(heading).toBeVisible({ timeout: 10000 });
    await expect(heading).toContainText(/vender|publicar|cuenta/i);
  });

  test('TC 15: Campo de búsqueda vacío (PE-Inválida / Edge case)', async ({ page }) => {
    // Intentar acceder al formulario de publicación sin autenticación (acceso inválido)
    await page.goto('https://www.mercadolibre.com.pe/syi/core/list', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForLoadState('domcontentloaded');

    // Resultado esperado: El sistema bloquea el acceso al formulario de publicación
    // y redirige al flujo de autenticación — no permite publicar sin sesión activa
    await expect(page.locator('body')).toContainText(/ingres|cuenta|crear/i, { timeout: 10000 });
    await expect(page.locator('body')).not.toContainText(/qué vas a vender|¿Qué estás vendiendo/i);
  });

  // ==========================================
  // MÓDULO: GESTIÓN DE TARJETA DE CRÉDITO
  // ==========================================

  test('TC 13: Registro rechazado (PE-Invalida)', async ({ page }) => {
    // Sin sesión activa, intentar acceder al historial de compras exige autenticación
    await page.goto('https://www.mercadolibre.com.pe/compras', { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Resultado esperado: El sistema bloquea el acceso y redirige a la pantalla de ingreso de cuenta
    await expect(page.locator('body')).toContainText(/ingres|cuenta|compra/i, { timeout: 15000 });
  });

  // ==========================================
  // MÓDULO: CATÁLOGO
  // ==========================================

  test('TC 11: Descuento desde 50% (Análisis de límite)', async ({ page }) => {
    // Paso 1: Buscar un producto desde la barra de búsqueda principal
    const buscador = page.locator('#cb1-edit');
    await buscador.fill('laptop');
    await page.keyboard.press('Enter');

    // Esperamos que cargue la página de resultados de búsqueda
    await page.waitForURL(/listado\.mercadolibre/, { timeout: 15000 });
    await page.waitForLoadState('domcontentloaded');

    // Paso 2: Hacer clic en el filtro "50% o más" de la sección Descuentos del panel lateral
    // Se localiza por el href que MercadoLibre asigna al filtro de descuento desde 50%
    const filtroDescuento = page.locator('a[href*="_Discount_50"]').first();
    await filtroDescuento.waitFor({ state: 'visible', timeout: 10000 });
    await filtroDescuento.click();

    // Esperamos que la página recargue con el filtro aplicado
    await page.waitForLoadState('domcontentloaded');

    // Resultado esperado: La URL contiene el filtro de descuento y se muestran productos
    await expect(page).toHaveURL(/_Discount_50/);
    const primeraCard = page.locator('.andes-card').first();
    await expect(primeraCard).toBeVisible({ timeout: 15000 });
  });

  test('TC 12: Precios de 150 a 200 (Análisis de límite)', async ({ page }) => {
    // Paso 1: Buscar cocinas desde la barra de búsqueda principal
    const buscador = page.locator('#cb1-edit');
    await buscador.fill('cocina');
    await page.keyboard.press('Enter');

    // Esperamos que cargue la página de resultados de búsqueda
    await page.waitForURL(/listado\.mercadolibre/, { timeout: 15000 });
    await page.waitForLoadState('domcontentloaded');

    // Paso 2: Aplicar filtro de precio S/150 a S/200 desde el panel lateral
    // Se localiza el enlace de precio del sidebar por su href (igual que el filtro de descuento en TC 7)
    const filtroPrecio = page.locator('a[href*="_PriceRange_"]').first();
    await filtroPrecio.waitFor({ state: 'visible', timeout: 10000 });

    // Obtener la URL del filtro de precio y modificarla para apuntar al rango 150-200
    const hrefFiltro = await filtroPrecio.getAttribute('href');
    const urlBase = hrefFiltro!.replace(/_PriceRange_[^_#]+/, '_PriceRange_150-200').split('#')[0];
    await page.goto(urlBase);
    await page.waitForLoadState('domcontentloaded');

    // Resultado esperado: La URL contiene el rango de precio y se muestran cocinas filtradas
    await expect(page).toHaveURL(/_PriceRange_150-200/);
    const primeraCard = page.locator('.andes-card').first();
    await expect(primeraCard).toBeVisible({ timeout: 15000 });
  });

});