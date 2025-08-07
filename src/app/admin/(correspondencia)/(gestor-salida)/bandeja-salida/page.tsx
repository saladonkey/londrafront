'use client'
import { siteName } from '@/utils'
import { TableHojasRutaComponent } from './ui/TablaHRSalida'

export default function Page() {
  return (
    <>
      <title>{`Hojas de ruta salida ~ ${siteName()}`}</title>
      <TableHojasRutaComponent />
    </>
  )
}
