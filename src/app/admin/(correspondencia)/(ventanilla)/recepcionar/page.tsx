'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { MainContainer } from '@/components/containers'
import {
  CrearEditarSolicitudType,
  FormParams,
  FormularioSolicitudFisica,
} from './ui/formulario-solicitud-fisica'
import { Constantes } from '@/config/Constantes'
import { useSession } from '@/hooks'
import { ListarParametrosItemType } from './types'
import { Box } from '@mui/material'
import { delay, siteName } from '@/utils'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { DropzoneFile } from '@/components/archivos/Dropzone'
import {
  ConfirmRef,
  RecepcionadoConfirmDialog,
} from './ui/recepcionado-confirm-dialog'
import { TipoSolicitandeEnum } from '../../(solicitudes-externas)/solicitudes/crear-solicitud/types/solicitudesCRUDTypes'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'

export default function Page() {
  const { sesionPeticionDatos } = useSession()
  const [loading, setLoading] = useState(false)
  const [parametros, setParametros] = useState<FormParams>({
    tipoPersonaList: [],
  })
  const recepcionadoRef = useRef<ConfirmRef>(null)
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const crearSolicitud = async (solicitud: CrearEditarSolicitudType) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{ id: string }>({
      url: `${Constantes.baseUrl}/solicitudes`,
      tipo: 'POST',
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
    return datos
  }

  const crearSolicitudConCite = async (solicitud: CrearEditarSolicitudType) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      id: string
      cite: string
    }>({
      url: `${Constantes.baseUrl}/solicitudes/con-cite`,
      tipo: 'POST',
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
    return datos
  }

  const listarParametros = async (grupo: string) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<
      ListarParametrosItemType[]
    >({
      url: `${Constantes.baseUrl}/parametros/${grupo}/listado`,
    })
    await delay(500)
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
      <title>{`Recepcionar - ${siteName()}`}</title>
      <TituloTabla
        loading={loading}
        tituloPrincipal="Formulario de solicitud"
        mostrarVolverAtras
      />
      <Box>
        <FormularioSolicitudFisica
          loading={loading}
          parametros={parametros}
          accionRecepcionarDerivar={async (solicitud) => {
            const nuevaSolicitud = await crearSolicitud(solicitud)
            if (nuevaSolicitud) {
              cambiarDeRuta(`/admin/bandeja/hojas-ruta/${nuevaSolicitud.id}`)
            }
          }}
          accionRecepcionar={async (solicitud) => {
            const success = await crearSolicitudConCite(solicitud)
            if (success) {
              recepcionadoRef.current?.open({
                cite: success.cite,
                onAccept() {
                  cambiarDeRuta('/admin/bandeja')
                  return Promise.resolve(true)
                },
              })
            }
          }}
          accionCancelar={() => {
            cambiarDeRuta('/admin/bandeja')
          }}
        />
      </Box>
      <RecepcionadoConfirmDialog ref={recepcionadoRef} />
    </MainContainer>
  )
}
