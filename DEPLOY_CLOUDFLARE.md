# Publicación en Cloudflare Pages

## Estado

El proyecto aún no debe sustituir la web pública. La página de contacto, la función de envío y cuatro borradores legales están implementados. Faltan la verificación del correo emisor en Cloudflare Email Service, la revisión de los textos legales importados y una prueba de entrega real. `noindex,nofollow` sigue activo en el layout.

## Despliegue de prueba

1. Crear una cuenta Cloudflare y un proyecto **Cloudflare Pages** de tipo **Direct Upload**. Para este proyecto Astro, el comando de compilación es `npm run build` y la salida es `dist`.
2. Desde esta carpeta, ejecutar `npm.cmd test` y `npm.cmd run build`. Subir `dist` con **Wrangler** desde la raíz del proyecto para incluir también `functions/api/contact.js`. La carga manual de solo `dist` dejaría el formulario sin función.
3. En Cloudflare Email Service > Email Sending, incorporar `estelaparetas.es` como dominio emisor y verificar `info@estelaparetas.es` como destino. Conservar los MX actuales del dominio raíz, que reciben el correo. Si Email Sending no está habilitado para la cuenta, será necesario conectar otro proveedor de correo antes de publicar.
4. Crear un token limitado a **Email Sending: Edit**. En Cloudflare Pages > Settings > Variables and Secrets, guardar `CF_EMAIL_API_TOKEN` como secreto, `CF_ACCOUNT_ID` como variable y `CONTACT_FROM_EMAIL` con una dirección del dominio verificado. Volver a desplegar y enviar un formulario de prueba para confirmar la recepción en `info@estelaparetas.es`.
5. Revisar las páginas legales importadas del plugin y el borrador de cookies adaptado a Astro. GA4 se carga solo tras aceptación, con el ID `G-4M090W7NNX`; verificar su comportamiento y el inventario real de cookies en el despliegue. La declaración de accesibilidad conserva afirmaciones de conformidad que requieren una evaluación verificable. Revisar también los textos de plantilla y el enlace del CV.

## Cambio del dominio

1. Añadir `estelaparetas.es` como zona en Cloudflare. Antes de cambiar los servidores de nombres en el registrador, comprobar que Cloudflare haya importado **todos** los registros actuales, incluidos los de correo. La consulta pública mostró `MX 10 mx.serviciodecorreo.es` y `TXT v=spf1 include:_spf.serviciodecorreo.es ~all`; puede haber registros adicionales en subdominios.
2. Cambiar los servidores de nombres en el registrador a los que asigne Cloudflare. Añadir `estelaparetas.es` en Pages > Custom domains y esperar a que el certificado HTTPS figure como activo.
3. Configurar `www.estelaparetas.es` y su redirección 301 al dominio raíz mediante las reglas de Cloudflare. Activar **Always Use HTTPS**.
4. Solo cuando la versión de prueba y el formulario estén comprobados, quitar `noindex,nofollow` y verificar `https://estelaparetas.es/`, `https://www.estelaparetas.es/`, `/contacto/` y las redirecciones antiguas.

No se han modificado los DNS ni el alojamiento actual.
