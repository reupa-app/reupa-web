# Co-madrear · contexto del proyecto

Leer esto al empezar cada sesión. Resume lo decidido en los documentos de la dueña del proyecto
("Hoja de ruta y objetivos", "Especificación funcional para el desarrollador" y el prototipo de pantallas, nov 2026).

## Cómo trabajamos
- La dueña del proyecto no programa: Claude desarrolla, ella prueba y aprueba. Muchas veces trabaja desde el celular.
- Hablarle en español rioplatense, con pasos cortos y concretos. Pedir capturas cuando algo no se ve igual.
- Los cambios van a una rama y se proponen con un pull request; ella lo fusiona desde la app de GitHub.
- La app se publica sola con GitHub Pages al fusionar en `main`. Dominio: comadre.ar (también comadrear.com.ar).
- Claude no tiene acceso directo a Supabase: los cambios de base de datos se entregan como un script SQL para pegar en el editor SQL de Supabase.

## Producto
- **Nombre:** Co-madrear ("de mamá a mamá"). Antes se llamaba **Re-UPA**; los documentos y el prototipo todavía dicen Re-UPA. El proyecto de Supabase se llama "Reupa".
- Marketplace circular de equipos para bebés entre mamás: **alquiler, préstamo o regalo**. Sin stock propio.
- Lanzamiento en CABA; expansión posterior a otras ciudades y a España (prever multi-país, moneda e idioma).
- Colores verde salvia y coral. Frases: "de mamá a mamá" y "Un planeta para nuestros hijos".
- Mail de la marca: hola@comadre.ar (envía el código de ingreso).

## Reglas clave del producto
- **Tope del alquiler:** el total nunca supera el valor de un equipo nuevo similar.
- **Préstamo y regalo siempre gratis.** La comisión (cuando se active) es solo para alquileres y la paga quien alquila ("Protección Co-madrear").
- **Fundadoras:** las primeras 500 proveedoras, sin comisión. **Embajadoras** de barrio: comisión 0% de por vida.
- **Depósito caucional:** 30–50% del valor nuevo; 100% para alto valor o usuarias sin reseñas (configurable).
- **Privacidad:** nunca mostrar teléfono, mail, dirección, apellido completo ni redes. Todo por el chat interno, que debe ocultar datos de contacto y de pago.
- **Butacas:** fecha de fabricación y declaración de no choques obligatorias; avisar si están vencidas.
- Sanciones graduales: aviso → pérdida de beneficios → suspensión. Nunca sanciones automáticas.
- Comunidad ("la tribu"): pedidos, muro de agradecimientos, contador de impacto (CO2 y residuos, siempre "estimados", sin greenwashing).
- Contenidos solo sobre el uso práctico de los equipos: nada de salud ni crianza.

## Hoja de ruta
| Etapa | Período | Meta |
|---|---|---|
| 0. Preparación | dic 2026 – feb 2027 | Prototipo validado con ≥10 mamás, bases legales, cuentas creadas |
| 1. MVP y beta | mar – may 2027 | 30 mamás de prueba, pagos y depósito con Mercado Pago, checklist con fotos |
| 2. Lanzamiento CABA | jun – sep 2027 | 500 Fundadoras, Embajadoras, panel de administración |
| 3. Validación y monetización | oct 2027 – mar 2028 | Comisión, puntos de retiro HOP/Pickit, seguro embebido, venta e intercambio, padrinazgo |
| 4. Expansión | desde abr 2028 | Córdoba, Rosario, piloto en España, Índice de calidad |

Antes de publicar pagos y depósitos: revisión de seguridad por un desarrollador humano.

## Estado actual (29 nov 2026)
Hecho: ingreso con código por mail, explorar con tarjetas y filtros (categoría, modalidad, distancia),
detalle con tope y depósito, publicar (mín. 3 fotos), chat, reservas con estados y reseñas, pedidos,
perfil con números, textos legales (borrador, faltan datos del titular).

Pendiente del prototipo/MVP, en orden sugerido:
1. Necesitan cambios en Supabase: características por tipo de equipo ("Lo que ofrece este equipo"),
   pestaña Comunidad (impacto, Embajadora, muro de agradecimientos, padrinazgo "próximamente"),
   campos de butacas, marca/modelo/rango de edad, botón de reportar y bloquear.
   Pedidos: poder elegir varias modalidades (no varias categorías); marcar las tres = "cualquiera", así que se quita ese botón.
2. Servicios externos: Mercado Pago (pago y depósito retenido), verificación por SMS e identidad.
3. Checklist con fotos, recordatorios, reseñas separadas de proveedora y equipo, historial del equipo, panel de administración.

## Código
- HTML, CSS y JavaScript sin compilación. Entrada `index.html`, rutas por hash en `js/app.js`.
- `js/api.js`: todo el acceso a Supabase. `js/screens/`: una pantalla por archivo. `css/app.css`: estilos.
