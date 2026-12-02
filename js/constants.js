// Categorías, estados y barrios usados en toda la app.

export const CATEGORIAS = [
  ['cochecito', 'Cochecito'], ['huevito', 'Huevito'], ['butaca', 'Butaca'],
  ['moises', 'Moisés'], ['cuna', 'Cuna'], ['practicuna', 'Practicuna'],
  ['silla_comer', 'Silla de comer'], ['portabebe', 'Portabebé'], ['banera', 'Bañera'],
  ['andador', 'Andador'], ['mecedora', 'Mecedora'], ['juguetes', 'Juguetes'],
  ['ropa', 'Ropa'], ['otro', 'Otro']
];

export const CATEGORIAS_PEDIDO = [
  ['cochecito', 'Cochecito'], ['butaca', 'Butaca'], ['cuna', 'Cuna'],
  ['silla_comer', 'Silla de comer'], ['banera', 'Bañera'], ['corralito', 'Corralito'],
  ['portabebe', 'Portabebé'], ['ropa', 'Ropa'], ['juguetes', 'Juguetes'], ['otro', 'Otro']
];

export const ESTADOS_EQUIPO = [
  ['nuevo', 'Nuevo'], ['como_nuevo', 'Como nuevo'],
  ['buen_estado', 'Buen estado'], ['con_detalles', 'Con detalles']
];

export const MODALIDADES = [
  ['alquiler', 'Alquiler'], ['prestamo', 'Préstamo'], ['regalo', 'Regalo'], ['venta', 'Venta']
];

export const ESTADOS_RESERVA = {
  pendiente: 'Pendiente', aceptada: 'Confirmada', rechazada: 'Rechazada',
  en_curso: 'En curso', finalizada: 'Finalizada', cancelada: 'Cancelada'
};

