import { Area } from 'react-easy-crop/types'

type Flip = {
  horizontal: boolean
  vertical: boolean
}

export const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', (error) => reject(error))
    image.setAttribute('crossOrigin', 'anonymous') // needed to avoid cross-origin issues on CodeSandbox
    image.src = url
  })

export function getRadianAngle(degreeValue: number): number {
  return (degreeValue * Math.PI) / 180
}

//   Devuelve el nuevo área delimitada de un rectángulo rotado.
export function rotateSize(width: number, height: number, rotation: number) {
  const rotRad = getRadianAngle(rotation)

  return {
    width:
      Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
    height:
      Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
  }
}

// Esta función fue adaptada de la que se encuentra en el ReadMe de https://github.com/DominicTobias/react-image-crop

export default async function getCroppedImg(
  tipoImagen: string,
  imageSrc: string,
  pixelCrop: Area,
  rotation = 0,
  flip: Flip = { horizontal: false, vertical: false },
  quality = 0.8
): Promise<string | null> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return null
  }

  const rotRad = getRadianAngle(rotation)

  // Calcular el área delimitada de la imagen rotada
  const { width: bBoxWidth, height: bBoxHeight } = rotateSize(
    image.width,
    image.height,
    rotation
  )

  // Establecer el tamaño del lienzo para que coincida con el área delimitada
  canvas.width = bBoxWidth
  canvas.height = bBoxHeight

  // Traducir el contexto del lienzo a una ubicación central para permitir la rotación y el volteo alrededor del centro
  ctx.translate(bBoxWidth / 2, bBoxHeight / 2)
  ctx.rotate(rotRad)
  ctx.scale(flip.horizontal ? -1 : 1, flip.vertical ? -1 : 1)
  ctx.translate(-image.width / 2, -image.height / 2)

  // Dibujar la imagen rotada
  ctx.drawImage(image, 0, 0)

  const croppedCanvas = document.createElement('canvas')
  const croppedCtx = croppedCanvas.getContext('2d')

  if (!croppedCtx) {
    return null
  }

  // Establecer el tamaño del lienzo recortado
  croppedCanvas.width = pixelCrop.width
  croppedCanvas.height = pixelCrop.height

  // Dibujar la imagen recortada en el nuevo lienzo
  croppedCtx.drawImage(
    canvas,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    pixelCrop.width,
    pixelCrop.height
  )

  // Convertir el lienzo recortado a Blob con calidad ajustada
  return new Promise((resolve, reject) => {
    croppedCanvas.toBlob(
      (file) => {
        if (file) {
          resolve(URL.createObjectURL(file))
        } else {
          reject(new Error('Blob creation failed'))
        }
      },
      `image/${tipoImagen}`,
      quality
    ) // Ajustar la calidad aquí (de 0.0 a 1.0)
  })
}
