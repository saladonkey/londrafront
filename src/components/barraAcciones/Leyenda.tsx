import { Box, Button, Divider, Grid, Typography, useTheme } from '@mui/material'
import { Icono } from '@/components/Icono'
import { AccionItem } from '@/types/hojaRutaTypes'
import { IconoTooltip } from '../botones/IconoTooltip'
import { useState } from 'react'

type Props = {
  acciones: AccionItem[]
}

export const Leyenda = ({ acciones }: Props) => {
  const theme = useTheme()
  const [menuExpandido, setMenuExpandido] = useState(false)

  const handleMenuExpandido = () => {
    setMenuExpandido(!menuExpandido)
  }

  if (acciones.length === 0) {
    return <></>
  }

  return (
    <Box
      position={'absolute'}
      top={0}
      left={0}
      zIndex={2}
      margin={2}
      padding={1}
    >
      <Box
        sx={{
          paddingTop: 1,
          paddingLfeft: 1,
          paddingRight: 1,
          marginLeft: 1,
        }}
      >
        <IconoTooltip
          accion={handleMenuExpandido}
          titulo={
            menuExpandido
              ? 'Contraer menú de acciones'
              : 'Expandir menú de acciones'
          }
          icono={menuExpandido ? 'keyboard_arrow_left' : 'keyboard_arrow_right'}
          name={'btn-expandir-acciones'}
          id={'btn-expandir-acciones'}
          placement="right"
          color="inherit"
        />
      </Box>
      <Box
        display={'flex'}
        flexDirection={'column'}
        borderRadius={2}
        marginRight={0}
        padding={1}
        sx={{
          backgroundColor: theme.palette.background.default,
          width: menuExpandido ? '186px' : '58px',
          transition: 'all .25s ease-in-out',
          overflow: 'hidden',
        }}
      >
        <Grid
          container
          direction={'column'}
          style={{
            background: theme.palette.background.paper,
            borderRadius: '8px',
            border: `solid ${theme.palette.divider} 1px`,
            overflow: 'hidden',
          }}
        >
          {acciones.map((accion, accionIndex) => {
            if (accion.tipoAccion === 'divider') {
              return (
                <Grid
                  key={`accion-${accion.name}-${accionIndex}`}
                  item
                  xs={2}
                  sm={2}
                  md={2}
                >
                  <Divider />
                </Grid>
              )
            }
            if (!menuExpandido) {
              return (
                <IconoTooltip
                  key={`accion-${accion.name}-${accionIndex}`}
                  accion={accion.onClick}
                  titulo={accion.label}
                  icono={accion.icono}
                  name={accion.name}
                  id={accion.name}
                  desactivado={accion.disabled}
                  placement="right"
                  color={accion.seleccionado ? 'primary' : 'secondary'}
                />
              )
            }
            return (
              <Grid
                key={`accion-${accion.name}-${accionIndex}`}
                item
                xs={2}
                sm={2}
                md={2}
              >
                <Button
                  fullWidth
                  sx={{
                    color: accion.seleccionado ? 'primary.main' : undefined,
                    justifyContent: 'left',
                    height: '38px',
                    marginLeft: '4px',
                  }}
                  color="inherit"
                  startIcon={<Icono color="inherit">{accion.icono}</Icono>}
                  onClick={accion.onClick}
                >
                  <Typography noWrap>{accion.label}</Typography>
                </Button>
              </Grid>
            )
          })}
        </Grid>
      </Box>
    </Box>
  )
}
