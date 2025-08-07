import React from 'react'
import { TituloConfigType } from './types'
import { Box, Typography } from '@mui/material'
import { ItemName, RenderFormProps } from '..'

type Props = RenderFormProps<TituloConfigType, unknown, unknown>

export function TituloForm({ config }: Props) {
  return (
    <>
      <Box id={`${ItemName.titulo}-form`}>
        <Typography
          variant="h5"
          fontWeight={config.textWeight}
          align={config.position}
          fontSize={config.textSize}
        >
          {config.titulo}
        </Typography>
      </Box>
    </>
  )
}
