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
- Recursos visuales provisionales reemplazables y navegación móvil accesible.

## Alcance actual

&nbsp;
El cotizador calcula localmente el costo total de la caución: alquiler mensual × factor de vigencia
(0,66 para 12 meses, 1,30 para 24 meses y 1,98 para 36 meses). Estos factores incluyen todos los conceptos de la caución.
El formulario solicita alquiler mensual, expensas mensuales, duración del contrato, provincia y cantidad de ambientes.

&nbsp;
Debajo del costo base se muestran las modalidades de pago con un 15% de descuento sin tope:
transferencia/billetera virtual y efectivo mediante redes como Pago Fácil y Rapipago.
El descuento se aplica sobre el costo total de la caución, sin modificar la fórmula base.
Los importes se calculan en centavos con `BigInt`, sin tope comercial de monto, y se redondean al centavo más cercano.

&nbsp;
Expensas, provincia y ambientes se recopilan en el formulario y se muestran en el resumen para las etapas posteriores del proceso de emisión.
Estos datos no modifican el costo de la caución ni el descuento.
Las categorías de ambientes son 1, 2, 3, 4 y 5 o más, sin un máximo de cantidad.
Los seguros de incendio y hogar integral son opcionales y sus precios no se suman a esta cotización.

&nbsp;
Las reglas del cotizador se basan en la documentación y especificaciones comerciales proporcionadas para el proyecto.
Las fórmulas, coeficientes, coberturas y demás parámetros susceptibles de modificación deben mantenerse centralizados y evitar duplicarse entre componentes.
No existe simulación de aprobación crediticia o contratación.
El CTA “Me interesa” permite completar nombre y apellido, DNI, celular y email luego de conocer el precio.
El formulario profesional solicita nombre y apellido, celular y email.
Actualmente los envíos están deshabilitados: no hay endpoint ni configuración de privacidad aprobada.
La interfaz explica este estado y no persiste ni transmite los datos ingresados.

## Arquitectura e integración

- HTML semántico con `navbar.html` y `footer.html` como partials cargados mediante `data-include`.
- Tokens centralizados en `css/variables.css`; estilos globales, de cotización y de consultas separados.
- Cálculo y validación de la caución independientes del DOM.
- Validación y servicio de consultas separados en `js/lead-validation.js` y `js/lead-service.js`.
- Configuración de consultas en `js/config/leads.js`, sin credenciales en el frontend.
- Iconografía SVG propia en `img/icons.svg`, con colores tomados de CSS.

Ver [decisiones de UX](docs/ux-redesign.md), [integración de consultas](docs/lead-integration.md),
[recursos para la diseñadora](docs/visual-assets.md) y [verificaciones realizadas](docs/validation.md).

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

## Licencia y propiedad intelectual

&nbsp;
Este proyecto es software propietario y su código fuente no se distribuye bajo una licencia de código abierto.

&nbsp;
**deCauciones** cuenta con una licencia perpetua, irrevocable, mundial y libre de regalías adicionales para utilizar, ejecutar, alojar, mantener, modificar, adaptar y continuar desarrollando el software entregado, ya sea directamente o mediante terceros, de acuerdo con los términos establecidos entre las partes.

&nbsp;
La concesión de esta licencia no implica la transferencia de la titularidad de los derechos de propiedad intelectual, que permanecen en sus respectivos titulares.

&nbsp;
Los componentes, bibliotecas y demás recursos pertenecientes a terceros se encuentran sujetos a sus propias licencias y condiciones de uso.

&nbsp;
Para conocer el alcance completo de la licencia aplicable al código fuente, consultar el archivo [LICENSE.md](./LICENSE.md).
