import Timeline from '@mui/lab/Timeline'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineDot from '@mui/lab/TimelineDot'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import {
  CardSeguimientoSolicitud,
  ItemSeguimientoType,
} from './CardSeguimientoSolicitud'
import { Icono } from '@/components/Icono'

export interface SeguimientoSolicitudProps {
  seguimientoData: ItemSeguimientoType[]
  bgColorFondo?: string
  bgColorCard?: string
}

export const SeguimientoSolicitud = ({
  seguimientoData,
  bgColorFondo,
  bgColorCard,
}: SeguimientoSolicitudProps) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        bgcolor: bgColorFondo ? bgColorFondo : theme.palette.background.default,
        overflow: 'auto',
        alignContent: 'center',
      }}
    >
      <Timeline
        position={xs ? 'right' : 'alternate'}
        sx={{
          marginLeft: xs ? '-13vw' : '0px',
          mb: 5,
        }}
      >
        {seguimientoData.map((itemSeguimiento, index: number) => {
          const esUltimo = index === 0
          return (
            <TimelineItem key={index}>
              <TimelineSeparator>
                {index >= 0 && (
                  <TimelineConnector
                    sx={{ backgroundColor: theme.palette.divider }}
                  />
                )}
                <TimelineDot
                  variant="filled"
                  sx={{
                    backgroundColor:
                      itemSeguimiento.estado === 'PENDIENTE'
                        ? theme.palette.mode === 'light'
                          ? theme.palette.background.paper
                          : theme.palette.grey[700]
                        : theme.palette.primary.main,
                    color: theme.palette.getContrastText(
                      itemSeguimiento.estado === 'PENDIENTE'
                        ? theme.palette.mode === 'light'
                          ? theme.palette.background.paper
                          : theme.palette.grey[700]
                        : theme.palette.primary.main
                    ),
                  }}
                >
                  <Icono color="inherit">
                    {index === seguimientoData.length - 1
                      ? 'home'
                      : itemSeguimiento.estado === 'PENDIENTE'
                        ? 'more_horiz'
                        : 'check'}
                  </Icono>
                </TimelineDot>
                {index !== seguimientoData.length - 1 && (
                  <TimelineConnector
                    sx={{ backgroundColor: theme.palette.divider }}
                  />
                )}
              </TimelineSeparator>
              <TimelineContent>
                <Box
                  width={'100%'}
                  display={'flex'}
                  justifyContent={index % 2 === 0 ? 'left' : 'right'}
                >
                  <CardSeguimientoSolicitud
                    item={itemSeguimiento}
                    esUltimo={esUltimo}
                    bgColorCard={bgColorCard}
                  />
                </Box>
              </TimelineContent>
            </TimelineItem>
          )
        })}
      </Timeline>
    </Box>
  )
}
