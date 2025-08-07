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

export type ModalAbrirFotoPerfil = {
  abrirModalPerfil: () => void
}

const ModalCambioFotoPerfil: React.ForwardRefRenderFunction<
  ModalAbrirFotoPerfil
> = (props, ref) => {
  const { Alerta } = useAlerts()
  const { usuario, inicializarUsuario, obtenerConfigGlobal } = useAuth()
  const nombreFotoActual = usuario?.fotoPerfil ? usuario?.fotoPerfil : null
  const [abrirModal, setAbrirModal] = useState(false)
  const config = obtenerConfigGlobal()
  const { sesionPeticion } = useSession()

  const abrirModalPerfil = () => {
    setAbrirModal(true)
  }

  const cerrarModalPerfil = () => {
    setAbrirModal(false)
  }

  const accionCorrecta = async (mensaje: string) => {
    cerrarModalPerfil()
    await delay(500)
    await inicializarUsuario(true)
    await delay(500)
    Alerta({
      mensaje: mensaje,
      variant: 'success',
    })
  }

  const peticionGuardarFotoPerfil = async (
    archivo: GuardarImagenCropType,
    nombreImagenActual: string | null
  ) => {
    try {
      const { mensaje } = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/cuenta/actualizar-foto-perfil`,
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

  const peticionEliminarFotoPerfil = async (nombreImagenActual: string) => {
    try {
      const { mensaje } = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/cuenta/actualizar-foto-perfil`,
        tipo: 'patch',
        body: {
          nombreImagenActual,
          eliminarImagenActual: true,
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
    abrirModalPerfil,
  }))

  return (
    <CustomDialog
      isOpen={abrirModal}
      handleClose={cerrarModalPerfil}
      icon={'create'}
      title={'Cambiar foto de perfil'}
      maxWidth={'sm'}
    >
      <CrooperCustom
        id={'cambiar-foto-perfil'}
        tipo={'foto'}
        imagenSrc={usuario?.fotoPerfil ? usuario?.urlFotoPerfil : undefined}
        accionCancelar={cerrarModalPerfil}
        accionCorrectaGuardarImagen={peticionGuardarFotoPerfil}
        accionCorrectaEliminarImagen={peticionEliminarFotoPerfil}
        tamanioMaximo={config.fotoPerfil.tamanioMaximo}
        nombreImagenActual={nombreFotoActual}
        botonesOcultar={['aspecto', 'recortar', 'forma', 'rotar']}
      />
    </CustomDialog>
  )
}

export default forwardRef(ModalCambioFotoPerfil)