// Barrios y localidades para quien no quiere compartir la ubicación del celular.
// [nombre, lat, lng, zona]. Coordenadas aproximadas del centro de cada lugar.
// El nombre se guarda tal cual en profiles.barrio: no cambiar los que ya existen.
export const ZONAS = ['Ciudad de Buenos Aires', 'GBA Zona Norte', 'GBA Zona Oeste', 'GBA Zona Sur', 'Jujuy'];
const Z = (zona, lista) => lista.map(([n, lat, lng]) => [n, lat, lng, zona]);
export const BARRIOS = [
  ...Z('Ciudad de Buenos Aires', [
    ['Agronomía', -34.596, -58.490], ['Almagro', -34.609, -58.421], ['Balvanera', -34.609, -58.404],
    ['Barracas', -34.645, -58.382], ['Belgrano', -34.563, -58.458], ['Boedo', -34.631, -58.419],
    ['Caballito', -34.619, -58.442], ['Chacarita', -34.587, -58.454], ['Coghlan', -34.560, -58.475],
    ['Colegiales', -34.575, -58.449], ['Constitución', -34.627, -58.384], ['Flores', -34.629, -58.463],
    ['Floresta', -34.628, -58.483], ['La Boca', -34.635, -58.364], ['La Paternal', -34.597, -58.467],
    ['Liniers', -34.643, -58.520], ['Mataderos', -34.660, -58.503], ['Monserrat', -34.613, -58.381],
    ['Monte Castro', -34.619, -58.506], ['Nueva Pompeya', -34.650, -58.418], ['Núñez', -34.545, -58.463],
    ['Palermo', -34.589, -58.431], ['Parque Avellaneda', -34.648, -58.479], ['Parque Chacabuco', -34.636, -58.437],
    ['Parque Chas', -34.585, -58.479], ['Parque Patricios', -34.638, -58.402], ['Puerto Madero', -34.611, -58.363],
    ['Recoleta', -34.588, -58.397], ['Retiro', -34.592, -58.375], ['Saavedra', -34.554, -58.485],
    ['San Cristóbal', -34.624, -58.402], ['San Nicolás', -34.603, -58.381], ['San Telmo', -34.621, -58.373],
    ['Vélez Sarsfield', -34.632, -58.491], ['Versalles', -34.631, -58.521], ['Villa Crespo', -34.599, -58.438],
    ['Villa del Parque', -34.605, -58.490], ['Villa Devoto', -34.601, -58.513], ['Villa General Mitre', -34.610, -58.469],
    ['Villa Lugano', -34.676, -58.473], ['Villa Luro', -34.637, -58.503], ['Villa Ortúzar', -34.581, -58.467],
    ['Villa Pueyrredón', -34.581, -58.503], ['Villa Real', -34.620, -58.525], ['Villa Riachuelo', -34.690, -58.469],
    ['Villa Santa Rita', -34.615, -58.481], ['Villa Soldati', -34.666, -58.444], ['Villa Urquiza', -34.573, -58.488]
  ]),
  ...Z('GBA Zona Norte', [
    ['Vicente López', -34.527, -58.475], ['Olivos', -34.511, -58.496], ['Florida', -34.530, -58.494],
    ['Munro', -34.528, -58.523], ['La Lucila', -34.499, -58.483], ['Martínez', -34.492, -58.506],
    ['Acassuso', -34.479, -58.502], ['San Isidro', -34.471, -58.529], ['Beccar', -34.462, -58.534],
    ['Boulogne', -34.495, -58.565], ['Victoria', -34.453, -58.549], ['San Fernando', -34.443, -58.559],
    ['Tigre', -34.426, -58.580], ['Nordelta', -34.402, -58.648], ['Don Torcuato', -34.493, -58.627],
    ['San Martín', -34.575, -58.537], ['Villa Ballester', -34.548, -58.555], ['Pilar', -34.459, -58.914],
    ['Escobar', -34.348, -58.794], ['Ingeniero Maschwitz', -34.383, -58.743], ['Garín', -34.424, -58.761],
    ['Maquinista Savio', -34.405, -58.791], ['Matheu', -34.386, -58.827]
  ]),
  ...Z('GBA Zona Oeste', [
    ['Caseros', -34.605, -58.563], ['Ciudadela', -34.636, -58.542], ['Ramos Mejía', -34.641, -58.565],
    ['Haedo', -34.645, -58.594], ['Morón', -34.653, -58.619], ['Castelar', -34.652, -58.645],
    ['Ituzaingó', -34.659, -58.666], ['Hurlingham', -34.588, -58.639], ['San Justo', -34.682, -58.561],
    ['Merlo', -34.665, -58.729], ['Moreno', -34.650, -58.789]
  ]),
  ...Z('GBA Zona Sur', [
    ['Avellaneda', -34.662, -58.365], ['Lanús', -34.703, -58.395], ['Banfield', -34.744, -58.395],
    ['Lomas de Zamora', -34.761, -58.406], ['Temperley', -34.776, -58.397], ['Adrogué', -34.800, -58.384],
    ['Burzaco', -34.828, -58.394], ['Monte Grande', -34.818, -58.468], ['Ezeiza', -34.853, -58.523],
    ['Bernal', -34.707, -58.280], ['Quilmes', -34.720, -58.254], ['Berazategui', -34.763, -58.212],
    ['Florencio Varela', -34.807, -58.276], ['La Plata', -34.921, -57.955]
  ]),
  // Prueba en Jujuy (dic 2026). Coordenadas aproximadas: con la ubicación del celular se usan las reales.
  ...Z('Jujuy', [
    ['San Salvador de Jujuy (Centro)', -24.186, -65.300], ['Ciudad de Nieva', -24.173, -65.307],
    ['Gorriti', -24.192, -65.315], ['Cuyaya', -24.197, -65.292], ['Mariano Moreno', -24.208, -65.288],
    ['Los Perales', -24.216, -65.279], ['Alto Comedero', -24.236, -65.265], ['Chijra', -24.172, -65.288],
    ['Bajo La Viña', -24.198, -65.305], ['Alto La Viña', -24.205, -65.315], ['Los Huaicos', -24.182, -65.322],
    ['Yala', -24.120, -65.402], ['Palpalá', -24.256, -65.211], ['Perico', -24.381, -65.112],
    ['El Carmen', -24.388, -65.262], ['Monterrico', -24.441, -65.163], ['San Pedro de Jujuy', -24.231, -64.866],
    ['Libertador General San Martín', -23.807, -64.788], ['Purmamarca', -23.744, -65.498],
    ['Tilcara', -23.577, -65.396], ['Humahuaca', -23.205, -65.350], ['La Quiaca', -22.105, -65.597]
  ])
];

