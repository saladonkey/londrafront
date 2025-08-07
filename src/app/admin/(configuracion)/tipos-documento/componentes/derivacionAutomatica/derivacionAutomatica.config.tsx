import React from 'react'
import {
  alpha,
  Box,
  Button,
  Checkbox,
  Typography,
  useTheme,
} from '@mui/material'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { Icono } from '@/components/Icono'

type Props = RenderConfigProps

export function DerivacionAutomaticaConfig(props: Props) {
  const { modoLectura } = props
  const theme = useTheme()
  const renderFormEjemplo = () => {
    return (
      <>
        <Box
          py={2}
          px={2}
          border={`solid ${alpha(theme.palette.divider, 0.3)} 1px`}
          borderRadius={4}
        >
          <Box display={'flex'} alignItems={'center'}>
            <Typography fontWeight={'medium'}>
              Derivar hoja de ruta automáticamente
            </Typography>
            <Checkbox checked={true} disabled />
          </Box>

          <Box mt={2}>
            <AlertCustomV2
              mensaje={
                <Box>
                  <Typography>
                    La <strong>hoja de ruta</strong> a la que pertenece este
                    documento <strong>será derivada automáticamente</strong> a
                    uno o varios destinatarios después de que este documento
                    haya sido revisado y aprobado por todos los participantes
                    del proceso de aprobación.
                  </Typography>
                  <Typography sx={{ mt: 2 }}>
                    Esta información NO será visible en el PDF del documento
                    final.
                  </Typography>
                </Box>
              }
              variant="info"
            />
          </Box>

          <Box mt={2}>
            <Button
              variant="outlined"
              size="small"
              sx={{ border: `solid ${alpha(theme.palette.divider, 0.3)} 1px` }}
              color="inherit"
              disabled
              startIcon={<Icono color="inherit">add</Icono>}
            >
              Destinatario(s)
            </Button>
          </Box>
        </Box>
      </>
    )
  }

  if (modoLectura) return <>{renderFormEjemplo()}</>

  return <ConfigItemLayout {...props} formEjemplo={renderFormEjemplo()} />
}
