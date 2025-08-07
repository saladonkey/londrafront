import React, { forwardRef, useImperativeHandle, useState } from 'react'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { Theme } from '@mui/material'
import { DetalleCompartir } from './DetalleCompartir'
import { ParamTipoCompartir } from '@/types/compartirTypes'

export type ModalAbrirCompartir = {
  abrirModalCompartir: (idDocHR: string, cite: string) => void
}

export type TituloModalCompartirType = {
  titulo: string
  descripcion: string
  icono?: string
}

type ModalCompartirProps = {
  theme: Theme
  tipo: ParamTipoCompartir
}

const ModalCompartir: React.ForwardRefRenderFunction<
  ModalAbrirCompartir,
  ModalCompartirProps
> = ({ theme, tipo }, ref) => {
  const [abrirModal, setAbrirModal] = useState(false)
  const [idDocHR, setIdDocHR] = useState<string>() //id documento o hoja de ruta
  const [cite, setCite] = useState<string>('')
  const [tituloModal, setTituloModal] = useState<TituloModalCompartirType>({
    titulo: `Compartir ${tipo}`,
    descripcion: '',
    icono: undefined,
  })

  const abrirModalCompartir = (idDocHR: string, cite: string) => {
    setAbrirModal(true)
    setIdDocHR(idDocHR)
    setCite(cite)
    setTituloModal((x) => ({
      ...x,
      descripcion: cite,
    }))
  }

  const cerrarModalCompartir = () => {
    setAbrirModal(false)
  }

  useImperativeHandle(ref, () => ({
    abrirModalCompartir,
  }))

  const actualizarTituloModal = (data?: TituloModalCompartirType) => {
    if (data) {
      setTituloModal(data)
      return
    }
    const dataDefault = {
      titulo: `Compartir ${tipo}`,
      descripcion: cite,
      icono: undefined,
    }
    setTituloModal(dataDefault)
  }

  if (idDocHR) {
    return (
      <CustomDialog
        isOpen={abrirModal}
        handleClose={cerrarModalCompartir}
        iconoSvg={'usuarioCompartir'}
        icon={tituloModal.icono}
        title={tituloModal.titulo}
        subtitle={tituloModal.descripcion}
        maxWidth={'sm'}
      >
        <DetalleCompartir
          tipo={tipo}
          theme={theme}
          idDocHR={idDocHR}
          accionCancelar={cerrarModalCompartir}
          actualizarTituloModal={actualizarTituloModal}
        />
      </CustomDialog>
    )
  }

  return
}

export default forwardRef(ModalCompartir)
//componte para dar permisos a via y para
