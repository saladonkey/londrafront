import React from 'react'
import { CiteConfigType, CiteValorType } from './types'
import { Box, Typography, useTheme } from '@mui/material'
import Image from 'next/legacy/image'
import { Constantes } from '@/config/Constantes'
import { ItemName, RenderFormProps } from '..'

type Props = RenderFormProps<CiteConfigType, CiteValorType, unknown>

export function CiteForm({ value, config }: Props) {
  const theme = useTheme()
  return (
    <Box id={`${ItemName.cite}-form`}>
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <Box style={{ textAlign: 'left' }}>
          {config.cite && (
            <>
              <Typography variant="body1" sx={{ marginY: 0 }} fontWeight={500}>
                CITE:
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  marginTop: 0,
                  color:
                    value.cite === '[CITE_DOCUMENTO]' ? 'GrayText' : 'inherit',
                }}
              >
                {value.cite || ''}
              </Typography>
            </>
          )}

          {config.hojaRuta && (
            <>
              <Typography
                variant="body1"
                sx={{ marginY: 0, marginTop: config.cite ? '1rem' : 0 }}
                fontWeight={500}
              >
                HOJA DE RUTA:
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  marginTop: 0,
                  color:
                    value.hojaRuta === '[CITE_HOJA_RUTA]'
                      ? 'GrayText'
                      : 'inherit',
                }}
              >
                {value.hojaRuta || ''}
              </Typography>
            </>
          )}
          {config.fecha && (
            <>
              <Typography
                variant="body1"
                sx={{ marginY: 0, marginTop: config.cite ? '1rem' : 0 }}
                fontWeight={500}
              >
                FECHA:
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  marginTop: 0,
                  color: value.fecha === '[FECHA]' ? 'GrayText' : 'inherit',
                }}
              >
                {value.fecha || ''}
              </Typography>
            </>
          )}
        </Box>

        <Box
          style={{
            textAlign: 'right',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {config.codigo && (
            <>
              <Box
                bgcolor={
                  theme.palette.mode === 'light'
                    ? 'none'
                    : theme.palette.background.paper
                }
                width={110}
                height={110}
              >
                <Image
                  src={`${Constantes.sitePath}/qr-example/qr-example.png`}
                  alt="Código qr documento"
                  width={110}
                  height={110}
                />
              </Box>
              <Typography
                variant="body1"
                sx={{
                  marginY: 0,
                  marginTop: 1,
                  color: value.codigo === '[CÓDIGO]' ? 'GrayText' : 'inherit',
                }}
              >
                {value.codigo || ''}
              </Typography>
            </>
          )}
        </Box>
      </Box>
    </Box>
  )
}
