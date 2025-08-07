'use client'

import { QueryParamsProvider } from '@/context/QueryParamsProvider'
import { ReactElement } from 'react'

export default function PageLayout({ children }: { children: ReactElement }) {
  return <QueryParamsProvider>{children}</QueryParamsProvider>
}
