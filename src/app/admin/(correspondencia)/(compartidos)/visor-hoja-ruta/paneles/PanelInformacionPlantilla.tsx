import React from 'react'
import { Box, Tab, Tabs } from '@mui/material'
import BadgeIcon from '@mui/icons-material/Badge'
import WidgetsIcon from '@mui/icons-material/Widgets'
import BallotIcon from '@mui/icons-material/Ballot'
import { SeccionComponentes } from './ui/secciones/SeccionComponentes'
import { SeccionPropiedades } from './ui/secciones/SeccionPropiedades'
import { SeccionInfoPlantilla } from './ui/secciones/SeccionInfoPlantilla'
import {
  SECCION_COMPONENTES,
  SECCION_INFO_PLANTILLA,
  SECCION_PROPIEDADES,
  usePlantilla,
} from '@/context/PlantillaProvider'

type Props = {
  componenteSeleccionado?: (index: string) => void
}

function PanelInformacionPlantillaComponent({ componenteSeleccionado }: Props) {
  const { seccionSeleccionada, cambiarSeccion } = usePlantilla()

  return (
    <>
      <Box
        sx={{
          borderLeft: (theme) => `solid ${theme.palette.divider} 1px`,
          height: '100%',
          overflow: 'auto',
        }}
      >
        <Tabs
          value={seccionSeleccionada}
          onChange={(event, newValue) => cambiarSeccion(newValue)}
          variant="fullWidth"
          textColor="primary"
          indicatorColor="primary"
          aria-label="Secciones"
        >
          <Tab icon={<BadgeIcon />} label="Plantilla" />
          <Tab icon={<WidgetsIcon />} label="Componentes" />
          <Tab icon={<BallotIcon />} label="Propiedades" />
        </Tabs>

        <Box
          sx={{
            p: 2,
            height: {
              xs: 'calc(100vh - 290px)',
              md: 'calc(100vh - 230px)',
            },
          }}
        >
          {seccionSeleccionada === SECCION_INFO_PLANTILLA && (
            <SeccionInfoPlantilla />
          )}
          {seccionSeleccionada === SECCION_COMPONENTES && (
            <SeccionComponentes
              componenteSeleccionado={componenteSeleccionado}
            />
          )}
          {seccionSeleccionada === SECCION_PROPIEDADES && (
            <SeccionPropiedades
              componenteSeleccionado={componenteSeleccionado}
            />
          )}
        </Box>
      </Box>
    </>
  )
}

export const PanelInformacionPlantilla = PanelInformacionPlantillaComponent
