'use client'
import { useAuth } from '@/context/AuthProvider'
import { HojaRutaProvider } from '@/context/HojaRutaProvider'
import { SolicitudQueryParamsProvider } from '@/context/SolicitudQueryParamsProvider'
import { ReactNode } from 'react'

export default function PageLayout({ children }: { children: ReactNode }) {
  const { modoVistaTablaSeleccionado } = useAuth()
  return (
    <SolicitudQueryParamsProvider modoPorDefecto={modoVistaTablaSeleccionado}>
      <HojaRutaProvider>{children}</HojaRutaProvider>
    </SolicitudQueryParamsProvider>
  )
}
