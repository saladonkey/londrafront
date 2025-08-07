'use client'
import { useAuth } from '@/context/AuthProvider'
import { BaseQueryParamsProvider } from '@/context/BaseQueryParamsProvider'
import { ReactNode } from 'react'

export default function PageLayout({ children }: { children: ReactNode }) {
  const { modoVistaTablaSeleccionado } = useAuth()

  return (
    <BaseQueryParamsProvider modoPorDefecto={modoVistaTablaSeleccionado}>
      {children}
    </BaseQueryParamsProvider>
  )
}
