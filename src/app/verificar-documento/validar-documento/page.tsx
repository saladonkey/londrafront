'use client'
import { siteName } from '@/utils'
import ValidarDocumento from './ui/validarDocumento'

export default function Page() {
  return (
    <>
      <title>{`Verificar documento - ${siteName()}`}</title>

      <ValidarDocumento />
    </>
  )
}
