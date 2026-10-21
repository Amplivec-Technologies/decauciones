# DC-11 — Registro de implementación y verificación SEO

Fecha: **20 de octubre de 2026**.

**Estado:** implementación y verificación local completadas. La aceptación en producción y Google Search Console
queda pendiente: las consultas DNS públicas realizadas devolvieron `NXDOMAIN` para el dominio definitivo y `www`.

## URLs e indexabilidad

| URL canónica | Artefacto local | Producción |
| --- | --- | --- |
| `https://decauciones.com.ar/` | HTTP 200, indexable, canonical propio | No verificable: NXDOMAIN |
| `https://decauciones.com.ar/politica-de-privacidad.html` | HTTP 200, indexable, canonical propio | No verificable: NXDOMAIN |
| `https://decauciones.com.ar/terminos-de-uso.html` | HTTP 200, indexable, canonical propio | No verificable: NXDOMAIN |

“Indexable” en esta tabla describe el HTML y las respuestas del servidor local de `dist/`.
No implica que Google haya rastreado, validado o indexado esas URLs públicas.

## Implementación

- Títulos y descripciones únicos; descripción de la landing centrada en seguros de caución para alquileres.
- `lang="es-AR"`, un `h1` por página y jerarquía de encabezados comprobados.
- Eliminación de `noindex` en documentos legales; `index, follow` en las tres páginas.
- Canonical y `og:url` absolutos sobre el dominio definitivo; enlaces a la landing sin `index.html`.
- Open Graph propio por página, con la fotografía definitiva de llaves en JPEG de 1200 × 1200 px.
  Twitter/X `summary` reutiliza título, descripción e imagen de Open Graph.
- JSON-LD básico `Organization` y `WebSite` en la landing, limitado a nombre, URL, logo e idioma.
- Navbar, footer, diálogo y WhatsApp integrados en el HTML durante el build.
  Los enlaces legales y la navegación entre páginas funcionan sin JavaScript.
  Los partials dejan de publicarse como archivos independientes.
- `robots.txt` y `sitemap.xml` incluidos en el artefacto; sitemap con exactamente las tres URLs canónicas.
- Favicon y recursos referenciados disponibles en el artefacto.
- Fotografías arquitectónicas decorativas con `alt=""`; logos dentro de enlaces con nombre accesible.
  Se mantienen dimensiones y carga diferida en imágenes fuera de la vista inicial.
- Precarga de la imagen de fondo del hero con prioridad alta; preconexión a jsDelivr.
- Validaciones de SEO incorporadas a `npm run build` y `npm run validate:dist`.

La dirección de contacto `info@decauciones.com` se conserva como canal comercial existente;
no se utiliza ese dominio para URLs del sitio o recursos SEO.

## Pruebas realizadas

- Node.js **22.14.0**: `npm run verify` exitoso, con **44 fuentes públicas** y **23 archivos publicados**.
- Validación de referencias a archivos y anclas del artefacto, incluidos los enlaces del layout prerenderizado.
- Pruebas de regresión en memoria: el validador rechaza `noindex`, canonical incorrecto,
  footer sin enlaces legales y ausencia del único `h1`.
- Chrome mediante Playwright, con JavaScript habilitado y deshabilitado, en **320, 375, 768 y 1440 px**:
  las tres páginas devuelven 200, muestran los enlaces legales y no tienen desbordamiento horizontal.
- Imágenes cargadas al entrar en pantalla, sin solicitudes fallidas ni errores de ejecución de JavaScript.
- Navegación desde documentos legales al cotizador, menú móvil y apertura del formulario de interés comprobados.
  Cotización de un alquiler de $500.000 a 12 meses: resultado base de $330.000.
- `robots.txt`, `sitemap.xml`, imagen social y favicon disponibles por HTTP local con sus tipos MIME.
- JSON-LD válido y conservado durante la minificación; se sigue rechazando JavaScript ejecutable inline.
- Formato contrastado con el servidor HTML de VS Code instalado y TypeScript **6.0.3**:
  cabeceras SEO, partials y JavaScript modificado estables.
  Los cuerpos de las tres páginas conservan diferencias de formato preexistentes en líneas ajenas al cambio;
  no se afirma estabilidad de Format Document para el documento HTML completo.

