'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { MainContainer } from '@/components/containers'
import {
  CrearEditarSolicitudType,
  FormParams,
  FormularioSolicitudFisica,
  TipoInstitucionEnum,
  TipoPersonaEnum,
} from '../ui/formulario-solicitud-fisica'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { ListarParametrosItemType, ObtenerSolicitudType } from '../types'
import { delay, siteName } from '@/utils'
import { Box } from '@mui/material'
import { DropzoneFile } from '@/components/archivos/Dropzone'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { TipoSolicitandeEnum } from '../../../(solicitudes-externas)/solicitudes/crear-solicitud/types/solicitudesCRUDTypes'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'

export default function Page() {
  const params = useParams()
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const idSolicitud = String(params.id)
  const { sesionPeticionDatos } = useSession()
  const [loading, setLoading] = useState(false)
  const [solicitud, setSolicitud] = useState<CrearEditarSolicitudType>()
  const [parametros, setParametros] = useState<FormParams>({
    tipoPersonaList: [],
  })

  const obtenerSolicitud = async (idSolicitud: string) => {
    setLoading(true)
    await delay(500)
    const { esCorrecto, datos } =
      await sesionPeticionDatos<ObtenerSolicitudType>({
        url: `${Constantes.baseUrl}/solicitudes/${idSolicitud}`,
        tipo: 'GET',
      })
    setLoading(false)
    if (!esCorrecto || !datos) return
    const datosSolicitud: CrearEditarSolicitudType = {
      asunto: datos.asunto,
      tipoPersona: datos.tipoPersona as TipoPersonaEnum,
      archivos: JSON.stringify(datos.adjuntos),
      correo: datos.correo,
      idGobBo: datos.idGobBo,
      nombreInstitucion: datos.institucion,
      observaciones: datos.observaciones,
      citeReferencial: datos.citeReferencial,
      cargo: datos.cargo,
      remitente: datos.remitente,
      tipoInstitucion: datos.tipoInstitucion as TipoInstitucionEnum,
    }
    setSolicitud(datosSolicitud)
    return datosSolicitud
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const obtenerSolicitudCallback = useCallback(obtenerSolicitud, [])

  const modificarSolicitud = async (solicitud: CrearEditarSolicitudType) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/solicitudes/${idSolicitud}`,
      tipo: 'PUT',
      body: {
        ...solicitud,
        archivos: solicitud.archivos
          ? JSON.parse(solicitud.archivos).map((arch: DropzoneFile) => ({
              uuid: arch.nombreUUID,
              nombre: arch.nombreOriginal,
            }))
          : [],
      },
      mostrarMensajeExito: true,
    })
    setLoading(false)
    if (!esCorrecto || !datos) return
    return datos.id
  }

  useEffect(() => {
    obtenerSolicitudCallback(idSolicitud)
  }, [obtenerSolicitudCallback, idSolicitud])

  const listarParametros = async (grupo: string) => {
    setLoading(true)
    await delay(500)
    const { esCorrecto, datos } = await sesionPeticionDatos<
      ListarParametrosItemType[]
    >({
      url: `${Constantes.baseUrl}/parametros/${grupo}/listado`,
    })
    setLoading(false)
    if (!esCorrecto || !datos) {
      return
    }
    const parametrosNuevo: FormParams = {
      tipoPersonaList: datos
        .filter((item) =>
          [
            TipoSolicitandeEnum.ENTIDAD_PRIVADA,
            TipoSolicitandeEnum.ENTIDAD_PUBLICA,
            TipoSolicitandeEnum.PERSONA_NATURAL,
          ].includes(item.codigo as TipoSolicitandeEnum)
        )
        .map((item) => ({
          key: item.codigo,
          value: item.codigo,
          label:
            item.codigo === TipoSolicitandeEnum.ENTIDAD_PRIVADA
              ? 'Entidad Privada/Otro'
              : item.nombre,
        })),
    }
    setParametros(parametrosNuevo)
    return parametrosNuevo
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const listarParametrosCallback = useCallback(listarParametros, [])

  useEffect(() => {
    listarParametrosCallback('SOLICITANTE')
  }, [listarParametrosCallback])

  return (
    <MainContainer>
      <title>{`Editar solicitud - ${siteName()}`}</title>
      <TituloTabla
        loading={loading}
        tituloPrincipal="Formulario de solicitud"
        mostrarVolverAtras
      />

      <Box>
        <FormularioSolicitudFisica
          loading={loading}
          solicitud={solicitud}
          parametros={parametros}
          accionSiguiente={async (solicitud) => {
            const success = await modificarSolicitud(solicitud)
            if (success) {
              cambiarDeRuta(`/admin/bandeja/hojas-ruta/${idSolicitud}`)
            }
          }}
          accionCancelar={() => {
            cambiarDeRuta('/admin/bandeja')
          }}
        />
      </Box>
    </MainContainer>
  )
}
