'use client'

import { siteName } from '@/utils'
import VerificarDocumento from './ui/VerificarDocumento'

export default function Page() {
  return (
    <>
      <title>{`Verificar documento - ${siteName()}`}</title>
      <VerificarDocumento />
    </>
  )
}
