'use client'
import { UsuarioProvider } from '@/context/UsuarioProvider'
import { ReactNode } from 'react'

export default function PageLayout({ children }: { children: ReactNode }) {
  return <UsuarioProvider>{children}</UsuarioProvider>
}