// <option>s del selector de barrio, agrupadas por zona
export const barrioOptions = (actual) => ZONAS.map((z) => `<optgroup label="${z}">${BARRIOS.filter((b) => b[3] === z)
  .map(([n]) => `<option${actual === n ? ' selected' : ''}>${n}</option>`).join('')}</optgroup>`).join('');

export const label = (lista, clave) => (lista.find((x) => x[0] === clave) || [clave, clave])[1];

// Características por tipo de equipo ("Lo que ofrece este equipo").
// La clave se guarda en la base; el texto es lo que se muestra.
const C_CUNA = [
  ['colecho', 'Colecho o "next to me"'], ['convertible', 'Convertible en cama'], ['altura_regulable', 'Altura del colchón regulable'],
  ['plegable', 'Plegable para viaje'], ['bolso', 'Con bolso de transporte'], ['ruedas', 'Con ruedas'], ['colchon', 'Incluye colchón']
];
const C_JUGUETE = [
  ['pilas_incluidas', 'Pilas incluidas'], ['luces_sonidos', 'Con luces y sonidos'], ['regulable', 'Regulable'], ['completo', 'Completo, con todas sus piezas']
];
export const CARACTERISTICAS = {
  cochecito: [
    ['una_mano', 'Plegado con una mano'], ['compacto', 'Plegado compacto'], ['cabina_avion', 'Entra en la cabina del avión'],
    ['liviano', 'Liviano (menos de 7 kg)'], ['todo_terreno', 'Ruedas todo terreno'], ['suspension', 'Con suspensión'],
    ['reclina_180', 'Reclina a 180°: apto recién nacido'], ['reversible', 'Asiento reversible'], ['manubrio_regulable', 'Manubrio regulable en altura'],
    ['capota_uv', 'Capota extensible con protección UV'], ['canasto_grande', 'Canasto grande'], ['cobertor_lluvia', 'Cobertor para lluvia'],
    ['huevito_incluido', 'Huevito compatible incluido']
  ],
  huevito: [
    ['isofix', 'Base con Isofix'], ['reductor', 'Reductor para recién nacido'], ['compatible_cochecito', 'Se engancha a un cochecito'],
    ['funda_lavable', 'Funda desmontable y lavable']
  ],
  butaca: [
    ['isofix', 'Isofix'], ['contramarcha', 'Contramarcha'], ['giratoria', 'Giratoria 360°'], ['reclinable', 'Reclinable'],
    ['reductor', 'Reductor para recién nacido'], ['funda_lavable', 'Funda desmontable y lavable']
  ],
  moises: C_CUNA, cuna: C_CUNA, practicuna: C_CUNA,
  silla_comer: [
    ['plegable', 'Plegable'], ['altura_regulable', 'Regulable en altura'], ['reclinable', 'Reclinable (desde recién nacido)'],
    ['bandeja_extraible', 'Bandeja extraíble'], ['lavavajillas', 'Bandeja apta lavavajillas'], ['arnes_5', 'Arnés de 5 puntos'],
    ['ruedas', 'Con ruedas'], ['convertible', 'Convertible para niños más grandes']
  ],
  portabebe: [
    ['ergonomica', 'Ergonómica'], ['mirando_mama', 'Al frente mirando a la mamá'], ['mirando_mundo', 'Mirando al mundo'],
    ['espalda', 'A la espalda'], ['recien_nacido', 'Desde recién nacido'], ['respirable', 'Tela respirable'],
    ['lumbar', 'Apoyo lumbar'], ['capucha', 'Con capucha']
  ],
  banera: [
    ['soporte', 'Con soporte o patas'], ['plegable', 'Plegable'], ['reductor', 'Con reductor para recién nacido'],
    ['desague', 'Con desagüe'], ['termometro', 'Con termómetro']
  ],
  andador: C_JUGUETE, mecedora: C_JUGUETE, juguetes: C_JUGUETE,
  ropa: [['lote', 'Es un lote de varias prendas'], ['unisex', 'Unisex'], ['invierno', 'Para invierno'], ['verano', 'Para verano']],
  otro: []
};
// Para todos los equipos
export const CARACTERISTICAS_GENERALES = [
  ['manual', 'Incluye manual'], ['sin_humo', 'Hogar sin humo'], ['sin_mascotas', 'Hogar sin mascotas']
];
// Las que suelen importar: si el equipo no las tiene, se muestran tachadas
export const IMPORTANTES = {
  cochecito: ['una_mano', 'cabina_avion', 'reclina_180', 'todo_terreno'],
  butaca: ['isofix', 'contramarcha'], huevito: ['isofix'],
  silla_comer: ['plegable', 'arnes_5'], cuna: ['colchon'], practicuna: ['colchon'], moises: ['colchon'],
  portabebe: ['recien_nacido']
};

