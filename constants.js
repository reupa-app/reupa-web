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
  ['alquiler', 'Alquiler'], ['prestamo', 'Préstamo'], ['regalo', 'Regalo']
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
