# deCauciones

&nbsp;
Landing page y cotizador web de seguros de caución para alquileres residenciales.

## Funcionalidades principales

- Cotización de seguros de caución para alquiler.
- Presentación del resultado de la cotización.
- Comparación de pago de contado con descuento y tarjeta en hasta 12 cuotas.
- Paso voluntario “Me interesa” con formulario de datos personales.
- Información sobre las principales coberturas.
- Presentación de las alternativas de cobertura disponibles.
- Explicación simplificada del funcionamiento de la caución.
- Información diferenciada para inquilinos, propietarios e intermediarios.
- Sección y formulario específicos para inmobiliarias y profesionales.
- Preguntas frecuentes.
- Diseño responsive para dispositivos móviles, tablets y escritorio.
- Identidad visual, recursos fotográficos y navegación móvil accesible.
- Política de Privacidad y Términos de Uso con URLs independientes y enlaces en el footer compartido.
- Botón flotante de WhatsApp en todas las páginas.

## Alcance actual

&nbsp;
El cotizador calcula localmente el costo total de la caución: alquiler mensual × factor de vigencia
(0,66 para 12 meses, 1,30 para 24 meses y 1,98 para 36 meses). Estos factores incluyen todos los conceptos de la caución.
El formulario solicita alquiler mensual, duración del contrato, provincia y cantidad de ambientes.
Las expensas mensuales son opcionales y se consideran iguales a cero cuando el campo queda vacío.

&nbsp;
Debajo del costo base se muestra el pago de contado con un 15% de descuento sin tope
por transferencia, billetera virtual o efectivo, la alternativa de hasta 12 cuotas sin interés
con tarjeta de crédito de Banco Hipotecario, sujeta a las condiciones vigentes, y la financiación
en hasta 12 cuotas con interés con tarjeta de crédito de cualquier banco.
El descuento se aplica sobre el costo total de la caución, sin modificar la fórmula base.
Los importes se calculan en centavos con `BigInt`, sin tope comercial de monto, y se redondean al centavo más cercano.

&nbsp;
Expensas, provincia y ambientes se solicitan en el formulario y se mantienen en memoria junto con la cotización.
El servicio de envío los adjunta a la consulta del interesado al enviar sus datos de contacto.
Estos datos no modifican el costo de la caución ni el descuento.
Las categorías de ambientes son 1, 2, 3, 4 y 5 o más, sin un máximo de cantidad.
Los seguros de incendio y hogar integral son opcionales y sus precios no se suman a esta cotización.

&nbsp;
Las reglas del cotizador se basan en la documentación y especificaciones comerciales proporcionadas para el proyecto.
Las fórmulas, coeficientes, coberturas y demás parámetros susceptibles de modificación deben mantenerse centralizados y evitar duplicarse entre componentes.
No existe simulación de aprobación crediticia o contratación.
El CTA “Me interesa” permite completar nombre y apellido, celular y email luego de conocer el precio.
El formulario profesional solicita los mismos datos de contacto.
El DNI/CUIT es opcional en ambos formularios.
Ambos formularios envían las consultas a Formspree mediante POST, con sus endpoints declarados
en los atributos `action` de `index.html`. JavaScript obtiene cada URL mediante `form.action`.
El envío requiere marcar “Leí los términos de uso y políticas de privacidad”, con enlaces a ambos documentos.
Los datos se transmiten únicamente al enviar el formulario y no se guardan en el almacenamiento local del navegador.

## Arquitectura e integración

- HTML semántico con navbar, footer, diálogo y WhatsApp mantenidos como partials compartidos.
  El build los incorpora al HTML de cada página antes de minificar: navegación y documentos legales
  son descubribles sin JavaScript. `data-include` se utiliza únicamente al servir las fuentes en desarrollo.
- Tokens centralizados en `css/variables.css`; estilos globales, de cotización y de consultas separados.
- Inicialización de navegación y partials de las páginas legales en `js/site.js`, sin cargar el cotizador ni modificar la inicialización de la landing.
- Cálculo y validación de la caución independientes del DOM.
- Validación y servicio de consultas separados en `js/lead-validation.js` y `js/lead-service.js`.
- Configuración de consultas en `js/config/leads.js`, sin credenciales en el frontend.
- Formspree es el proveedor definido para recibir formularios, almacenar las solicitudes y remitir notificaciones a la casilla receptora.
  Los datos de contacto y de cotización se envían como campos planos con nombres y valores legibles en español:
  importes en pesos argentinos, duración en meses y nombre completo de la provincia.
  Se conserva el campo especial `email` para que Carolina pueda responder directamente al interesado desde la notificación.
