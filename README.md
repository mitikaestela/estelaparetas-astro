# Estela Paretas — prueba de portada en Astro

Réplica de la portada publicada de https://estelaparetas.es/, recuperada el 22 de diciembre de 2026.

## Abrir la prueba

Con Node.js 24 actualizado o Node.js 26 y npm instalados, abre PowerShell en esta carpeta:

```powershell
npm ci
npm run dev
```

Abre la dirección que indica Astro (normalmente http://127.0.0.1:4321/).

Para compilar y revisar el resultado final:

```powershell
npm run build
npm run preview
```


`dist/` ya contiene una compilación. Se puede servir con cualquier servidor de archivos estáticos. No abras index.html mediante file:// porque utiliza rutas desde la raíz.

## Qué contiene

- La portada completa: cabecera, hero, filosofía, experiencia, skills, banda social, proyectos, contacto, separador y pie.
- Menú lateral con su diseño original.
- Pestañas de experiencia, barras de habilidades y menú con JavaScript independiente.
- Imágenes, fondos y fuentes de iconos locales.
- Reglas responsive originales, sin rediseño.

Para maximizar la fidelidad se conservan el HTML y CSS públicos que generaba Elementor. Astro los sirve estáticamente por secciones: `src/components/*.astro` carga `src/content/*.html`. Esto es una migración visual de prueba; no una reconstrucción completa de todos los estilos en un sistema de diseño nuevo. No se necesita WordPress, PHP ni base de datos para verla.

## Límites deliberados de la prueba

- Están migradas la portada, una página de contacto y cuatro páginas legales basadas en el plugin WordPress; la política de cookies se adaptó al uso previsto de GA4. Las antiguas rutas `/presupuesto-diseno-web/` y `/inicio/` redirigen a las páginas nuevas.
- Los formularios de contacto usan una función de Cloudflare Pages y Cloudflare Email Service. Para enviar mensajes reales faltan la verificación del dominio emisor y las variables `CF_ACCOUNT_ID`, `CONTACT_FROM_EMAIL` y el secreto `CF_EMAIL_API_TOKEN` en Cloudflare. Sin ellos, la función responde con un error y no simula un envío correcto.
- Se conservan algunos textos incompletos del original, incluido el CV sin archivo asociado y contenido de plantilla en proyectos.
- Las fuentes de texto siguen descargándose desde Google Fonts, como en la web original; se necesita conexión para ver exactamente esas tipografías.
- Se han excluido barra de administración, herramientas del editor, seguimiento, reCAPTCHA y banner de cookies de terceros. La prueba no instala cookies de marketing.
- `noindex,nofollow` sigue activo hasta que estén listos el correo, los textos legales y la revisión final de producción. Las páginas legales son borradores: hay que revisar las afirmaciones sobre cookies, privacidad y cumplimiento de accesibilidad.
- No se ha modificado la web de producción ni el backup. El paquete no contiene SQL, plugins PHP, usuarios, credenciales ni datos de formularios guardados.

## Validación

- Compilación con `astro build` y previsualización local.
- Revisión visual a 1440 px y revisión móvil a 390 px, sin desbordamiento horizontal.
- En escritorio, las alturas de las secciones coinciden con el original, salvo una diferencia de redondeo inferior a 1 px en proyectos. El original visto con sesión iniciada añade 32 px de barra de administrador; la réplica no la incluye.
- Pestañas WordPress y SEO Local y apertura/cierre del menú probados. La función de contacto tiene pruebas locales con el proveedor de correo simulado; falta una prueba de entrega real.

No se afirma equivalencia píxel a píxel para todos los navegadores, tamaños y estados animados. La revisión de producción de formularios, SEO, accesibilidad y navegación completa queda fuera de esta prueba visual.
