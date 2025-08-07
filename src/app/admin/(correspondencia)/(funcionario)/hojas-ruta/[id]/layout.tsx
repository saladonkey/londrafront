'use client'
import { HojaRutaProvider } from '@/context/HojaRutaProvider'
import { ReactNode } from 'react'
import { DocumentoProvider } from '@/context/DocumentoProvider'
import { QueryParamsProvider } from '@/context/QueryParamsProvider'

export default function PageLayout({ children }: { children: ReactNode }) {
  return (
    <QueryParamsProvider>
      <DocumentoProvider>
        <HojaRutaProvider>{children}</HojaRutaProvider>
      </DocumentoProvider>
    </QueryParamsProvider>
  )
}