- No existe backend, API, CRM ni base de datos propios para recibir formularios, ni backups o logs de backend
  administrados por Amplivec. La infraestructura y los registros técnicos de los proveedores son externos.
- Identidad de marca y fotografías en `img/brand` e `img/content`, con iconografía SVG propia en
  `img/icons.svg` y colores tomados de CSS.
- Creato Display se sirve localmente desde `fonts/`; Libre Baskerville se carga desde Google Fonts.
- El enlace oficial de WhatsApp se mantiene en `partials/whatsapp.html`.
  Su ícono usa la clase `bi bi-whatsapp` de Bootstrap Icons 1.10.5, cuya hoja de estilos y fuente
  se cargan desde jsDelivr en las tres páginas.
  El botón fijo usa estilos y tokens compartidos: 48 px con margen de 16 px en mobile y 56 px con
  margen de 24 px desde 640 px, más las áreas seguras del dispositivo. El footer reserva espacio
  inferior para que sus enlaces queden accesibles; el botón no ocupa espacio en el flujo del documento.

## Skills de Amplivec

`.opencode` incorpora como submódulo Git las skills compartidas de
[Amplivec Technologies](https://github.com/Amplivec-Technologies/amplivec-skills).
El repositorio principal conserva en `.gitmodules` la URL del submódulo y fija la versión utilizada;
los archivos de las skills no se duplican manualmente en deCauciones.

Para una clonación nueva:

```bash
git clone --recurse-submodules <repositorio>
```

Para inicializar las skills en un repositorio ya clonado o recuperar la versión fijada después de actualizarlo:

```bash
git submodule update --init --recursive
```

Los estándares aplicables se encuentran en `.opencode/skills`. En este proyecto se utilizan como referencia
principalmente las convenciones de codificación para HTML, CSS y JavaScript, preservando la arquitectura estática,
el comportamiento funcional y la identidad visual existentes.

## Setup

&nbsp;
El proyecto es una web estática, pero debe ejecutarse mediante un servidor local debido al funcionamiento de sus scripts JavaScript. Desde el directorio raíz del proyecto, ejecutar:

```bash
python3 -m http.server
```

&nbsp;
El sitio estará disponible en:

```text
http://localhost:8000
```

&nbsp;
También es posible acceder desde otro dispositivo conectado a la misma red reemplazando `IP` por la dirección IP local del equipo:

```text
http://IP:8000
```

## Documentación legal para usuarios

- [Política de Privacidad](./politica-de-privacidad.html).
- [Términos y Condiciones de Uso](./terminos-de-uso.html).

Los documentos contienen las identificaciones y condiciones completas, sin campos por completar
ni avisos visibles de borrador. Indican **Última actualización: 4 de octubre de 2026** y establecen
que la versión resultará aplicable desde su publicación en el sitio. Su presencia en el repositorio
no acredita su publicación ni una aprobación jurídica posterior.

Comparten navbar, footer, tokens y estilos generales; `css/legal.css` define el layout documental.
El footer muestra centrados el copyright con enlace a Amplivec Technologies, los Términos de Uso
y la Política de Privacidad, separados por `|`. Las tres páginas permiten la indexación y declaran
su URL canónica en `https://decauciones.com`.

### Operación, datos y accesos

- **Carolina Bessiere** opera deCauciones como Productora Asesora de Seguros, matrícula SSN N.º 83491,
  y es la responsable del tratamiento. El contacto general y de privacidad es `info@decauciones.com`.
- La cotización es preliminar e informativa. La web no realiza evaluación crediticia, suscripción,
  firma contractual, cobro ni emisión; esas etapas pertenecen al circuito posterior de la aseguradora.
- El cálculo local se distingue del envío de datos personales. Formspree es el proveedor definido
  para los envíos, con infraestructura en AWS en Estados Unidos, según la Política de Privacidad.
- **Maximiliano Malvicino**, bajo su marca comercial **Amplivec Technologies**, tiene el acceso
  de administración a la cuenta de Formspree. Esa función permite consultar las solicitudes almacenadas
  y se ejerce por cuenta de Carolina, bajo sus instrucciones y con deber de confidencialidad.
- **Carolina accede a la casilla receptora de los correos**, no a la cuenta de Formspree.
  Atiende las solicitudes de los titulares y coordina con Maximiliano las actuaciones técnicas necesarias.
- La conservación se limita al tiempo necesario para atender la consulta y gestionar la solicitud,
  con eliminación cuando los datos dejen de ser necesarios, salvo obligación legal de conservación.
  No se establece un plazo fijo de 30 días ni un sistema automático de eliminación.
- La política contempla acceso dentro de 10 días corridos y rectificación, actualización o supresión
  dentro de 5 días hábiles, con las excepciones legales aplicables y el canal de reclamo ante la AAIP.
- Los datos no se utilizan para marketing, newsletters ni campañas promocionales. El contacto por
  WhatsApp o email se limita a continuar la consulta solicitada.

### Configuración y mantenimiento documental

`js/config/leads.js` define el tiempo máximo de espera de la solicitud y las reglas de validación.
Si cambia un endpoint, debe actualizarse el atributo `action` del formulario correspondiente en `index.html`;
las URLs no se duplican en la configuración de JavaScript.
El texto de consentimiento y los enlaces a `terminos-de-uso.html` y `politica-de-privacidad.html`
se definen en el HTML de cada formulario; la validación exige marcar el checkbox antes de enviar.

Las futuras revisiones deben reflejar los cambios efectivos en la recepción, los accesos,
los proveedores y el tratamiento de datos, indicando su fecha y comunicando los cambios relevantes.
Las definiciones comerciales y legales corresponden a Carolina; Maximiliano realiza las tareas
técnicas que se le encarguen dentro del alcance documentado.

`LICENSE.md` regula la licencia del código y distingue los derechos sobre recursos visuales
y componentes de terceros. No se enlaza desde la web. Su inclusión en un alojamiento estático,
si se publica el repositorio completo, depende de la configuración de despliegue.

## SEO y publicación

La landing y los dos documentos legales tienen títulos y descripciones propios, `lang="es-AR"`,
canonical, Open Graph y Twitter/X Card. La tarjeta `summary` reutiliza los metadatos Open Graph
y la fotografía cuadrada de 1200 × 1200 px. La landing identifica la marca y el sitio mediante JSON-LD.
Los enlaces internos relativos resuelven a las mismas rutas canónicas; la landing se enlaza como `./`,
sin utilizar la variante `index.html`.

`robots.txt` permite el rastreo e informa `https://decauciones.com/sitemap.xml`.
El sitemap contiene exclusivamente la landing, Política de Privacidad y Términos de Uso.
Ambos archivos forman parte de la lista de publicación en `scripts/build-config.mjs`.
Los partials se integran durante el build y no se publican como páginas independientes.

Para generar y verificar el artefacto:

```bash
npm ci
npm run verify
npm run preview
```

`npm run verify` valida las fuentes, genera `dist/` y revisa los archivos públicos, enlaces internos
y anclas, metadatos SEO, indexabilidad, estructura de encabezados y enlaces legales sin JavaScript.
También valida la correspondencia del sitemap con las URLs canónicas. El workflow de GitHub Pages
publica exclusivamente `dist/`; servir las fuentes directamente no reproduce el HTML prerenderizado.

El dominio personalizado y **Enforce HTTPS** se configuran en **Settings → Pages**, junto con el DNS
del proveedor. Los HTML no pueden imponer redirecciones HTTP 301 ni configurar certificados.
El registro de pruebas y los pasos para completar producción y Search Console están en [SEO.md](./SEO.md).

## Licencia y propiedad intelectual

&nbsp;
El software es **propietario**. **Maximiliano Malvicino**, actuando comercialmente bajo la marca
**Amplivec Technologies**, es titular de los derechos patrimoniales sobre el código desarrollado
específicamente por él para deCauciones. Amplivec Technologies no es una persona jurídica independiente.

&nbsp;
La licenciataria es **Carolina Bessiere** para el proyecto **deCauciones**. Una vez cumplidas las condiciones
comerciales acordadas, adquiere una licencia **no exclusiva, perpetua, irrevocable, mundial y sin regalías
adicionales posteriores**. Permite uso, operación comercial, despliegue, hosting, copia, backup, migración,
modificación, adaptación, ampliación y mantenimiento, directamente o mediante terceros contratados.
No autoriza vender el código como producto independiente, sublicenciarlo como plataforma genérica
ni redistribuirlo comercialmente fuera de deCauciones.

&nbsp;
No hubo un contrato formal firmado para el desarrollo. [LICENSE.md](./LICENSE.md) es autosuficiente
respecto de las partes, la titularidad y el alcance de la licencia; su inclusión no acredita
el cumplimiento de las condiciones comerciales ni transfiere la titularidad del código.

&nbsp;
Los recursos visuales originales de **Macarena Fernández / Pivota** conservan su titularidad,
con autorización permanente de uso, reproducción, publicación, adaptación, modificación y explotación
dentro de deCauciones. Esa autorización es distinta de la licencia del código y no constituye una cesión general.

&nbsp;
Las tipografías y los demás componentes de terceros conservan sus derechos, licencias y atribuciones.
La implementación utiliza Creato Display bajo la SIL Open Font License 1.1 y Libre Baskerville desde
Google Fonts. El alcance completo de los permisos y límites se encuentra en [LICENSE.md](./LICENSE.md).
