'use client'
import React, { useRef } from 'react'
import { MainContainer } from '@/components/containers'
import { siteName } from '@/utils'
import { TiposDocumentoTable } from './ui/TiposDocumentoTable'
import { TableRefProps } from './ui/TiposDocumentoTable'
import {
  FormDialog as TipoDocumentoForm,
  FormRef,
} from './ui/TipoDocumentoForm'
import {
  ConfirmRef,
  ConfirmVistaPDF,
} from '@/components/modales/ConfirmVistaPDF'

export default function TiposDocumentoPage() {
  const tableRef = useRef<TableRefProps>(null)
  const formRef = useRef<FormRef>(null)
  const confirmRef = useRef<ConfirmRef>(null)

  return (
    <MainContainer>
      <title>{`Plantillas - ${siteName()}`}</title>
      <ConfirmVistaPDF ref={confirmRef} />
      <TipoDocumentoForm ref={formRef} />
      <TiposDocumentoTable
        ref={tableRef}
        formRef={formRef}
        confirmRef={confirmRef}
      />
    </MainContainer>
  )
}
