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
- Marketplace circular de equipos para bebés entre mamás: **alquiler, préstamo, regalo o venta**. Sin stock propio.
  La venta se adelantó de la Etapa 3 a la prueba de la Etapa 0 (30/11/2026): fue el primer pedido de las probadoras.
  Precio de venta ≤ valor nuevo, sin comisión ni depósito; al finalizar una venta o un regalo, el equipo se despublica solo.
- Lanzamiento en CABA y Gran Buenos Aires (lista de barrios y localidades en `js/constants.js`, agrupada por zona).
  Desde el 2/12/2026 también se prueba en Jujuy (zona "Jujuy": barrios de San Salvador y localidades principales);
  expansión posterior a otras ciudades y a España (prever multi-país, moneda e idioma).
- Colores verde salvia y coral. Frases: "de mamá a mamá" y "Un planeta para nuestros hijos".
- Mail de la marca: hola@comadre.ar (envía el código para crear la cuenta o recuperar la contraseña).
- Ingreso: mail + contraseña. El código por mail (signInWithOtp, plantilla "Magic Link" con {{ .Token }}) se usa solo al crear la cuenta
  y en "Olvidé mi contraseña"; después se pide elegir contraseña (flag en localStorage, pantalla Auth.elegirPassword).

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
| 3. Validación y monetización | oct 2027 – mar 2028 | Comisión, puntos de retiro HOP/Pickit, seguro embebido, intercambio, padrinazgo |
| 4. Expansión | desde abr 2028 | Córdoba, Rosario, piloto en España, Índice de calidad |

Antes de publicar pagos y depósitos: revisión de seguridad por un desarrollador humano.

## Estado actual (30 nov 2026)
Hecho: guía "Primero, instalá la app" antes de ingresar (solo celular sin instalar; pasos iPhone/Android, botón Instalar en Android, aviso si la abren desde una red social, "Seguir en el navegador" la oculta; también en Perfil › Instalar la app; 28/12/2026), Explorar muestra por defecto todo lo publicado (opción "Todas las distancias", ordenado por cercanía; 16/12/2026, porque hay pocas publicaciones; también muestra primero los equipos propios no pausados, marcados "Tuyo" y con botón de editar en lugar de "Me interesa"), venta de equipos, ingreso con mail y contraseña (código solo al registrarse o recuperar), explorar con tarjetas y filtros (categoría, modalidad, distancia) y banner de impacto,
detalle con tope, depósito y "Lo que ofrece este equipo", publicar (mín. 3 fotos, guía de fotos, marca, modelo, edad,
características, datos de butacas), chat con filtro de contacto, reservas con estados y reseñas, agradecimientos,
pestaña Comunidad (impacto, Embajadora, muro, padrinazgo "próximamente"), pedidos con varias modalidades,
reportar y bloquear, perfil con números, textos legales (borrador; titular Aires de Humahuaca SRL).

Pendiente, en orden sugerido:
1. Servicios externos: Mercado Pago (pago y depósito retenido), verificación por SMS e identidad.
2. Checklist con fotos, recordatorios, reseñas separadas de proveedora y equipo, historial del equipo, panel de administración
   (hoy los reportes se revisan y las Embajadoras se asignan a mano desde el Table Editor de Supabase).
3. (Hecho para la dueña: panel "Tu prueba" arriba de Explorar, solo para perfiles con profiles.admin = true,
   vía la función numeros_prueba().) Contador público de mamás registradas en la pestaña Comunidad ("Ya somos N mamás"): la dueña lo quiere más adelante,
   cuando los números sean más grandes (Etapa 1 o 2). Para la prueba usa una consulta guardada en Supabase.
4. Impacto ambiental (CO2 y residuos) con huellas de referencia por categoría y página de metodología.

## Código
- HTML, CSS y JavaScript sin compilación. Entrada `index.html`, rutas por hash en `js/app.js`.
- `supabase/`: scripts SQL ya aplicados, en orden de fecha. Probarlos antes en un Postgres local con una réplica del esquema.
- `js/api.js`: todo el acceso a Supabase. `js/screens/`: una pantalla por archivo. `css/app.css`: estilos.
