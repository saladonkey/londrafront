'use client'
import React, { useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { siteName } from '@/utils'
import { HojaRutaProvider } from '@/context/HojaRutaProvider'
import { VisorSolicitud, VisorSolicitudRef } from './VisorSolicitud'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos.css'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos-componentes.css'

export default function Page() {
  const params = useParams()
  const idHojaRuta = String(params.id)
  const router = useRouter()
  const visorSolicitudRef = useRef<VisorSolicitudRef>(null)

  useEffect(() => {
    if (idHojaRuta) {
      visorSolicitudRef.current?.cargar({ idHojaRuta })
    }
  }, [idHojaRuta, router])

  return (
    <>
      <title>{`Solicitudes - ${siteName()}`}</title>
      <HojaRutaProvider>
        <VisorSolicitud ref={visorSolicitudRef} />
      </HojaRutaProvider>
    </>
  )
}
