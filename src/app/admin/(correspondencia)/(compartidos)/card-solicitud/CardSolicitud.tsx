import { Badge, Typography, Box, Checkbox, Grid, useTheme } from '@mui/material'
import {
  AccionItem,
  EstadoHojaRuta,
  HojaRutaCRUDType,
} from '@/types/hojaRutaTypes'
import {
  CallMissedOutgoing,
  MoreTimeOutlined,
  NotificationsActiveOutlined,
  Person2,
  TaskAltOutlined,
  UpdateOutlined,
  FactCheck,
} from '@mui/icons-material'

import * as React from 'react'
import StyleCards from './StyleCards'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { useEstado } from '@/hooks/useEstado'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import dayjs from 'dayjs'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { ListaAcciones } from '@/components/datatable/ListaAcciones'
import { obtenerFecha } from '@/utils/fechas'
type Props = {
  solicitud: HojaRutaCRUDType
  acciones: Array<AccionItem>
  tabValue?: number | undefined
  accionSeleccionar?: (seleccionado?: boolean) => void
  seleccionado?: boolean
  ocultarCheckSeleccion?: boolean
  laoding?: boolean
}

export const CardSolicitud = ({
  solicitud,
  acciones,
  tabValue,
  accionSeleccionar,
  seleccionado,
  ocultarCheckSeleccion,
  laoding,
}: Props) => {
  const { renderEtiquetas, renderEtiquetasUsuario } = StyleCards()

  const theme = useTheme()
  const estadoHR = useEstado().getEstadoHojaRuta(solicitud.estado)

  const checkCiteAccion = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (accionSeleccionar) {
      accionSeleccionar(event.target.checked)
    }
  }

  const accionRevisarSolicitud = () => {
    const accionRevisar = acciones.find(
      (accion) => accion.name === 'revisar' || accion.name === 'ver'
    )
    if (accionRevisar && accionRevisar.onClick) {
      accionRevisar.onClick()
    }
  }

  return (
    <Grid
      container
      sx={{
        padding: '5px',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '180px',
        '&:hover .row-actions': {
          visibility: 'inherit',
        },
      }}
    >
      <Grid
        container
        sx={{
          display: 'flex',
          flexDirection: 'row',
          p: '0px',
          m: '0px',
        }}
      >
        <Box
          sx={{
            background: theme.palette.background.paper,
            pt: '2px',
            pb: '2px',
            pl: '5px',
            borderTopLeftRadius: '5px',
            borderTopRightRadius: '20px 5px',
            alignItems: 'center',
            width: '60%',
            display: 'flex',
          }}
        >
          {!ocultarCheckSeleccion && (
            <Box>
              <Checkbox
                checked={seleccionado}
                sx={{
                  p: '0px',
                  mr: '5px',
                  '&.Mui-checked': {
                    color: theme.palette.primary.light,
                  },
                }}
                onChange={checkCiteAccion}
                name={'check'}
              />
            </Box>
          )}
          <Box
            sx={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'row',
              width: 'fit-content',
              maxWidth: '100%',
              minWidth: '30px',
              alignItems: 'center',
              p: 0,
              m: 0,
            }}
          >
            <CiteCustom
              maxWidth="100%"
              maxWidthNoNuevo="85%"
              tipo={'hojaRuta'}
              cite={solicitud.cite}
              citePadre={solicitud.citeHojaRutaPadre}
              tieneBorde={false}
              tipoCopia={'icono'}
              color={'text.primary'}
              textVariant={'subtitle2'}
            />
          </Box>
        </Box>

        <Box
          sx={{
            background: theme.palette.background.paper,
            color: 'white',
            //maxWidth: '20%',
            minWidth: '30px',
            mt: '3px',
            ml: '-1px',
            pb: '10px',
            mb: '-5px',
            mr: '10px',
            clipPath: 'polygon(0 0, 0 0, 100% 100%, 80% 100%, 0% 100%)',
          }}
        ></Box>
      </Grid>
      <Grid
        container
        sx={{
          p: '5px 5px 0px 5px',
          position: 'relative',
          borderRadius: '0px 10px 10px 10px',
          backgroundColor: theme.palette.background.paper,
          boxShadow: '5px 5px 5px rgba(0, 0, 0, 0.2)',
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
        onClick={accionRevisarSolicitud}
      >
        <Grid
          container
          sx={{
            textAlign: 'center',
            p: '0px 3px 3px 3px',
            justifyContent: 'space-between',
          }}
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          <TooltipOverflow
            text={solicitud.asunto}
            fontSize={'14px'}
            mostrarIcono={true}
          />
        </Grid>

        <Grid
          container
          sx={{
            p: '10px',
            position: 'relative',
            borderRadius: '10px',
            backgroundColor: theme.palette.background.default,
            flexGrow: 1,
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Grid
            container
            sx={{
              flexGrow: 1,
              alignItems: 'center',
            }}
          >
            {solicitud.estado === EstadoHojaRuta.EN_PROCESO &&
              tabValue === 0 && (
                <>
                  {solicitud.revisionesDocumento &&
                  solicitud.revisionesDocumento?.length >= 1 ? (
                    <>
                      {renderEtiquetasUsuario(
                        Person2,
                        `${solicitud.revisionesDocumento[0]?.tarea}`,
                        'documento',
                        solicitud.revisionesDocumento[0]?.usuario
                          ?.nombrePersona || '',
                        solicitud.revisionesDocumento[0]?.usuario
                          ?.nombreParticipante || '',
                        dayjs(
                          solicitud.revisionesDocumento[0]?.usuario
                            ?.fechaAsignacion
                        ).format('DD/MM/YYYY') || ''
                      )}
                    </>
                  ) : (
                    <>
                      {solicitud.valorDerivadoPor?.tipoParticipante ===
                      'USUARIO' ? (
                        <>
                          {renderEtiquetasUsuario(
                            Person2,
                            'Enviado por',
                            'hoja_ruta',
                            solicitud.valorDerivadoPor?.nombrePersona,
                            'CIUDADANO DIGITAL',
                            solicitud.fechaSolicitud
                          )}
                        </>
                      ) : (
                        <>
                          {renderEtiquetasUsuario(
                            Person2,
                            'Derivado por',
                            'hoja_ruta',
                            solicitud.valorDerivadoPor?.nombrePersona,
                            solicitud.valorDerivadoPor?.nombreParticipante,
                            solicitud.valorDerivadoPor?.fechaDerivacion || ''
                          )}
                        </>
                      )}
                    </>
                  )}
                </>
              )}

            {solicitud.estado === EstadoHojaRuta.EN_PROCESO &&
              tabValue === 1 && (
                <>
                  {solicitud.valorDerivadoA ? (
                    <>
                      {renderEtiquetasUsuario(
                        Person2,
                        'Derivado a',
                        'hoja_ruta',
                        solicitud.valorDerivadoA?.nombrePersona,
                        solicitud.valorDerivadoA?.nombreParticipante,
                        solicitud.valorDerivadoA?.fechaDerivacion || ''
                      )}
                    </>
                  ) : (
                    <>
                      {solicitud.revisionesDocumento &&
                      solicitud.revisionesDocumento?.length >= 1 ? (
                        <>
                          {renderEtiquetas(
                            CallMissedOutgoing,
                            'Estado',
                            estadoHR.label
                          )}

                          {renderEtiquetasUsuario(
                            FactCheck,
                            solicitud.revisionesDocumento[0]?.tarea || '',
                            'documento',
                            undefined,
                            undefined,
                            dayjs(
                              solicitud.revisionesDocumento[0]?.fecha
                            ).format('DD/MM/YYYY') || ''
                          )}
                        </>
                      ) : (
                        <>
                          {renderEtiquetas(
                            CallMissedOutgoing,
                            'Estado',
                            estadoHR.label
                          )}

                          {renderEtiquetas(
                            MoreTimeOutlined,
                            'Fecha creación',
                            obtenerFecha(solicitud.fechaCreacion, 'DD/MM/YYYY')
                          )}
                        </>
                      )}
                    </>
                  )}
                </>
              )}

            {(solicitud.estado === EstadoHojaRuta.CREADO ||
              solicitud.estado === EstadoHojaRuta.NUEVO) && (
              <>
                {solicitud.revisionesDocumento &&
                solicitud.revisionesDocumento?.length >= 1 ? (
                  <>
                    {renderEtiquetas(
                      CallMissedOutgoing,
                      'Estado',
                      estadoHR.label
                    )}
                    {renderEtiquetasUsuario(
                      Person2,
                      solicitud.revisionesDocumento[0]?.tarea || '',
                      'documento',
                      solicitud.revisionesDocumento[0]?.usuario
                        ?.nombrePersona || '',
                      solicitud.revisionesDocumento[0]?.usuario
                        ?.nombreParticipante || '',
                      dayjs(solicitud.revisionesDocumento[0]?.fecha).format(
                        'DD/MM/YYYY'
                      ) || ''
                    )}
                  </>
                ) : (
                  <>
                    {renderEtiquetas(
                      CallMissedOutgoing,
                      'Estado',
                      estadoHR.label
                    )}

                    {renderEtiquetas(
                      MoreTimeOutlined,
                      'Fecha creación',
                      obtenerFecha(solicitud.fechaCreacion, 'DD/MM/YYYY')
                    )}
                  </>
                )}
              </>
            )}

            {solicitud.estado === EstadoHojaRuta.CERRADO && (
              <>
                {renderEtiquetasUsuario(
                  Person2,
                  'Cerrado por',
                  'hoja_ruta',
                  solicitud.cerradoPor?.nombrePersona || '',
                  solicitud.cerradoPor?.nombreParticipante || '',
                  solicitud.cerradoPor?.fecha || '',
                  estadoHR.label
                )}
              </>
            )}
          </Grid>
        </Grid>

        <Grid
          container
          sx={{
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              mr: '10px',
              display: 'flex',
              alignItems: 'center',
            }}
            onClick={(event) => {
              event.stopPropagation()
            }}
          >
            {solicitud.valorDerivadoPor?.prioridad?.codigo &&
              tabValue === 0 && (
                <>
                  <TooltipCustom
                    title={
                      <>
                        <Typography fontSize={'10px'}>
                          {solicitud.valorDerivadoPor.tiempoAtencion?.titulo
                            ? solicitud.valorDerivadoPor.tiempoAtencion?.titulo
                            : 'Tiempo indefinido'}
                        </Typography>
                        {solicitud.valorDerivadoPor.prioridad.codigo !==
                          'NORMAL' && (
                          <Typography
                            fontSize={'11px'}
                            color={
                              solicitud.valorDerivadoPor.prioridad.color ||
                              theme.palette.primary.dark
                            }
                            sx={{ lineHeight: '1', textAlign: 'right' }}
                          >
                            {solicitud.valorDerivadoPor.prioridad.codigo}
                          </Typography>
                        )}
                      </>
                    }
                    closeDelayDispositivoTactil={3000}
                    placement={'bottom-start'}
                  >
                    <UpdateOutlined
                      sx={{
                        margin: '0',
                        ml: '5px',
                        mr: '10px',
                        cursor: 'pointer',
                        color:
                          solicitud.valorDerivadoPor.prioridad.color ||
                          theme.palette.primary.dark,
                      }}
                    />
                  </TooltipCustom>
                </>
              )}
            {solicitud.tareasPendientes >= 1 && tabValue === 0 && (
              <TooltipCustom
                title={
                  solicitud.tareasPendientes == 0
                    ? 'No tienes documentos pendientes'
                    : solicitud.tareasPendientes == 1
                      ? `Tienes un documento pendiente`
                      : `Tienes ${solicitud.tareasPendientes} documentos pendientes`
                }
                closeDelayDispositivoTactil={3000}
              >
                <Badge
                  badgeContent={solicitud.tareasPendientes}
                  color="primary"
                >
                  <NotificationsActiveOutlined
                    sx={{
                      ml: '5px',
                      margin: '0',
                      cursor: 'pointer',
                    }}
                  />
                </Badge>
              </TooltipCustom>
            )}
          </Box>
          {solicitud.estado === EstadoHojaRuta.CERRADO && (
            <Box>
              {renderEtiquetasUsuario(
                TaskAltOutlined,
                estadoHR.label,
                'hoja_ruta'
              )}
            </Box>
          )}
          <Box
            ml="auto"
            height={'32px'}
            onClick={(event) => {
              event.stopPropagation()
            }}
          >
            {solicitud.estado !== EstadoHojaRuta.ANULADO && (
              <Box className="row-actions" sx={{ visibility: 'unset' }}>
                <ListaAcciones
                  name="acciones-tab-navegacion"
                  acciones={acciones || []}
                  cantidadAccionesVisible={3}
                  loading={laoding}
                  variant={'text'}
                  fontSize="small"
                />
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>
    </Grid>
  )
}
