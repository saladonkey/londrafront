import React from 'react'
import { Box, Typography } from '@mui/material'
import { ConCopiaArchivoValorType } from './types'
import { RenderFormProps } from '..'

type Props = RenderFormProps<unknown, ConCopiaArchivoValorType, unknown>

export function ConCopiaArchivoForm({ value }: Props) {
  return (
    <>
      <Box mt={4} display={'flex'} flexDirection={'column'}>
        <Typography variant="caption">{value?.mosca}</Typography>
        <Typography variant="caption">Cc.: archivo</Typography>
      </Box>
    </>
  )
}
