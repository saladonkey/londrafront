type ConversionDescripcion =
  | 'bytes a KB'
  | 'bytes a MB'
  | 'bytes a GB'
  | 'KB a bytes'
  | 'KB a MB'
  | 'KB a GB'
  | 'MB a bytes'
  | 'MB a KB'
  | 'MB a GB'
  | 'GB a bytes'
  | 'GB a KB'
  | 'GB a MB'

export const baseBinaria = 1024 //se lo utiliza para archivos
export const baseDecimal = 1000

export const convertirUnidad = (
  valor: number,
  descripcion: ConversionDescripcion
): string => {
  const unidades = ['bytes', 'KB', 'MB', 'GB'] as const
  const [desde, hacia] = descripcion.split(' a ') as [
    (typeof unidades)[number],
    (typeof unidades)[number],
  ]

  const indiceDesde = unidades.indexOf(desde)
  const indiceHacia = unidades.indexOf(hacia)

  if (indiceDesde === -1 || indiceHacia === -1) {
    return ''
  }

  const factorDeConversion = baseBinaria ** (indiceDesde - indiceHacia)
  const valorConvertido = valor * factorDeConversion
  let valorFormateado: string
  if (valorConvertido < 1) {
    valorFormateado = valorConvertido.toFixed(2)
  } else {
    valorFormateado = parseFloat(valorConvertido.toFixed(1)).toString()
  }
  return `${valorFormateado} ${hacia}`
}

export const convertirUnidadNumber = (
  valor: number,
  descripcion: ConversionDescripcion
): number => {
  const unidades = ['bytes', 'KB', 'MB', 'GB'] as const
  const [desde, hacia] = descripcion.split(' a ') as [
    (typeof unidades)[number],
    (typeof unidades)[number],
  ]
  const indiceDesde = unidades.indexOf(desde)
  const indiceHacia = unidades.indexOf(hacia)
  const factorDeConversion = baseBinaria ** (indiceDesde - indiceHacia)
  const valorConvertido = valor * factorDeConversion
  return valorConvertido
}
