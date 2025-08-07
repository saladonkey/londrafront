import { Constantes } from '@/config/Constantes'
import { Servicios } from '@/services'
import { InterpreteMensajes, leerCookie } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { ClassicEditor, FileLoader } from 'ckeditor5'
import { v4 as uuid } from 'uuid'

interface AlertaProps {
  mensaje: string
  variant?: string
}

export default class UploadAdapterCKeditor {
  private loader: FileLoader
  private readonly Alerta: (props: AlertaProps) => void
  private editor: ClassicEditor
  private readonly maxFileSizeBytes: number

  constructor(
    loader: any,
    Alerta: (props: AlertaProps) => void,
    editor: any,
    maxFileSize: number
  ) {
    this.loader = loader
    this.Alerta = Alerta
    this.editor = editor
    this.maxFileSizeBytes = maxFileSize
  }

  async upload(): Promise<{ default: string }> {
    const file = await this.loader.file

    if (!file) return { default: '' }

    const convertBytesToMb = (bytes: number): number =>
      Number((bytes / 1024 / 1024).toFixed(2))

    if (file.size > this.maxFileSizeBytes) {
      this.Alerta({
        mensaje: `El archivo ${file.name} supera el máximo permitido de ${convertBytesToMb(this.maxFileSizeBytes)} MB.`,
        variant: 'error',
      })
      this.loader.uploaded = 0
      this.loader.abort()
      return { default: '' }
    }

    try {
      const transactionId = uuid()
      const formData = new FormData()
      formData.append('archivos', file)
      formData.append('transactionId', transactionId)
      formData.append('origen', 'editor')

      const peticionArchivo = await Servicios.post({
        body: formData,
        url: `${Constantes.baseUrl}/storage/upload/${file.name.split('.').pop()}`,
        headers: {
          'Content-Type': 'multipart/form-data',
          'file-origin': 'editor',
          Authorization: `Bearer ${leerCookie('token') ?? ''}`,
        },
      })

      imprimir('Respuesta upload archivo CKEDITOR 📔:', peticionArchivo)

      const respuestaFile = peticionArchivo.datos.find(
        (item: { transactionId: string }) =>
          item.transactionId === transactionId
      )

      if (!respuestaFile) {
        throw new Error(
          'Error al subir el archivo: No se encontró el archivo en la respuesta.'
        )
      }
      return {
        default: respuestaFile.url,
      }
    } catch (error) {
      imprimir('Error en la subida del archivo ❌:', error)
      this.Alerta({
        mensaje: InterpreteMensajes(error),
        variant: 'error',
      })
      this.loader.uploaded = 0
      this.loader.abort()
      return {
        default: '',
      }
    }
  }

  abort(): void {
    imprimir('Subida abortada ❌')
    this.editor.execute('undo')
  }
}
