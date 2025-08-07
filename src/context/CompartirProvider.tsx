'use client'
import { createContext, ReactNode, useContext, useState } from 'react'
import { Constantes } from '@/config/Constantes'
import { useSession } from '@/hooks'
import {
  CompartirType,
  ConfiguracionCompartirType,
  ParamTipoCompartir,
  tipoCompartirPeticion,
  UsuariosCompartirType,
} from '@/types/compartirTypes'
import { AddEditUserCompartir } from '@/components/compartir/usuarios-compartidos/FormUsuariosCompartidos'
import { DejarDeCompartirDocHRType } from '@/components/compartir/titulo-compartir/TituloCompartir'
import { optionType } from '@/components/form'
import { delay } from '@/utils'
import dayjs from 'dayjs'

export type usuariosParaCompartirType = {
  total: number
  data: optionType[]
}

export type addUsuariosCompartirType = {
  usuarios: { id: string; fechaExpiracion: string | null }[]
  idDocHR: string
  tipo: ParamTipoCompartir
}

export type obtenerDetalleCompartido = {
  data: CompartirType | null | undefined
  mensajeError?: string
}

interface ContextProps {
  accionAgregarUsuariosCompartidos: (
    data: addUsuariosCompartirType,
    realizarAccionComo: string
  ) => Promise<boolean>

  accionRemoverUsuarioCompartido: (
    data: AddEditUserCompartir,
    realizarAccionComo: string
  ) => Promise<boolean>

  accionActualizarUsuarioCompartido: (
    data: AddEditUserCompartir,
    realizarAccionComo: string
  ) => Promise<boolean>

  consultaObtenerDetalleCompartido: (
    idDocHR: string,
    tipo: ParamTipoCompartir,
    realizarAccionComo: string
  ) => Promise<obtenerDetalleCompartido>

  accionDejarDeCompartirDocHR: (
    data: DejarDeCompartirDocHRType,
    realizarAccionComo: string
  ) => Promise<boolean>

  accionActualizarPermisosCompartir: (
    data: ConfiguracionCompartirType,
    idDocHR: string,
    tipo: ParamTipoCompartir,
    ocultarMensaje?: boolean
  ) => Promise<boolean>

  accionPeticionUsuariosParaCompartir: (opt: {
    filtro?: string
    usuariosDisable: optionType[]
  }) => Promise<usuariosParaCompartirType>

  tieneCompartidos: boolean | undefined

  accionConsultarTieneCompartidos: () => void
}

const CompartirContext = createContext<ContextProps>({} as ContextProps)

interface AuthContextType {
  children: ReactNode
}

