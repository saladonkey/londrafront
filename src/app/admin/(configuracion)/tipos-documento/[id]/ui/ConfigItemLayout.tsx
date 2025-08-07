import React, { ReactNode } from 'react'
import { Box, ListItem, Paper, Typography, useTheme } from '@mui/material'
import { usePlantilla } from '@/context/PlantillaProvider'
import { ComponenteInfo } from '@/types/plantillaTypes'

interface LayoutProps {
  componente: ComponenteInfo
  posicion: number
  formEjemplo?: ReactNode
  formConfig?: ReactNode
  ocultarVistaPrevia: boolean
  ocultarPropiedades: boolean
}

const Layout: React.FC<LayoutProps> = ({
  componente,
  formEjemplo,
  formConfig,
  posicion,
  ocultarVistaPrevia,
  ocultarPropiedades,
}) => {
  const theme = useTheme()
  const { itemSeleccionado: itemSelected } = usePlantilla()
  const itemSeleccionado = itemSelected === posicion

  if (ocultarVistaPrevia) {
    return (
      <Box>
        <Box pt={2}>
          <Typography align="center" color={'text.primary'} fontWeight={'500'}>
            {componente.nombre}
          </Typography>
        </Box>
        {formConfig && (
          <Box mt={2}>
            <Paper>
              <Box px={2}>{formConfig}</Box>
            </Paper>
          </Box>
        )}
        {!formConfig && (
          <Box mt={2}>
            <Typography color={'text.disabled'} align="center">
              Este componente no tiene parámetros de configuración
            </Typography>
          </Box>
        )}
      </Box>
    )
  }

  return (
    <>
      <ListItem disablePadding>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start"
          width="100%"
          overflow={'hidden'}
        >
          <Box width={'100%'}>
            <Box width={'100%'}>{formEjemplo}</Box>
            {!ocultarPropiedades && formConfig && (
              <Box
                paddingX={2}
                style={{
                  borderTop: `solid 1px ${
                    itemSeleccionado ? theme.palette.divider : '#00000000'
                  }`,
                  height: `${itemSeleccionado ? '100%' : '0px'}`,
                }}
                overflow={'hidden'}
              >
                {formConfig}
              </Box>
            )}
          </Box>
        </Box>
      </ListItem>
    </>
  )
}

export const ConfigItemLayout = Layout
