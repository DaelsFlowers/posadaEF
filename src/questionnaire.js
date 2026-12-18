// Votaciones EF AWARDS. Edita aquí título, categorías y candidatos.
// Mantén estable el orden de las categorías: el id (k1, k2…) se toma de su posición.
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
  "SARAHI FLORES",
];

// [nombre de la categoría, descripción]
const CATEGORIAS = [
  ["El/la más opresor(a)", "Hace que trabajar se sienta como cumplir condena."],
  ["La paloma", "Siempre la caga y todavía sale volando."],
  ["El sensor", "Solo trabaja cuando detecta presencia de un superior."],
  ["El escombro", "Donde lo pongas, estorba."],
  ["El teléfono descompuesto", "Nunca entiende las instrucciones."],
  ["El multitasking", "Hace diez cosas al mismo tiempo y ninguna bien."],
  ["Premio al mueble institucional", "Lleva tanto tiempo ahí que ya es parte del mobiliario."],
  ["El fantasma de la oficina", "Nadie sabe dónde está, pero sigue en nómina."],
  ["La radio pasillo", "Tiene las noticias antes que nadie."],
  ["El último en enterarse", "La información le llega cuando ya es historia."],
  ["El terror de la impresora", "El que quiere imprimir la página 131 y saca 131 copias."],
  ["Bella durmiente de la oficina", "La persona que más se ha dormido en horario laboral."],
  ["Home office en el baño", "La que se la vive en el baño."],
  ["Atlas godín: quejoso pero indispensable", "La persona que más se queja del trabajo pero carga la empresa."],
  ["Kínder en su escritorio", "La que parece que su escritorio es jardín de niños por todos los juguetes que tiene."],
  ["El/la todoterreno", "Le pongas lo que le pongas, lo resuelve."],
  ["El/la golden retriever", "Siempre tiene buena actitud y contagia su energía."],
  ["El/la sunshine", "Aunque el día esté horrible, siempre tiene una sonrisa."],
  ["El/la máquina de resultados", "Habla poco, entrega mucho."],
  ["El/la mente maestra", "Tiene ideas que hacen que todo funcione mejor."],
  ["El/la Google Calendar", "Nunca se le pasa una fecha importante."],
  ["El/la crack", "Simplemente sabe lo que hace y lo hace muy bien."],
  ["El/la relaciones públicas", "Puede entablar amistad hasta con las piedras."],
];

// Prefijo "k" (no "c") para que los votos de prueba de las categorías anteriores no se mezclen
export const QUESTIONS = CATEGORIAS.map(([text, desc], i) => ({
  id: `k${i + 1}`,
  text,
  desc,
  type: "select",
  options: EMPLEADOS,
}));
