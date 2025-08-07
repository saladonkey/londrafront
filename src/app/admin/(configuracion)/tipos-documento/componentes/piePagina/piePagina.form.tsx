import React, { useMemo } from 'react'
import { Box, Skeleton } from '@mui/material'
import { ItemName, RenderFormProps } from '..'
import { PiePaginaConfigType } from './types'
import dynamic from 'next/dynamic'

type Props = RenderFormProps<PiePaginaConfigType, unknown, unknown>

export function PiePaginaForm({ name, config, disabled }: Props) {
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

  return (
    <Box id={`${ItemName.piePagina}-form`}>
      <Box>
        <ComponentCkEditor
          id={`${name}`}
          defaultValue={config.piePagina}
          disabled={disabled}
        />
      </Box>
    </Box>
  )
}
