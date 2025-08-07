'use client'
import { DocumentoProvider } from '@/context/DocumentoProvider'
import { DocumentoQueryParamsProvider } from '@/context/DocumentoQueryParamsProvider'
import { ReactNode } from 'react'

export default function PageLayout({ children }: { children: ReactNode }) {
  return (
    <DocumentoQueryParamsProvider>
      <DocumentoProvider>{children}</DocumentoProvider>
    </DocumentoQueryParamsProvider>
  )
}
