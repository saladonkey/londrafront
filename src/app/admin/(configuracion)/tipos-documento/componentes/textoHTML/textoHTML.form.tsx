import React, { useMemo } from 'react'
import { TextoHTMLConfigType, TextoHTMLValorType } from './types'
import { Box, Skeleton } from '@mui/material'
import { RenderFormProps } from '..'
import dynamic from 'next/dynamic'
import { useFormContext } from 'react-hook-form'
import { DocumentoForm } from '@/types/hojaRutaTypes'

type Props = RenderFormProps<TextoHTMLConfigType, TextoHTMLValorType, unknown>

export function TextoHTMLForm({ name, config, value }: Props) {
  const ComponentCkEditor = useMemo(
    () =>
      dynamic(() => import('@/components/ckEditor/editor'), {
        ssr: false,
        loading: () => (
          <Skeleton
            sx={{ borderRadius: 2 }}
            animation={'wave'}
            variant="rectangular"
            width="100%"
            height={100}
          />
        ),
      }),
    []
  )

  const { setValue } = useFormContext<DocumentoForm>()

  const handleChange = (newValue: string) => {
    if (!config.editable) return
    setValue(`doc.valores.${name}`, newValue)
  }

  return (
    <>
      <Box>
        <ComponentCkEditor
          id={`view-${config.requerido}-editorView`}
          defaultValue={config.editable ? value || config.texto : config.texto}
          disabled={!config.editable}
          ocultarToolbar={!config.editable}
          ocultarBordes={!config.editable}
          onChange={handleChange}
        />
      </Box>
    </>
  )
}
