'use client'
import React, { ReactNode, Suspense } from 'react'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import { PerfilEntidadProvider } from '@/context/PerfilEntidadContext'
export default function InicioLayout({ children }: { children: ReactNode }) {
  return (
    <PerfilEntidadProvider>
      <Suspense fallback={<FullScreenLoading mensaje={'Cargando...'} />}>
        {children}
      </Suspense>
    </PerfilEntidadProvider>
  )
}
