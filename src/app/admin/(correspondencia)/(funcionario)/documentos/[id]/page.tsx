'use client'
import React, { useEffect, useRef } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { DocumentoProvider } from '@/context/DocumentoProvider'
import { siteName } from '@/utils'
import { RevisarDocumento, RevisarDocumentoRef } from './RevisarDocumento'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos.css'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos-componentes.css'

export default function Page() {
  const params = useParams()
  const idDocumento = String(params.id)
  const searchParams = useSearchParams()
  const idPlantilla = searchParams.get('plantilla') || undefined
  const router = useRouter()
  const revisarDocumentoRef = useRef<RevisarDocumentoRef>(null)

  useEffect(() => {
    revisarDocumentoRef.current?.cargar({ idDocumento })
  }, [idDocumento, idPlantilla, router])

  return (
    <>
      <title>{`Documentos - ${siteName()}`}</title>
      <DocumentoProvider>
        <RevisarDocumento ref={revisarDocumentoRef} />
      </DocumentoProvider>
    </>
  )
}
