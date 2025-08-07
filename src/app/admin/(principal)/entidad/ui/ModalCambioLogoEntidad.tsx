import React, { forwardRef, useImperativeHandle, useState } from 'react'
import {
  CrooperCustom,
  GuardarImagenCropType,
} from '@/components/EditorDeImagenes/CrooperCustom'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { Constantes } from '@/config/Constantes'
import { useAuth } from '@/context/AuthProvider'
import { useAlerts, useSession } from '@/hooks'
import { delay, InterpreteMensajes } from '@/utils'

export type ModalAbrirCambioLogo = {
  abrirModalLogo: () => void
}

type ModalCambioLogoEntidadProps = {
  urlLogo?: string
  nombreLogoActual?: string
  obtenerEntidadPeticion: () => void
}

const ModalCambioLogoEntidad: React.ForwardRefRenderFunction<
  ModalAbrirCambioLogo,
  ModalCambioLogoEntidadProps
> = ({ urlLogo, nombreLogoActual, obtenerEntidadPeticion }, ref) => {
  const { Alerta } = useAlerts()
  const { obtenerConfigGlobal } = useAuth()
  const [abrirModal, setAbrirModal] = useState(false)
  const config = obtenerConfigGlobal()
  const { sesionPeticion } = useSession()

  const abrirModalLogo = () => {
    setAbrirModal(true)
  }

  const cerrarModalLogo = () => {
    setAbrirModal(false)
  }

  const accionCorrecta = async (mensaje: string) => {
    cerrarModalLogo()
    await delay(600)
    Alerta({
      mensaje: mensaje,
      variant: 'success',
    })
    obtenerEntidadPeticion()
  }

  const peticionGuardarLogoEntidad = async (
    archivo: GuardarImagenCropType,
    nombreImagenActual: string | null
  ) => {
    try {
      const { mensaje } = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/configuracion-inicial/update/logo`,
        tipo: 'patch',
        body: {
          archivo: archivo,
          nombreImagenActual: nombreImagenActual,
        },
      })
      await accionCorrecta(mensaje)
    } catch (e) {
      Alerta({
        mensaje: InterpreteMensajes(e),
        variant: 'error',
      })
    }
  }

  useImperativeHandle(ref, () => ({
    abrirModalLogo,
  }))

  return (
    <CustomDialog
      isOpen={abrirModal}
      handleClose={cerrarModalLogo}
      icon={'create'}
      title={'Cambiar Logo de la entidad'}
      maxWidth={'sm'}
    >
      <CrooperCustom
        id={'cambiar-logo-entidad'}
        tipo={'logo'}
        aspecto={'2:1'}
        cropShape={'rect'}
        modificarTamanio={true}
        imagenSrc={urlLogo}
        accionCancelar={cerrarModalLogo}
        accionCorrectaGuardarImagen={peticionGuardarLogoEntidad}
        tamanioMaximo={config.logoEntidad.tamanioMaximo}
        nombreImagenActual={nombreLogoActual}
        botonesOcultar={['aspecto', 'recortar', 'rotar', 'eliminar']}
      />
    </CustomDialog>
  )
}

export default forwardRef(ModalCambioLogoEntidad)
