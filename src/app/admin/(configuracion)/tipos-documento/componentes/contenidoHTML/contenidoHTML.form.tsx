import React, { useMemo } from 'react'
import { ContenidoHTMLConfigType, ContenidoHTMLValorType } from './types'
import dynamic from 'next/dynamic'
import { Box, Skeleton, Typography } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { useFormContext } from 'react-hook-form'
import { DocumentoForm } from '@/types/hojaRutaTypes'

type Props = RenderFormProps<
  ContenidoHTMLConfigType,
  ContenidoHTMLValorType,
  unknown
>

export function ContenidoHTMLForm({ name, value, config, disabled }: Props) {
  const ComponentCkEditor = useMemo(
    () =>
      dynamic(() => import('@/components/ckEditor/editor'), {
        ssr: false,
        loading: () => (
          <Skeleton
            sx={{ borderRadius: 2, color: 'red' }}
            title="Cargando..."
            animation={'wave'}
            variant="rectangular"
            width="100%"
            height={300}
          />
        ),
      }),
    []
  )

  const { setValue } = useFormContext<DocumentoForm>()

  const handleChange = (newValue: string) => {
    setValue(`doc.valores.${name}`, newValue)
  }

  return (
    <Box id={`${ItemName.contenidoHTML}-form`}>
      {config.titulo && (
        <Box mb={1}>
          <Typography variant="body1" fontWeight={500}>
            {config.titulo}
          </Typography>
        </Box>
      )}
      <Box>
        <ComponentCkEditor
          id={`${name}`}
          defaultValue={value}
          disabled={disabled}
          onChange={handleChange}
        />
      </Box>
    </Box>
  )
}
