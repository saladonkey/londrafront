import { PanelEdicionDocumento } from '@/app/admin/(correspondencia)/(compartidos)'
import { useDocumento } from '@/context/DocumentoProvider'
import { Ref, forwardRef, useImperativeHandle } from 'react'

export type EditarDocumentoOptions = {
  idDocumento?: string
  idPlantilla?: string
  idHojaRutaAsociar?: string
  asuntoNuevaHojaRuta?: string
  idDocumentoDuplicar?: string
  vistaHTML?: boolean
  vistaPDF?: boolean
}

export type EditarDocumentoRef = {
  cargar: (opt?: EditarDocumentoOptions) => void
}

type Props = {
  // nada
}

const VistaComponente = ({}: Props, ref: Ref<EditarDocumentoRef>) => {
  const {
    cargarDocumentoParaLLenarDatos,
    cargarNuevoDocumentoParaLLenarDatos,
    cargarDocumentoParaVer,
    cargarDocumentoPDF,
  } = useDocumento()

  const refHandler: () => EditarDocumentoRef = () => ({
    cargar: (options = {}) => {
      if (options.idDocumento && options.vistaHTML) {
        return cargarDocumentoParaVer(options.idDocumento)
      }
      if (options.idDocumento && options.vistaPDF) {
        return cargarDocumentoPDF(options.idDocumento)
      }
      if (options.idDocumento && options.idDocumento !== '0') {
        return cargarDocumentoParaLLenarDatos(options.idDocumento, null)
      }
      if (options.idPlantilla) {
        return cargarNuevoDocumentoParaLLenarDatos(
          options.idPlantilla,
          options.idHojaRutaAsociar,
          options.asuntoNuevaHojaRuta,
          options.idDocumentoDuplicar
        )
      }
    },
  })
  useImperativeHandle(ref, refHandler, [
    cargarNuevoDocumentoParaLLenarDatos,
    cargarDocumentoParaLLenarDatos,
    cargarDocumentoParaVer,
    cargarDocumentoPDF,
  ])

  return <PanelEdicionDocumento abrirEnPantallaCompleta={true} />
}

export const EditarDocumento = forwardRef(VistaComponente)
