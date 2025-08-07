'use client'
import React, { useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { siteName } from '@/utils'
import {
  EditarDocumento,
  EditarDocumentoRef,
} from '../[id]/editar/EditarDocumento'
import { DocumentoProvider } from '@/context/DocumentoProvider'

export default function Page() {
  const searchParams = useSearchParams()
  const idPlantilla = searchParams.get('plantilla') || undefined
  const idHojaRuta = searchParams.get('hojaruta') || undefined
  const asuntoHojaRuta = searchParams.get('asuntoHR') || undefined
  const router = useRouter()
  const editarDocumentoRef = useRef<EditarDocumentoRef>(null)
  const idDocumentoDuplicar = searchParams.get('duplicar') || undefined

  useEffect(() => {
    editarDocumentoRef.current?.cargar({
      idPlantilla,
      idDocumento: '0',
      idHojaRutaAsociar: idHojaRuta,
      asuntoNuevaHojaRuta: asuntoHojaRuta
        ? decodeURIComponent(asuntoHojaRuta)
        : undefined,
      idDocumentoDuplicar,
    })
  }, [idPlantilla, router, idHojaRuta, idDocumentoDuplicar, asuntoHojaRuta])

  return (
    <>
      <title>{`Documentos - ${siteName()}`}</title>
      <DocumentoProvider>
        <EditarDocumento ref={editarDocumentoRef} />
      </DocumentoProvider>
    </>
  )
}
