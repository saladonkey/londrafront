'use client'
import React, { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { siteName } from '@/utils'
import { useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { MainContainer } from '@/components/containers'
import { SeguimientoSolicitud } from './SeguimientoSolicitud'
import { ItemSeguimientoType } from './CardSeguimientoSolicitud'

type SeguimientoSolicitudResponse = {
  hojaRuta: {
    id: string
    cite: string
    asunto: string
    estado: string
  }
  seguimiento: Array<ItemSeguimientoType>
}

export default function Page() {
  const params = useParams()
  const { sesionPeticionDatos } = useSession()
  const idHojaRuta = String(params.id)

  const [hojaRuta, setHojaRuta] = useState<any>()
  const [datosSeguimiento, setDatosSeguimiento] = useState<
    ItemSeguimientoType[]
  >([])

  const consultaCargarSeguimiento = async (idHojaRuta: string) => {
    const { esCorrecto, datos } =
      await sesionPeticionDatos<SeguimientoSolicitudResponse>({
        url: `${Constantes.baseUrl}/seguimiento/solicitudes/${idHojaRuta}`,
      })
    if (!esCorrecto || !datos) {
      return
    }

    setHojaRuta(datos.hojaRuta)
    setDatosSeguimiento([...datos.seguimiento.reverse()])
  }

  useEffect(() => {
    const init = () => {
      consultaCargarSeguimiento(idHojaRuta)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idHojaRuta])

  return (
    <MainContainer>
      <title>{`HojaRutas - ${siteName()}`}</title>
      <TituloTabla
        mostrarVolverAtras
        tituloPrincipal={`Seguimiento de Solicitud`}
        tituloSecundario={hojaRuta ? hojaRuta.cite : 'Módulo de seguimiento'}
      />
      <SeguimientoSolicitud seguimientoData={datosSeguimiento} />
    </MainContainer>
  )
}
