# Co-madrear · de mamá a mamá

Web app (instalable en el celular) para alquilar, prestar o regalar equipos para bebés entre mamás cerca.

- Sin instalación ni compilación: HTML, CSS y JavaScript.
- Datos, login y fotos: Supabase (proyecto "Reupa").
- Publicada con GitHub Pages.

## Estructura
- `index.html`: punto de entrada
- `css/app.css`: estilos (verde salvia y coral)
- `js/config.js`: URL y clave pública de Supabase
- `js/api.js`: todo lo que habla con la base de datos
- `js/screens/`: una pantalla por archivo (ingreso, explorar, equipo, publicar, chat, reservas, pedidos, perfil)
- `manifest.webmanifest`, `sw.js`, `icons/`: para instalarla como app

## Pendiente (próximas etapas)
- Código de 6 dígitos por mail con la marca (requiere servicio de mail propio, ej. Resend)
- Login con Google
- Pago dentro de la app (Mercado Pago)
- Muro de la Comunidad y agradecimientos
- Dominio propio (comadrear.com.ar o comadre.ar)
