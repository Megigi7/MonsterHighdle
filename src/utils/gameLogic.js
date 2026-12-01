
import speciesGroupsData from '../data/speciesGroups.json';

// Configuración de los atributos del juego
export const GAME_FIELDS = [
  { id: 'gender', label: 'Gender' },
  { id: 'species', label: 'Species' },
  { id: 'debut', label: 'Debut' },
  { id: 'dolls', label: 'Dolls' },
  { id: 'pet', label: 'Pet' },
  { id: 'hair', label: 'Hair' },
];

export const GAME_URL = 'https://megigi7.github.io/monsterhighdle';

/**
 * Selecciona un elemento aleatorio de cualquier array que le pases.
 */
export const getRandomElement = (array) => {
  if (!array || array.length === 0) return null;

  const randomIndex = Math.floor(Math.random() * array.length);
  return array[randomIndex];
};

/**
 * Compara el personaje arriesgado por el usuario con el personaje secreto.
 *
 * Estados posibles:
 * - correct: coincidencia exacta.
 * - partial: coincidencia parcial.
 * - incorrect: no coincide.
 * - higher: el valor secreto es mayor.
 * - lower: el valor secreto es menor.
 */
export const compareAttributes = (guessedChar, secretChar) => {
  const result = {};

  Object.keys(secretChar).forEach((key) => {

    // Ignoramos propiedades únicas o de imagen
    if (
      key === 'id' ||
      key === 'name' ||
      key === 'image' ||
      key === 'skullete' ||
      key === 'silhouette'
    ) return;

    // Si falta el atributo, marcamos incorrecto
    if (
      guessedChar[key] === undefined ||
      guessedChar[key] === null
    ) {
      result[key] = 'incorrect';
      return;
    }

    // Lógica específica para Species
    if (key === 'species') {
      if (guessedChar[key] === secretChar[key]) {
        result[key] = 'correct';
      } else {
        const guessedSpeciesList = String(guessedChar[key])
          .split(' / ');

        const secretSpeciesList = String(secretChar[key])
          .split(' / ');

        // Busca el grupo al que pertenece una especie
        const findGroupForSpecies = (speciesName) => {
          const trimmedSpecies = speciesName.trim();

          return Object.keys(speciesGroupsData).find(groupKey =>
            speciesGroupsData[groupKey].includes(trimmedSpecies)
          );
        };

        const guessedGroups = guessedSpeciesList
          .map(findGroupForSpecies)
          .filter(Boolean);

        const secretGroups = secretSpeciesList
          .map(findGroupForSpecies)
          .filter(Boolean);

        // Coincide si comparten al menos un grupo
        const hasGroupMatch = guessedGroups.some(group =>
          secretGroups.includes(group)
        );

        result[key] = hasGroupMatch ? 'partial' : 'incorrect';
      }

      return;
    }
    
    // Lógica para Debut
    if (key === 'debut') {
      const guessedYear = Number(guessedChar[key]);
      const secretYear = Number(secretChar[key]);

      if (
        !Number.isFinite(guessedYear) ||
        !Number.isFinite(secretYear)
      ) {
        result[key] = 'incorrect';
      } else if (guessedYear === secretYear) {
        result[key] = 'correct';
      } else {
        const direction = secretYear > guessedYear ? 'higher' : 'lower';
        const isPartial = Math.abs(guessedYear - secretYear) === 1;

        result[key] = isPartial
          ? `partial-${direction}`
          : direction;
      }

      return;
    }

    // Lógica para Dolls
    if (key === 'dolls') {
      const guessedNum = Number(guessedChar[key]);
      const secretNum = Number(secretChar[key]);

      if (
        !Number.isFinite(guessedNum) ||
        !Number.isFinite(secretNum)
      ) {
        result[key] = 'incorrect';
      } else if (guessedNum === secretNum) {
        result[key] = 'correct';
      } else {
        const direction = secretNum > guessedNum ? 'higher' : 'lower';
        const isPartial = Math.abs(guessedNum - secretNum) <= 5;

        result[key] = isPartial
          ? `partial-${direction}`
          : direction;
      }

      return;
    }

    // Comparación de propiedades directas
    if (guessedChar[key] === secretChar[key]) {
      result[key] = 'correct';
    } else {
      const guessedStr = String(guessedChar[key]).trim();
      const secretStr = String(secretChar[key]).trim();

      // Comprobación de múltiples valores
      const guessedItems = guessedStr.split(' / ');
      const secretItems = secretStr.split(' / ');

      const hasPartialMatch = guessedItems.some(item =>
        secretItems.includes(item)
      );

      result[key] = hasPartialMatch ? 'partial' : 'incorrect';
    }
  });

  return result;
};
