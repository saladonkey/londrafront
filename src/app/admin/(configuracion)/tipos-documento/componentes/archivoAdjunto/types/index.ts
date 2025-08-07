import { DropzoneFile } from '@/components/archivos/Dropzone'

export type ArchivoAdjuntoValorType = {
  archivos: Array<DropzoneFile>
}

export type ArchivoAdjuntoConfigType = {
  titulo?: string
  requerido?: boolean
  tamanioMaximoBytes: string
  cantidad: string
  ocultarLabelCantidadMaxima: boolean
  ocultarLabelTamanioMaximo: boolean
}