### Lighthouse móvil

Lighthouse **12.8.2**, configuración móvil predeterminada, contra el artefacto servido en
`http://127.0.0.1:4181`, el 20/10/2026 a las 23:53 UTC.

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Landing | 86 | 100 | 100 | 100 | 3,6 s | 0,029 |
| Política de Privacidad | 92 | 100 | 100 | 100 | 2,9 s | 0 |
| Términos de Uso | 92 | 100 | 100 | 100 | 2,9 s | 0 |

La primera ejecución detectó el descubrimiento tardío de la imagen principal.
Luego de agregar su precarga y la preconexión al CDN, la siguiente medición pasó de 74 a 86 en rendimiento
y de 4,8 a 3,6 s en LCP para la landing. Son mediciones puntuales, no una garantía de mejora fija.

Persisten oportunidades de optimización de fuentes, CSS e imágenes que no impiden usar el contenido.
El servidor local usa `Cache-Control: no-store` y no comprime respuestas: los avisos de compresión y caché
deben contrastarse con GitHub Pages antes de atribuirlos a producción.
Los resultados locales no reemplazan la revisión del sitio público.

## Bloqueos comprobados

1. `curl -I https://decauciones.com.ar/` no pudo resolver el host.
2. Las consultas A a Google Public DNS para `decauciones.com.ar` y `www.decauciones.com.ar`
   devolvieron `Status: 3` (`NXDOMAIN`). También falló la recuperación HTTPS mediante la herramienta web.
3. GitHub CLI no tiene una sesión autenticada disponible; no se pudo consultar la configuración remota de Pages.
4. No hay una sesión autenticada de Google Search Console disponible para verificar la propiedad,
   enviar el sitemap o inspeccionar las URLs.

## Pasos pendientes para completar DC-11

1. **Dominio y alojamiento.** Revisar la delegación DNS y los registros para GitHub Pages.
   Configurar `decauciones.com.ar` como dominio personalizado en **Settings → Pages** y habilitar
   **Enforce HTTPS** cuando el certificado esté disponible. Configurar también `www` para que Pages
   lo redirija al dominio preferido. Con despliegue por Actions, un archivo `CNAME` por sí solo
   no configura el dominio personalizado.
2. **Publicación.** Publicar el nuevo artefacto `dist/` mediante el workflow del repositorio.
3. **Verificación HTTP real.** Confirmar 200 sin autenticación para las tres URLs canónicas,
   `robots.txt`, `sitemap.xml`, imagen social y favicon; comprobar ausencia de `X-Robots-Tag: noindex`
   y de bloqueos en el HTML servido. Revisar enlaces, consola y recursos sobre producción.
4. **Redirecciones.** Inspeccionar con `curl -I` y `curl -IL` las variantes HTTP, HTTPS con `www`
   y la URL original de Pages. Las variantes deben terminar en el dominio preferido, conservando ruta;
   comprobar 301 donde corresponda. GitHub Pages no admite reglas propias de servidor para redirigir
   `/index.html` a `/`: se usa canonical y todos los enlaces apuntan a `/`.
5. **Rendimiento público.** Repetir Lighthouse o PageSpeed Insights móvil sobre las tres URLs;
   registrar resultados, fecha y cualquier corrección necesaria.
6. **Propiedad en Search Console.** Crear o seleccionar la propiedad de dominio `decauciones.com.ar`.
   Incorporar al DNS el TXT exacto que entregue Google, esperar su propagación y verificar la propiedad.
7. **Sitemap.** Enviar `https://decauciones.com.ar/sitemap.xml` y confirmar que se pueda recuperar.
8. **Inspección.** Inspeccionar cada una de las tres URLs, ejecutar la prueba de URL publicada,
   comprobar rastreo/indexación permitidos y canonical declarado; solicitar indexación cuando corresponda.
   Registrar y resolver bloqueos detectados.
9. **Cierre.** Completar este registro con evidencia pública y resultados de Search Console.
   No es necesario esperar que Google muestre las páginas en sus resultados, pero sí verificar
   que sean indexables y que se hayan enviado correctamente.
