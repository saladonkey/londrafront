import React, { forwardRef, useImperativeHandle, useState } from 'react'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { DocumentoCompartidoConmigo } from './DocumentoCompartidoConmigo'

export type ModalAbrirVistaPrevia = {
  abrirModalDocCompartido: (opt: {
    id: string
    tipo?: string
    cite?: string
  }) => void
}

type ModalDocCompartidoProps = {
  //nada
}

const ModalDocCompartidoConmigo: React.ForwardRefRenderFunction<
  ModalAbrirVistaPrevia,
  ModalDocCompartidoProps
> = ({}, ref) => {
  const [tituloModal, setTituloModal] = useState<{
    titulo: string
    descripcion: string
  }>({ titulo: 'Vista previa documento', descripcion: '' })

  const [abrirModal, setAbrirModal] = useState(false)

  const abrirModalDocCompartido = (opt: {
    id: string
    tipo?: string
    cite?: string
  }) => {
    setTituloModal({
      titulo: `Documento - ${opt.tipo}`,
      descripcion: `${opt.cite}`,
    })
    setAbrirModal(true)
  }

  const cerrarModalDocCompartido = () => {
    setAbrirModal(false)
  }

  useImperativeHandle(ref, () => ({
    abrirModalDocCompartido,
  }))

  return (
    <CustomDialog
      isOpen={abrirModal}
      icon={'description'}
      title={tituloModal.titulo}
      subtitle={tituloModal.descripcion}
      handleClose={cerrarModalDocCompartido}
      maxWidth={'md'}
      altoMaximo
    >
      <DocumentoCompartidoConmigo />
    </CustomDialog>
  )
}

export default forwardRef(ModalDocCompartidoConmigo)