export const CompartirProvider = ({ children }: AuthContextType) => {
  const { sesionPeticionDatos } = useSession()

  const [tieneCompartidos, setTieneCompartidos] = useState<boolean>(true)

  const accionConsultarTieneCompartidos = async () => {
    await delay(500)
    setTieneCompartidos(true)
  }

  const consultaObtenerDetalleCompartido = async (
    idDocHR: string,
    tipo: ParamTipoCompartir,
    realizarAccionComo: string
  ): Promise<obtenerDetalleCompartido> => {
    const type = tipoCompartirPeticion(tipo)
    const { esCorrecto, datos, mensaje } =
      await sesionPeticionDatos<CompartirType>({
        url: `${Constantes.baseUrl}/compartir/${type}/${idDocHR}/detalle?realizarAccionComo=${realizarAccionComo}`,
        mostrarMensajeError: false,
        tipo: 'get',
      })
    if (!esCorrecto || !datos) {
      const mensajeError = mensaje ? mensaje : 'Errores de validacion'
      return { data: null, mensajeError }
    }
    return { data: datos, mensajeError: undefined }
  }

  const accionAgregarUsuariosCompartidos = async (
    data: addUsuariosCompartirType,
    realizarAccionComo: string
  ): Promise<boolean> => {
    const { usuarios, idDocHR } = data
    const tipo = tipoCompartirPeticion(data.tipo)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/compartir/${tipo}/${idDocHR}?realizarAccionComo=${realizarAccionComo}`,
      mostrarMensajeExito: true,
      mostrarMensajeError: true,
      tipo: 'post',
      body: { usuarios },
    })
    return esCorrecto
  }

  const accionRemoverUsuarioCompartido = async (
    data: AddEditUserCompartir,
    realizarAccionComo: string
  ) => {
    const tipo = tipoCompartirPeticion(data.tipo)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/compartir/${tipo}/${data.idDocHR}?realizarAccionComo=${realizarAccionComo}`,
      mostrarMensajeExito: true,
      mostrarMensajeError: true,
      tipo: 'delete',
      body: data,
    })
    return esCorrecto
  }

  const accionDejarDeCompartirDocHR = async (
    data: DejarDeCompartirDocHRType,
    realizarAccionComo: string
  ) => {
    const tipo = tipoCompartirPeticion(data.tipo)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/compartir/${tipo}/${data.idDocHR}/finalizar?realizarAccionComo=${realizarAccionComo}`,
      mostrarMensajeExito: true,
      mostrarMensajeError: true,
      tipo: 'delete',
    })
    return esCorrecto
  }

  const accionActualizarUsuarioCompartido = async (
    data: AddEditUserCompartir,
    realizarAccionComo: string
  ) => {
    const { idUsuario, idDocHR } = data
    const fechaExpiracion = data.fechaExpiracion
      ? dayjs(data.fechaExpiracion).format('YYYY-MM-DD')
      : null
    const tipo = tipoCompartirPeticion(data.tipo)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/compartir/${tipo}/${idDocHR}?realizarAccionComo=${realizarAccionComo}`,
      mostrarMensajeExito: true,
      mostrarMensajeError: true,
      tipo: 'PATCH',
      body: { idUsuario, fechaExpiracion },
    })
    return esCorrecto
  }

  const accionActualizarPermisosCompartir = async (
    data: ConfiguracionCompartirType,
    idDocHR: string,
    tipo: ParamTipoCompartir,
    ocultarMensaje?: boolean
  ) => {
    const { participantePara, participanteVia, participanteDe } = data
    const mostrarMensaje = ocultarMensaje !== undefined ? !ocultarMensaje : true
    const type = tipoCompartirPeticion(tipo)
    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/compartir/${type}/${idDocHR}/config`,
      mostrarMensajeExito: mostrarMensaje,
      mostrarMensajeError: true,
      tipo: 'PATCH',
      body: { participantePara, participanteVia, participanteDe },
    })
    return esCorrecto
  }

  const [totalUsuarios, setTotalUsuarios] = useState(0)

  const accionPeticionUsuariosParaCompartir = async (opt: {
    filtro?: string
    usuariosDisable: optionType[]
  }): Promise<usuariosParaCompartirType> => {
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: UsuariosCompartirType[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/compartir/buscar-usuarios`,
      mostrarMensajeError: false,
      mostrarMensajeExito: false,
      params: {
        ...(opt.filtro ? { filtro: opt.filtro } : {}),
        limite: 5,
      },
      tipo: 'get',
    })
    if (!esCorrecto || !datos) {
      return {
        data: opt.usuariosDisable,
        total: opt.usuariosDisable.length,
      }
    }
    const users = convertirListaOptionType(datos.filas)
    const listaUsuarios = actualizarListaUsuarios({
      usuariosDisable: opt.usuariosDisable,
      users,
    })
    if (!opt.filtro) setTotalUsuarios(datos.total)

    return {
      data: listaUsuarios,
      total: opt.filtro ? totalUsuarios : datos.total,
    }
  }

  const actualizarListaUsuarios = (opt: {
    users: optionType[]
    usuariosDisable: optionType[]
  }) => {
    const listaActualizada: optionType[] = opt.users.map((usuario) => {
      const usuarioDisable = opt.usuariosDisable.find(
        (x) => usuario.key === x.key
      )

      const estaDeshabilitado = !!usuarioDisable

      return {
        ...usuario,
        disabled: estaDeshabilitado ? true : usuario.disabled,
        metadata: {
          ...usuario.metadata,
          tipo: usuarioDisable?.metadata?.tipo || usuario.metadata?.tipo || '',
        },
      }
    })
    return listaActualizada
  }

  const convertirListaOptionType = (
    users: UsuariosCompartirType[]
  ): optionType[] => {
    const usersOptionType = users.map((user) => ({
      key: user.idUsuario,
      value: user.idUsuario,
      label: user.nombre,
      metadata: {
        genero: user.genero,
        cargo: user.cargo,
        srcFoto: user.srcFoto,
        tipo: user.tipoParticipante,
      },
    }))
    return usersOptionType
  }

  return (
    <CompartirContext.Provider
      value={{
        tieneCompartidos,
        accionConsultarTieneCompartidos,
        consultaObtenerDetalleCompartido,
        accionAgregarUsuariosCompartidos,
        accionRemoverUsuarioCompartido,
        accionActualizarUsuarioCompartido,
        accionPeticionUsuariosParaCompartir,
        accionDejarDeCompartirDocHR,
        accionActualizarPermisosCompartir,
      }}
    >
      {children}
    </CompartirContext.Provider>
  )
}

export const useCompartir = () => useContext(CompartirContext)
