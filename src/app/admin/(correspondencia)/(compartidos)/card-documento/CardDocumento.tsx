import { BotonAcciones } from '@/components/botones/BotonAcciones'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { useEstado } from '@/hooks/useEstado'
import { AccionItem, DocumentoInfo } from '@/types/hojaRutaTypes'
import {
  alpha,
  Badge,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Divider,
  Typography,
  useTheme,
} from '@mui/material'

type Props = {
  data: DocumentoInfo
  accionSeleccionar?: () => void
  seleccionado?: boolean
  accionesMenu?: AccionItem[]
  ocultarAdjuntos?: boolean
}

export const CardDocumento = ({
  data,
  accionSeleccionar,
  seleccionado,
  accionesMenu,
}: Props) => {
  const theme = useTheme()
  const estado = useEstado().getEstadoDocumento(data.estado)

  return (
    <Badge color="primary" variant="dot" invisible={!data.requiereAtencion}>
      <Box
        position={'relative'}
        sx={{
          width: '150px',
          height: '210px',
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Card
          sx={{
            borderRadius: 0,
            width: '100%',
            height: '100%',
            '&:hover': {
              boxShadow:
                '0px 3px 3px -2px rgba(0,0,0,0.2),0px 3px 4px 0px rgba(0,0,0,0.14),0px 1px 8px 0px rgba(0,0,0,0.12)',
            },
            borderWidth: 1,
            borderStyle: seleccionado ? 'solid' : undefined,
            borderColor: seleccionado
              ? theme.palette.primary.light
              : 'transparent',
            backgroundColor: seleccionado
              ? alpha(theme.palette.primary.light, 0.1)
              : undefined,
            overflow: 'inherit',
          }}
          elevation={seleccionado ? 2 : undefined}
        >
          <CardContent sx={{ margin: 0, padding: 0, height: '100%' }}>
            <Box
              height={'100%'}
              sx={{
                border: `solid ${theme.palette.divider} 1px`,
                transition: 'all .5s ease',
              }}
            >
              <Box
                sx={{
                  transition: 'all .5s ease',
                  color: seleccionado ? theme.palette.primary.main : undefined,
                }}
                width={'100%'}
                height={'24px'}
                display={'flex'}
                alignItems={'center'}
                px={1}
              >
                <CiteCustom
                  maxWidth="100%"
                  maxWidthNoNuevo="90%"
                  tipo={'documento'}
                  cite={data.cite}
                  tieneBorde={false}
                  tipoCopia={'icono'}
                  textVariant={'subtitle2'}
                  color={'text.primary'}
                />
              </Box>

              <Divider
                sx={{
                  transition: 'all .5s ease',
                  backgroundColor: seleccionado
                    ? theme.palette.primary.main
                    : undefined,
                }}
              />

              <CardActionArea onClick={accionSeleccionar}>
                <Box
                  p={1}
                  display={'flex'}
                  flexDirection={'column'}
                  justifyContent={'start'}
                  height={'152px'}
                >
                  <TooltipCustom
                    title={data.asunto}
                    placement={'top'}
                    closeDelayDispositivoTactil={3000}
                  >
                    <Typography
                      color={'inherit'}
                      align="center"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitBoxOrient: 'vertical',
                        WebkitLineClamp: 6,
                      }}
                    >
                      {data.asunto}
                    </Typography>
                  </TooltipCustom>
                </Box>
              </CardActionArea>

              <Box
                position={'absolute'}
                bottom={0}
                left={0}
                right={0}
                display={'flex'}
                width={'100%'}
                height={'32px'}
                alignItems={'center'}
              >
                <Box mr="auto" pl={1}>
                  <Typography
                    color={'inherit'}
                    align="left"
                    variant="caption"
                    noWrap
                  >
                    {data.estado && (
                      <Box
                        sx={{
                          px: '4px',
                          borderRadius: 1,
                          color: theme.palette.getContrastText(estado.color),
                          bgcolor: estado.color,
                          maxWidth: '100px',
                        }}
                      >
                        <Typography noWrap variant="caption" component={'p'}>
                          {estado.label}
                        </Typography>
                      </Box>
                    )}
                  </Typography>
                </Box>
                {accionesMenu && accionesMenu.length > 0 && (
                  <Box>
                    <BotonAcciones
                      id={'agregarModuloSeccion'}
                      key={'agregarModuloSeccion'}
                      icono={'more_vert'}
                      texto={''}
                      variante={'icono'}
                      label={'Más acciones'}
                      color="action"
                      acciones={accionesMenu.map((accion, accionIndex) => {
                        return {
                          id: `accion-${accionIndex}`,
                          mostrar: true,
                          titulo: accion.label,
                          accion: accion.onClick,
                          desactivado: accion.disabled,
                          icono: accion.icono,
                          name: accion.label,
                        }
                      })}
                    />
                  </Box>
                )}
              </Box>
            </Box>
          </CardContent>
          <CardActionArea />
        </Card>
      </Box>
    </Badge>
  )
}
