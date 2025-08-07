'use client'
import { siteName } from '@/utils'
import SeguimientoSolicitudExterno from './ui/SeguimientoSolicitudExterno'

export default function Page() {
  return (
    <>
      <title>{`Seguimiento solicitud - ${siteName()}`}</title>
      <SeguimientoSolicitudExterno />
    </>
  )
}
