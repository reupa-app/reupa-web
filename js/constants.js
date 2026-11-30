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

// Barrios para quien no quiere compartir la ubicación del celular.
// Coordenadas aproximadas del centro de cada barrio.
export const BARRIOS = [
  ['Agronomía', -34.596, -58.490], ['Almagro', -34.609, -58.421], ['Balvanera', -34.609, -58.404],
  ['Barracas', -34.645, -58.382], ['Belgrano', -34.563, -58.458], ['Boedo', -34.631, -58.419],
  ['Caballito', -34.619, -58.442], ['Chacarita', -34.587, -58.454], ['Coghlan', -34.560, -58.475],
  ['Colegiales', -34.575, -58.449], ['Flores', -34.629, -58.463], ['Liniers', -34.643, -58.520],
  ['Mataderos', -34.660, -58.503], ['Núñez', -34.545, -58.463], ['Palermo', -34.589, -58.431],
  ['Parque Chas', -34.585, -58.479], ['Puerto Madero', -34.611, -58.363], ['Recoleta', -34.588, -58.397],
  ['Retiro', -34.592, -58.375], ['Saavedra', -34.554, -58.485], ['San Telmo', -34.621, -58.373],
  ['Villa Crespo', -34.599, -58.438], ['Villa del Parque', -34.605, -58.490], ['Villa Devoto', -34.601, -58.513],
  ['Villa Urquiza', -34.573, -58.488], ['Vicente López', -34.527, -58.475], ['Olivos', -34.511, -58.496],
  ['San Isidro', -34.471, -58.529]
];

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
