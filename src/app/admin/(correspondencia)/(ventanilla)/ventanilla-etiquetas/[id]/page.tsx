'use client'
import { useParams } from 'next/navigation'
import { siteName } from '@/utils'
import { TablaSolicitudesComponent } from '../../bandeja/ui/TablaHojasRutaVentanilla'

export default function Page() {
  const params = useParams()
  const etiqueta = String(params.id)

  return (
    <>
      <title>{`Hojas de ruta ~ ${siteName()}`}</title>
      <TablaSolicitudesComponent etiqueta={etiqueta} />
    </>
  )
}
