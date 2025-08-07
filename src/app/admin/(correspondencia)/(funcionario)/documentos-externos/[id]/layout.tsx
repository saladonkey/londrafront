'use client'
import { ReactNode } from 'react'
import { DocumentoProvider } from '@/context/DocumentoProvider'

export default function PageLayout({ children }: { children: ReactNode }) {
  return <DocumentoProvider>{children}</DocumentoProvider>
}
