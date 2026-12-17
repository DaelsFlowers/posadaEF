// Votaciones EF AWARDS. Edita aquí título, categorías y candidatos.
// Mantén estables los id (c1, c2…) para no perder la relación con votos ya emitidos.
export const TITLE = "EF AWARDS";

export const EMPLEADOS = [
  "MEDINA GONZALEZ NORA IVONNE",
  "MARIN RANGEL MARIA FRANCISCA",
  "DIAZ HERRERA ANA BETSABE",
  "BARRERA LOPEZ DANIEL ELIAS",
  "TELLEZ GONZALEZ MELISSA",
  "HERNANDEZ ZERMEÑO LUIS ERNESTO",
  "HERNAN EDUARDO RUIZ",
  "VALDEZ LOPEZ HECTOR OZZY",
  "MARTINEZ DIAZ JOCELYN AILYN",
  "CERVANTES MOCTEZUMA ASHELY ANDRES",
  "GARCIA CARRILLO ESTEFANY",
  "DANIEL FLORES RIVAS",
];

const CATEGORIAS = [
  "Empleado del año",
  "Mejor compañero",
  "Mejor trabajo en equipo",
  "Más puntual",
  "Más proactivo",
  "Más divertido",
];

export const QUESTIONS = CATEGORIAS.map((text, i) => ({
  id: `c${i + 1}`,
  text,
  type: "select",
  options: EMPLEADOS,
}));
