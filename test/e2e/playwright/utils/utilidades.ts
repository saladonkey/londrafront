import randomWords from 'random-words'

export const palabraAleatoria = (exactly = 1, min = 3) => {
  return randomWords({ exactly: exactly, min: min }).pop() ?? ''
}

/**
 * Genera un número entero aleatorio entre min (incluido) y max (excluido).
 * 
 * @param {number} min - El valor mínimo (incluido) del rango del número aleatorio.
 * @param {number} max - El valor máximo (excluido) del rango del número aleatorio.
 * @returns {number} - Un número entero aleatorio entre min y max.
 * 
 * @example
 * // Generar un número aleatorio entre 1 y 10
 * const randomNum = numeroAleatorio(1, 10);
 * console.log(randomNum); // Podría imprimir cualquier número entre 1 y 9
 */
export const numeroAleatorio = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min)) + min;

/**
 * Función para obtener un elemento aleatorio de una lista
 * @param lista Lista de elementos
 * @returns Elemento aleatorio de la lista
 */
export const obtenerAleatorio = (lista:any) => lista[Math.floor(Math.random() * lista.length)];