import React from 'react'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { alpha, Box, Button, Typography, useTheme } from '@mui/material'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { Icono } from '@/components/Icono'

type Props = RenderConfigProps

export function ReferenciaExternaConfig(props: Props) {
  const { modoLectura } = props
  const theme = useTheme()

  const renderFormEjemplo = () => {
    return (
      <Box>
        <Box
          py={2}
          px={2}
          border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
          borderRadius={2}
        >
          <Box>
            <AlertCustomV2
              mensaje={
                <Box>
                  <Typography>
                    En esta sección puede referenciar uno o varios{' '}
                    <strong>documentos de Londra</strong> y/o{' '}
                    <strong>documentos del Sistema de Plantillas</strong> a
                    través de su CITE.
                  </Typography>
                </Box>
              }
              variant="info"
            />
          </Box>

          <Box mt={2} gap={2} display="flex">
            <Button
              variant="outlined"
              size="small"
              sx={{ border: `solid ${alpha(theme.palette.divider, 0.3)} 1px` }}
              color="inherit"
              disabled
              startIcon={<Icono color="inherit">add</Icono>}
            >
              Referencia(s)
            </Button>

            <Button
              variant="outlined"
              size="small"
              sx={{ border: `solid ${alpha(theme.palette.divider, 0.3)} 1px` }}
              color="inherit"
              disabled
              startIcon={<Icono color="inherit">settings</Icono>}
            >
              Agregar en lote
            </Button>
          </Box>
        </Box>
      </Box>
    )
  }

  if (modoLectura) return <>{renderFormEjemplo()}</>

  return (
    <>
      <ConfigItemLayout {...props} formEjemplo={renderFormEjemplo()} />
    </>
  )
}
