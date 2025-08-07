'use client'
import { siteName } from '@/utils'
import { TablaSolicitudesComponent } from './ui/TablaHojasRutaVentanilla'

export default function Page() {
  return (
    <>
      <title>{`Hojas de ruta ~ ${siteName()}`}</title>
      <TablaSolicitudesComponent etiqueta={null} />
    </>
  )
}
