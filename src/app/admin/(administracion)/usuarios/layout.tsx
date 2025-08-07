'use client'
import { QueryParamsProvider } from '@/context/QueryParamsProvider'
import { UsuarioProvider } from '@/context/UsuarioProvider'
import { ReactNode } from 'react'

export default function PageLayout({ children }: { children: ReactNode }) {
  return (
    <QueryParamsProvider>
      <UsuarioProvider>{children}</UsuarioProvider>
    </QueryParamsProvider>
  )
}
