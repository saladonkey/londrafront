'use client'
import { DocumentoProvider } from '@/context/DocumentoProvider'
import { TablaCompartidosConmigo } from './ui/TablaCompartidosConmigo'

export default function PageLayout() {
  return (
    <DocumentoProvider>
      <TablaCompartidosConmigo />
    </DocumentoProvider>
  )
}
