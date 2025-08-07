'use client'
import { useAuth } from '@/context/AuthProvider'
import { DocumentoProvider } from '@/context/DocumentoProvider'
import { HojaRutaProvider } from '@/context/HojaRutaProvider'
import { SolicitudQueryParamsProvider } from '@/context/SolicitudQueryParamsProvider'
import { ReactNode } from 'react'

export default function PageLayout({ children }: { children: ReactNode }) {
  const { modoVistaTablaSeleccionado } = useAuth()
  return (
    <SolicitudQueryParamsProvider modoPorDefecto={modoVistaTablaSeleccionado}>
      <DocumentoProvider>
        <HojaRutaProvider>{children}</HojaRutaProvider>
      </DocumentoProvider>
    </SolicitudQueryParamsProvider>
  )
}
