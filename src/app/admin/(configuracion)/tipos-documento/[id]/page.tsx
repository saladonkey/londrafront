'use client'
import React, { useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos.css'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos-componentes.css'
import { siteName } from '@/utils'
import { EditorPlantillas, EditorPlantillasRef } from './EditorPlantillas'
import { PlantillaProvider } from '@/context/PlantillaProvider'

export default function Page() {
  const params = useParams()
  const idPlantilla = String(params.id)
  const router = useRouter()
  const editorPlantillasRef = useRef<EditorPlantillasRef>(null)

  useEffect(() => {
    const vista = localStorage.getItem('_vista')
    editorPlantillasRef.current?.cargar({
      idPlantilla,
      vistaHTML: vista === 'HTML',
      vistaPDF: vista === 'PDF',
    })
  }, [idPlantilla, router])

  return (
    <>
      <title>{`Plantillas - ${siteName()}`}</title>
      <PlantillaProvider>
        <EditorPlantillas ref={editorPlantillasRef} />
      </PlantillaProvider>
    </>
  )
}
