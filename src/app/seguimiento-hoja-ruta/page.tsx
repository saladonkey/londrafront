'use client'

import { siteName } from '@/utils'
import SeguimientoTramiteExterno from './ui/SeguimientoTramiteExterno'

export default function Page() {
  return (
    <>
      <title>{`Seguimiento solicitud - ${siteName()}`}</title>
      <SeguimientoTramiteExterno />
    </>
  )
}
