import { PanelRevisionDocumento } from '@/app/admin/(correspondencia)/(compartidos)'
import { useDocumento } from '@/context/DocumentoProvider'
import { Ref, forwardRef, useImperativeHandle } from 'react'

export type RevisarDocumentoOptions = {
  idDocumento: string
}

export type RevisarDocumentoRef = {
  cargar: (opt: RevisarDocumentoOptions) => void
}

type Props = {
  // nada
}

const VistaComponente = ({}: Props, ref: Ref<RevisarDocumentoRef>) => {
  const { cargarDocumentoParaVer } = useDocumento()

  const refHandler: () => RevisarDocumentoRef = () => ({
    cargar: (options) => {
      cargarDocumentoParaVer(options.idDocumento)
    },
  })
  useImperativeHandle(ref, refHandler, [cargarDocumentoParaVer])

  return (
    <>
      <PanelRevisionDocumento abrirEnPantallaCompleta />
    </>
  )
}

export const RevisarDocumento = forwardRef(VistaComponente)
