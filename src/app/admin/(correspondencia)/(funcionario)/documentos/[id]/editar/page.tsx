'use client'
import React, { useEffect, useRef } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos.css'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos-componentes.css'
import { siteName } from '@/utils'
import { EditarDocumento, EditarDocumentoRef } from './EditarDocumento'
import { DocumentoProvider } from '@/context/DocumentoProvider'

export default function Page() {
  const params = useParams()
  const idDocumento = String(params.id)
  const searchParams = useSearchParams()
  const idPlantilla = searchParams.get('plantilla') || undefined
  const router = useRouter()
  const editarDocumentoRef = useRef<EditarDocumentoRef>(null)

  useEffect(() => {
    const vista = localStorage.getItem('_vista')
    editarDocumentoRef.current?.cargar({
      idPlantilla,
      idDocumento,
      vistaHTML: vista === 'HTML',
      vistaPDF: vista === 'PDF',
    })
  }, [idDocumento, idPlantilla, router])

  return (
    <>
      <title>{`Documentos - ${siteName()}`}</title>
      <DocumentoProvider>
        <EditarDocumento ref={editarDocumentoRef} />
      </DocumentoProvider>
    </>
  )
}
