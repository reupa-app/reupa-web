# Co-madrear · de mamá a mamá

Web app (instalable en el celular) para alquilar, prestar, regalar o vender equipos para bebés entre mamás cerca.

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

Hoja de ruta y especificación completas: documentos "Re-UPA – Hoja de ruta y objetivos" y "Re-UPA – Especificación funcional" (nov 2026).

## Pendiente (próximas etapas)
- Login con Google
- Pago dentro de la app (Mercado Pago)
- Puntos de retiro (HOP y/o Pickit) para equipos chicos y medianos, previo acuerdo comercial (Etapa 3)
- Seguro embebido por alquiler con una aseguradora o insurtech, para reducir o reemplazar el depósito (Etapa 3)
- Muro de la Comunidad y agradecimientos
- Dominio propio: comadre.ar (configurado en GitHub Pages, esperando que los DNS respondan)
