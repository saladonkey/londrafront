'use client'
import { useParams } from 'next/navigation'
import { siteName } from '@/utils'
import { TableHojasRutaComponent } from '../../bandeja-salida/ui/TablaHRSalida'

export default function Page() {
  const params = useParams()
  const etiqueta = String(params.id)

  return (
    <>
      <title>{`Hojas de ruta ~ ${siteName()}`}</title>
      <TableHojasRutaComponent etiqueta={etiqueta} />
    </>
  )
}
