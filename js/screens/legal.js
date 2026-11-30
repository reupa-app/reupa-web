// Términos y condiciones, política de privacidad y normas de seguridad.
// BORRADOR: revisar con una abogada antes del lanzamiento abierto.
import { esc, icon } from '../ui.js';

const ACTUALIZADO = '30 de noviembre de 2026';
const MAIL = 'hola@comadre.ar';
const TITULAR = 'Aires de Humahuaca SRL, CUIT 30-71620061-9, con domicilio en Ex Ruta 9 s/n, Humahuaca (CP 4630), Provincia de Jujuy';

const mail = `<a href="mailto:${MAIL}">${MAIL}</a>`;

const PAGES = {
  terminos: {
    title: 'Términos y condiciones',
    body: `
      <p class="lead">Bienvenida a Co-madrear, una comunidad para alquilar, prestar, regalar o vender equipos para bebés entre mamás que viven cerca. Al crear tu cuenta aceptás estos términos. Leelos con calma; si algo no te queda claro, escribinos a ${mail}.</p>

      <h2 class="h3">1. Quiénes somos</h2>
      <p>Co-madrear es un servicio de ${TITULAR} (en adelante, "Co-madrear"). Podés contactarnos en ${mail}.</p>

      <h2 class="h3">2. Qué es Co-madrear (y qué no)</h2>
      <p>Co-madrear es un punto de encuentro: te ayuda a encontrar equipos cerca, chatear con otras mamás y llevar registro de las reservas. <strong>No somos dueñas de los equipos, no los revisamos ni intervenimos en la entrega.</strong> Cada acuerdo (alquiler, préstamo, regalo o venta) es entre las dos personas que lo hacen.</p>

      <h2 class="h3">3. Quién puede usarla</h2>
      <ul>
        <li>Personas mayores de 18 años que sean mamás o estén a cargo del cuidado de un bebé o niño pequeño.</li>
        <li>Una sola cuenta por persona, con un mail propio.</li>
        <li>Tenés que dar datos verdaderos y mantenerlos actualizados. Tu cuenta es personal: cuidá el acceso a tu mail.</li>
      </ul>

      <h2 class="h3">4. Publicar un equipo</h2>
      <ul>
        <li>Solo podés publicar equipos que sean tuyos o que tengas derecho a compartir.</li>
        <li>Las fotos y la descripción tienen que mostrar el estado real, incluidos los detalles o fallas.</li>
        <li>No publiques fotos donde se vean caras de chicos ni datos personales.</li>
        <li>No se pueden publicar equipos retirados del mercado por fallas de seguridad, butacas o huevitos que hayan tenido un choque o estén vencidos, medicamentos, leche de fórmula abierta, ni nada ilegal o peligroso.</li>
        <li>En un alquiler, el cobro total nunca puede superar el valor de un equipo nuevo similar. En una venta, el precio tampoco.</li>
        <li>Si vendés un equipo, garantizás que es tuyo, que funciona y que está como lo describiste. Las butacas y huevitos siguen las mismas reglas de seguridad para venderse que para prestarse.</li>
        <li>Podemos pausar o borrar publicaciones que no cumplan estas reglas.</li>
      </ul>

      <h2 class="h3">5. Reservas, pagos y depósitos</h2>
      <ul>
        <li>En esta etapa, <strong>los pagos, las ventas y los depósitos se acuerdan y se hacen directamente entre las dos mamás</strong>, fuera de la app. Co-madrear no recibe ni guarda dinero. En una venta, revisá el equipo antes de pagar.</li>
        <li>La app calcula un precio y un depósito sugeridos según lo que cargó quien publica. Si acuerdan algo distinto, es decisión de ustedes.</li>
        <li>Quien recibe un equipo se compromete a cuidarlo, usarlo según las instrucciones del fabricante y devolverlo en el plazo y estado acordados.</li>
        <li>Si un equipo se daña o se pierde, lo resuelven entre las dos; el depósito sirve para eso. Si no llegan a un acuerdo, podés escribirnos y vamos a tratar de ayudar, pero no somos responsables de cubrir el daño.</li>
        <li><strong>El préstamo y el regalo son siempre gratuitos.</strong> No se puede cobrar nada por un equipo publicado como préstamo o regalo.</li>
        <li>Toda la comunicación se hace por el chat de Co-madrear. No se puede pedir ni compartir teléfono, mail, dirección, redes sociales ni datos bancarios para seguir el acuerdo por fuera de la app.</li>
      </ul>

      <h2 class="h3">6. Comisión</h2>
      <p>Durante la etapa de lanzamiento, usar Co-madrear no tiene costo ni comisión, tampoco en las ventas. Si en el futuro cobramos algo, te vamos a avisar antes y vas a poder decidir si seguís usándola.</p>

      <h2 class="h3">7. Convivencia</h2>
      <p>Esperamos trato respetuoso en el chat, en las reseñas y en los encuentros. No se permite acosar, discriminar, engañar, hacer spam ni usar la app como un comercio: se pueden vender equipos propios usados, no revender ni vender productos nuevos de forma comercial. Las reseñas tienen que ser honestas y sobre una experiencia real.</p>

      <h2 class="h3">8. Suspensión de cuentas</h2>
      <p>Si una cuenta no cumple estos términos o las normas de seguridad, actuamos de forma gradual: primero un aviso, después la pérdida de beneficios (como la insignia Fundadora o Embajadora) y, si se repite, la suspensión. Ante algo grave, que ponga en riesgo a otras mamás o a sus bebés, podemos suspender la cuenta de inmediato. También podés cerrar tu cuenta cuando quieras escribiéndonos a ${mail}.</p>

      <h2 class="h3">9. Responsabilidad</h2>
      <p>Hacemos lo posible para que Co-madrear funcione bien y sea segura, pero no podemos garantizar que esté siempre disponible ni sin errores. Como no revisamos los equipos ni participamos de las entregas, cada usuaria es responsable de lo que publica, de los equipos que entrega o recibe y de los acuerdos que hace. Nada de esto limita los derechos que te da la Ley de Defensa del Consumidor (Ley 24.240).</p>

      <h2 class="h3">10. Cambios</h2>
      <p>Si cambiamos estos términos, te lo vamos a avisar en la app o por mail antes de que entren en vigencia.</p>

      <h2 class="h3">11. Ley y jurisdicción</h2>
      <p>Estos términos se rigen por las leyes de la República Argentina. Ante cualquier conflicto, son competentes los tribunales ordinarios de la Ciudad Autónoma de Buenos Aires, sin perjuicio de los derechos que la ley te reconoce como consumidora.</p>`
  },

  privacidad: {
    title: 'Política de privacidad',
    body: `
      <p class="lead">Cuidamos tus datos como cuidamos a nuestros hijos. Acá te contamos qué datos usamos, para qué y qué derechos tenés.</p>

      <h2 class="h3">1. Responsable</h2>
      <p>El responsable de tus datos es ${TITULAR}. Contacto: ${mail}.</p>

      <h2 class="h3">2. Qué datos usamos</h2>
      <ul>
        <li><strong>Tu mail y tu contraseña</strong>, para crear tu cuenta e ingresar. La contraseña se guarda cifrada: nadie de Co-madrear puede verla. Por mail te mandamos un código solo para crear la cuenta o recuperar la contraseña.</li>
        <li><strong>Tu nombre visible y tu barrio</strong>, que ven las otras mamás.</li>
        <li><strong>Tu ubicación</strong>: la del celular, si nos das permiso, o el centro de tu barrio. La usamos solo para calcular distancias. Las demás ven tu barrio y una distancia aproximada, <strong>nunca tu dirección</strong>.</li>
        <li><strong>Lo que publicás</strong>: fotos, descripciones y precios de tus equipos, y tus pedidos.</li>
        <li><strong>Tu actividad</strong>: mensajes del chat, reservas y reseñas.</li>
      </ul>
      <p>No te pedimos DNI, teléfono, dirección ni datos de tarjetas.</p>

      <h2 class="h3">3. Para qué los usamos</h2>
      <ul>
        <li>Para que la app funcione: mostrarte equipos cerca, conectar con otras mamás, guardar tus reservas y mensajes.</li>
        <li>Para cuidar a la comunidad: prevenir fraudes, revisar denuncias y hacer cumplir las normas.</li>
        <li>Para avisarte cosas importantes de tu cuenta o de cambios en la app.</li>
      </ul>
      <p><strong>No vendemos ni alquilamos tus datos</strong>, y no los usamos para publicidad de terceros.</p>
      <p>Con la información de las reservas (por ejemplo, cuánto dura un modelo de cochecito o cómo lo califican quienes lo usaron) armamos <strong>estadísticas anónimas y agregadas</strong>, que no permiten identificar a nadie. Las usamos para mostrar el impacto de la comunidad y la calidad de los equipos, y más adelante podríamos compartirlas con marcas o aseguradoras.</p>

      <h2 class="h3">4. Quién más los ve</h2>
      <ul>
        <li><strong>Otras mamás</strong> ven tu nombre visible, tu barrio, la distancia aproximada, tus publicaciones y tus reseñas. Tus mensajes solo los ve la persona con la que chateás.</li>
        <li><strong>Proveedores que nos ayudan a funcionar</strong>: Supabase (base de datos, ingreso y fotos), GitHub (donde está publicada la app) y el servicio que envía los mails. Guardan los datos por cuenta nuestra y no pueden usarlos para otra cosa. Algunos de estos servidores pueden estar fuera de Argentina.</li>
        <li><strong>Autoridades</strong>, solo si una ley o un juez nos lo exige.</li>
      </ul>

      <h2 class="h3">5. Cuánto tiempo los guardamos</h2>
      <p>Mientras tengas tu cuenta. Si la cerrás, borramos tus datos o los anonimizamos, salvo lo que la ley nos obligue a conservar o lo necesario para resolver un reclamo pendiente.</p>

      <h2 class="h3">6. Tus derechos</h2>
      <p>Podés pedir en cualquier momento <strong>ver, corregir, actualizar o borrar</strong> tus datos escribiendo a ${mail}. Tu nombre y tu barrio también los podés cambiar desde tu perfil. Te respondemos dentro de los plazos de la Ley 25.326 de Protección de Datos Personales: 10 días corridos para darte acceso y 5 días hábiles para corregir o borrar.</p>
      <p class="small">El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326. La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.</p>

      <h2 class="h3">7. Seguridad</h2>
      <p>Usamos conexiones cifradas y reglas de acceso para que cada mamá vea solo lo que le corresponde. Ningún sistema es 100% infalible: si notás algo raro en tu cuenta, avisanos enseguida.</p>

      <h2 class="h3">8. Chicos</h2>
      <p>Co-madrear es para personas adultas. No juntamos datos de chicos y pedimos que no se publiquen fotos donde se vean sus caras.</p>

      <h2 class="h3">9. Cambios</h2>
      <p>Si cambiamos esta política, te avisamos en la app o por mail.</p>`
  },

  normas: {
    title: 'Normas de seguridad',
    body: `
      <p class="lead">Co-madrear funciona porque nos cuidamos entre todas. Estas normas son para tu seguridad, la de tu bebé y la de la comunidad.</p>

      <h2 class="h3">Al encontrarte</h2>
      <ul>
        <li>Coordiná todo por el chat de Co-madrear, así queda registro.</li>
        <li>Encuéntrense en un lugar público y concurrido, de día si es posible: una plaza, un café, la puerta de un supermercado.</li>
        <li>Si podés, contale a alguien de confianza dónde y con quién te vas a encontrar.</li>
        <li>No compartas tu dirección, tu teléfono ni datos bancarios por el chat. Si alguien insiste, desconfiá.</li>
      </ul>

      <h2 class="h3">Antes de usar un equipo</h2>
      <ul>
        <li>Revisalo con calma antes de llevártelo: que esté completo, que trabe bien, que no tenga partes rotas, flojas o filosas.</li>
        <li>Si tiene manual, pedilo o buscalo en internet, y seguí las instrucciones del fabricante.</li>
        <li>Lavá o desinfectá lo que vaya a estar en contacto con tu bebé.</li>
        <li><strong>Butacas y huevitos para el auto:</strong> no uses ni compartas uno que haya estado en un choque, que esté vencido (miralo en la etiqueta) o al que le falten piezas o el manual. Ante la duda, no lo uses.</li>
        <li><strong>Cunas y practicunas:</strong> sin piezas sueltas y con el colchón del tamaño justo, sin huecos.</li>
      </ul>

      <h2 class="h3">Al publicar</h2>
      <ul>
        <li>Mostrá el estado real del equipo, con sus detalles.</li>
        <li>No publiques fotos donde se vean caras de chicos.</li>
        <li>No publiques equipos retirados del mercado, vencidos o que no usarías con tu propio bebé.</li>
      </ul>

      <h2 class="h3">Pagos y depósitos</h2>
      <ul>
        <li>Por ahora se acuerdan entre ustedes. Dejen por escrito en el chat el monto, el depósito y la fecha de devolución.</li>
        <li>No pagues nada por adelantado a alguien que no conocés antes de ver el equipo.</li>
      </ul>

      <h2 class="h3">Si algo sale mal</h2>
      <p>Si alguien te hace sentir incómoda, te pide datos que no corresponden o no cumple lo acordado, escribinos a ${mail} con el nombre de la usuaria y lo que pasó. Si estás en peligro, llamá al 911.</p>`
  }
};

export async function page(ctx, which) {
  const p = PAGES[which];
  const others = Object.entries(PAGES).filter(([k]) => k !== which);
  const html = `<main class="screen full legal">
    <div class="row"><button class="round" id="back" aria-label="Volver">${icon('back')}</button><h1 class="h1">${esc(p.title)}</h1></div>
    <p class="small">Última actualización: ${ACTUALIZADO}</p>
    ${p.body}
    <div class="stack" style="gap:0;margin-top:8px">${others.map(([k, o]) => `<a class="link" href="#/legal/${k}">${esc(o.title)}</a>`).join('')}</div>
  </main>`;
  const mount = (r) => {
    r.querySelector('#back').onclick = () => (history.length > 1 ? history.back() : ctx.go('/explorar'));
  };
  return { html, mount, chrome: 'none' };
}
