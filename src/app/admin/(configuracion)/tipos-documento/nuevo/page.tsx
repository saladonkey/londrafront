'use client'
import React, { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { siteName } from '@/utils'
import { EditorPlantillas, EditorPlantillasRef } from '../[id]/EditorPlantillas'
import { PlantillaProvider } from '@/context/PlantillaProvider'

export default function Page() {
  const router = useRouter()
  const editarDocumentoRef = useRef<EditorPlantillasRef>(null)

  useEffect(() => {
    editarDocumentoRef.current?.cargar()
  }, [router])

  return (
    <>
      <title>{`Plantillas - ${siteName()}`}</title>
      <PlantillaProvider>
        <EditorPlantillas ref={editarDocumentoRef} />
      </PlantillaProvider>
    </>
  )
}
