# DC-11 — Registro de implementación y verificación SEO

Fecha: **20 de octubre de 2026**.

**Estado:** implementación y verificación local completadas. El sitio está publicado en el dominio definitivo
`https://decauciones.com`; queda pendiente publicar la corrección de sus referencias canónicas,
normalizar HTTP y `www`, repetir las pruebas públicas y completar Google Search Console.

## URLs e indexabilidad

| URL canónica | Artefacto local | Producción |
| --- | --- | --- |
| `https://decauciones.com/` | HTTP 200, indexable, canonical propio | HTTP 200; pendiente publicar canonical corregido |
| `https://decauciones.com/politica-de-privacidad.html` | HTTP 200, indexable, canonical propio | HTTP 200; pendiente publicar canonical corregido |
| `https://decauciones.com/terminos-de-uso.html` | HTTP 200, indexable, canonical propio | HTTP 200; pendiente publicar canonical corregido |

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

La dirección `info@decauciones.com` se conserva como canal comercial y coincide con el dominio público.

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

### Lighthouse móvil en producción

Lighthouse **12.8.2**, configuración móvil predeterminada, ejecutado el 21/10/2026 a las 00:07 UTC.

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Landing | 78 | 100 | 100 | 100 | 4,0 s | 0 |
| Política de Privacidad | 90 | 100 | 100 | 100 | 2,9 s | 0 |
| Términos de Uso | 92 | 100 | 100 | 100 | 2,8 s | 0 |

Las tres ejecuciones finalizaron sin advertencias. Estos resultados corresponden al despliegue anterior
a la corrección del dominio canónico y deben repetirse luego de publicar el artefacto actualizado.

## Verificación inicial de producción

1. `https://decauciones.com/` responde HTTP 200 desde GitHub Pages.
2. Las tres páginas, `robots.txt`, `sitemap.xml`, la imagen social y los favicons son públicos.
3. La versión publicada todavía declara el dominio incorrecto `.com.ar` en canonical, Open Graph,
   JSON-LD, `robots.txt` y `sitemap.xml`; el código fuente ya utiliza `https://decauciones.com`.
4. `http://decauciones.com/` responde HTTP 200 y no redirige a HTTPS.
5. `www.decauciones.com` tiene un CNAME correcto hacia `amplivec-technologies.github.io` y GitHub Pages
   responde con una redirección 301 al dominio raíz, pero el certificado presentado todavía no incluye `www`.
6. No se observa una cabecera `X-Robots-Tag` que bloquee la indexación.
7. GitHub CLI no tiene una sesión autenticada disponible para consultar o corregir la configuración remota de Pages.
8. No hay una sesión autenticada de Google Search Console disponible para verificar la propiedad,
   enviar el sitemap o inspeccionar las URLs.

## Pasos pendientes para completar DC-11

1. **Publicación.** Publicar el artefacto corregido mediante el workflow del repositorio.
2. **Dominio y alojamiento.** Activar **Enforce HTTPS** en **Settings → Pages**.
   Esperar o regenerar el certificado de Pages para que incluya `www.decauciones.com`;
   el CNAME y la redirección al dominio raíz ya están configurados.
3. **Verificación HTTP real.** Confirmar 200 sin autenticación para las tres URLs canónicas,
   `robots.txt`, `sitemap.xml`, imagen social y favicon; comprobar ausencia de `X-Robots-Tag: noindex`
   y de bloqueos en el HTML servido. Revisar enlaces, consola y recursos sobre producción.
4. **Redirecciones.** Inspeccionar con `curl -I` y `curl -IL` las variantes HTTP, HTTPS con `www`
   y la URL original de Pages. Las variantes deben terminar en el dominio preferido, conservando ruta;
   comprobar 301 donde corresponda. GitHub Pages no admite reglas propias de servidor para redirigir
   `/index.html` a `/`: se usa canonical y todos los enlaces apuntan a `/`.
5. **Rendimiento público.** Repetir Lighthouse o PageSpeed Insights móvil sobre las tres URLs;
   registrar resultados, fecha y cualquier corrección necesaria.
6. **Propiedad en Search Console.** Crear o seleccionar la propiedad de dominio `decauciones.com`.
   Incorporar al DNS el TXT exacto que entregue Google, esperar su propagación y verificar la propiedad.
7. **Sitemap.** Enviar `https://decauciones.com/sitemap.xml` y confirmar que se pueda recuperar.
8. **Inspección.** Inspeccionar cada una de las tres URLs, ejecutar la prueba de URL publicada,
   comprobar rastreo/indexación permitidos y canonical declarado; solicitar indexación cuando corresponda.
   Registrar y resolver bloqueos detectados.
9. **Cierre.** Completar este registro con evidencia pública y resultados de Search Console.
   No es necesario esperar que Google muestre las páginas en sus resultados, pero sí verificar
   que sean indexables y que se hayan enviado correctamente.
