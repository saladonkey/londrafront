'use client'
import { DocumentoQueryParamsProvider } from '@/context/DocumentoQueryParamsProvider'
import { ReactNode } from 'react'

export default function PageLayout({ children }: { children: ReactNode }) {
  return <DocumentoQueryParamsProvider>{children}</DocumentoQueryParamsProvider>
}