// Fotos sugeridas según la categoría
export const GUIA_FOTOS = {
  cochecito: 'Abierto de frente y de costado, plegado, ruedas y frenos, capota, tela del asiento y accesorios.',
  huevito: 'Vista completa, arnés y hebillas, base, y la etiqueta con la fecha de fabricación y la norma de homologación.',
  butaca: 'Vista completa, arnés y hebillas, Isofix o base, y la etiqueta con la fecha de fabricación y la norma de homologación.',
  moises: 'Armado completo, colchón por separado y los mecanismos.',
  cuna: 'Armada completa, barrotes, colchón por separado, mecanismos y las piezas incluidas.',
  practicuna: 'Armada completa, red, colchón por separado, plegada y el bolso.',
  silla_comer: 'Vista completa, bandeja arriba y abajo, arnés, regulaciones y las patas.',
  portabebe: 'Extendida de frente y de espalda, costuras, hebillas y la etiqueta con el rango de peso.',
  banera: 'Interior completo, soporte o patas y el tapón o desagüe.',
  ropa: 'La prenda extendida sobre fondo liso, la etiqueta del talle y un primer plano de la tela.'
};

// Edades para "¿Para qué edad?" (en meses)
export const EDADES = [
  [0, 'Recién nacido'], [3, '3 meses'], [6, '6 meses'], [9, '9 meses'], [12, '1 año'], [18, '18 meses'],
  [24, '2 años'], [36, '3 años'], [48, '4 años'], [60, '5 años'], [72, '6 años'], [96, '8 años']
];
const enAnios = (m) => (m === 12 ? '1 año' : `${m / 12} años`);
export function edadTxt(desde, hasta) {
  if (desde == null && hasta == null) return '';
  const f = (m) => (m > 0 && m % 12 === 0 ? enAnios(m) : `${m} meses`);
  if (hasta == null) return `Desde ${desde === 0 ? 'recién nacido' : f(desde)}`;
  if (desde == null) return `Hasta ${f(hasta)}`;
  if (desde % 12 === 0 && hasta % 12 === 0 && hasta > 0) return `${desde / 12} a ${hasta / 12} ${hasta === 12 ? 'año' : 'años'}`;
  if (hasta < 12) return `${desde} a ${hasta} meses`;
  return `${desde === 0 ? '0' : f(desde)} a ${f(hasta)}`;
}

// Motivos para reportar
export const MOTIVOS_REPORTE = [
  ['inseguro', 'Equipo inseguro o en mal estado'], ['engano', 'La publicación no coincide o es un engaño'],
  ['datos_por_fuera', 'Pide datos o pagos por fuera de la app'], ['cobro_prestamo', 'Cobra por un préstamo o regalo'],
  ['trato', 'Mal trato'], ['otro', 'Otro motivo']
];

export const modalidadesTxt = (mods) => {
  const m = (mods || []).filter(Boolean);
  if (!m.length || ['alquiler', 'prestamo', 'regalo'].every((x) => m.includes(x))) return 'Préstamo, alquiler o regalo';
  const t = m.map((x) => label(MODALIDADES, x));
  return [t[0], ...t.slice(1).map((x) => x.toLowerCase())].join(' o ');
};
