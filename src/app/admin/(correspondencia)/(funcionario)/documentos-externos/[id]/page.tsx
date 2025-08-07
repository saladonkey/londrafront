'use client'
import React, { useEffect } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { siteName } from '@/utils'
import { useDocumento } from '@/context/DocumentoProvider'
import { DocumentoExternoDoblePanel } from './DocumentoExternoDoblePanel'

export default function Page() {
  const params = useParams()
  const { cargarDocumentoExterno } = useDocumento()
  const idDocumento = String(params.id)
  const searchParams = useSearchParams()
  const cite = searchParams.get('citeExterno') || undefined

  useEffect(() => {
    cargarDocumentoExterno(idDocumento, cite)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idDocumento, cite])

  return (
    <>
      <title>{`Documentos externos - ${siteName()}`}</title>
      <DocumentoExternoDoblePanel />
    </>
  )
}
