'use client'
import { useAuth } from '@/context/AuthProvider'
import { SolicitudCiudadanoParamsProvider } from '@/context/SolicitudCiudadanoQueryParamsProvider'
import { ReactNode } from 'react'

export default function PageLayout({ children }: { children: ReactNode }) {
  const { modoVistaTablaSeleccionado } = useAuth()

  return (
    <SolicitudCiudadanoParamsProvider
      modoPorDefecto={modoVistaTablaSeleccionado}
    >
      {children}
    </SolicitudCiudadanoParamsProvider>
  )
}
