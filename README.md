# Co-madrear · de mamá a mamá

Web app (instalable en el celular) para alquilar, prestar o regalar equipos para bebés entre mamás cerca.

- Sin instalación ni compilación: HTML, CSS y JavaScript.
- Datos, login y fotos: Supabase (proyecto "Reupa").
- Ingreso con código por mail, enviado desde hola@comadre.ar.
- Publicada con GitHub Pages.

## Estructura
- `index.html`: punto de entrada
- `css/app.css`: estilos (verde salvia y coral)
- `js/config.js`: URL y clave pública de Supabase
- `js/api.js`: todo lo que habla con la base de datos
- `js/screens/`: una pantalla por archivo (ingreso, explorar, equipo, publicar, chat, reservas, pedidos, perfil)
- `manifest.webmanifest`, `sw.js`, `icons/`: para instalarla como app

## Pendiente (próximas etapas)
- Login con Google
- Pago dentro de la app (Mercado Pago)
- Puntos HOP: dejar y retirar equipos en puntos de retiro, sin encontrarse en persona
- Seguro embebido: cobertura por daño o robo del equipo incluida en cada reserva
- Muro de la Comunidad y agradecimientos
- Dominio propio: comadre.ar (configurado en GitHub Pages, esperando que los DNS respondan)
