export const customColors = [
  {
    dark: '#5291e3',
    light: '#2065D1',
    name: 'blue',
  },
  {
    dark: '#e14c07',
    light: '#FB5205',
    name: 'orange',
  },
  {
    dark: '#32BBCA',
    light: '#008aa8',
    name: 'teal',
  },
  {
    dark: '#D5584C',
    light: '#BA1B1B',
    name: 'red',
  },
  {
    dark: '#B985F4',
    light: '#7635dc',
    name: 'purple',
  },
  {
    dark: '#3FBA78',
    light: '#118D57',
    name: 'green',
  },
]

export const coloresTema = {
  blue: {
    light: {
      primary: '#2065D1',
    },
    dark: {
      primary: '#5291e3',
    },
  },
  orange: {
    light: {
      primary: '#ed6c02',
    },
    dark: {
      primary: '#FFAF01',
    },
  },
  teal: {
    light: {
      primary: '#008aa8',
    },
    dark: {
      primary: '#4ddfff',
    },
  },
  red: {
    light: {
      primary: '#BA1B1B',
    },
    dark: {
      primary: '#FF7F8D',
    },
  },
  purple: {
    light: {
      primary: '#6b1fa2',
    },
    dark: {
      primary: '#8B5CF6',
    },
  },
  green: {
    light: {
      primary: '#43A047',
    },
    dark: {
      primary: '#66BB6A',
    },
  },
}

// Función para obtener un color por su nombre
export type nombreColorProps =
  | 'blue'
  | 'orange'
  | 'teal'
  | 'red'
  | 'purple'
  | 'green'
export const obtenerColorThema = (name: nombreColorProps) => {
  const color = customColors.find((color) => color.name === name)
  return color
    ? { dark: color.dark, light: color.light }
    : { dark: '#5291e3', light: '#2065D1' }
}
