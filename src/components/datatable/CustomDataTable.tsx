import React, { ReactNode, useEffect, useState } from 'react'
import {
  alpha,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Fade,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ListSkeleton, TableSkeletonBody } from './CustomSkeleton'
import { Icono } from '@/components/Icono'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { ToggleOrden } from '@/utils/orden'
import { TituloTabla } from './TituloTabla.tsx'
import { AccionItem } from '@/types/hojaRutaTypes'

export interface CustomDataTableType {
  titulo?: string
  tituloVariant?: 'disabled' | 'error' | 'text'
  descripcion?: string | ReactNode
  flexDirectionColumn?: boolean
  accionesJson?: AccionItem[]
  cantidadAccionesVisible?: number
  error?: boolean
  cargando?: boolean
  acciones?: Array<ReactNode>
  cambioOrdenCriterios?: (nuevosCriterios: Array<CriterioOrdenType>) => void
  columnas: Array<CriterioOrdenType>
  filtros?: ReactNode
  contenidoTabla: Array<Array<ReactNode>>
  paginacion?: ReactNode
  seleccionable?: boolean
  soloCards?: boolean
  seleccionados?: (indices: Array<number>) => void
  ocultarBarraTitulo?: boolean
  mensajeSinRegistros?: string
  ocultarMensajeSinRegistro?: boolean
  flexWrap?: boolean
  paddingBottom?: string | number
  ocultarPadding?: boolean
  indexTarget?: number
}

export const CustomDataTable = ({
  titulo,
  tituloVariant,
  descripcion,
  flexDirectionColumn,
  accionesJson,
  cantidadAccionesVisible = 9,
  error = false,
  cargando = false,
  columnas,
  cambioOrdenCriterios,
  filtros,
  contenidoTabla,
  paginacion,
  seleccionable,
  soloCards,
  seleccionados,
  ocultarBarraTitulo,
  mensajeSinRegistros,
  ocultarMensajeSinRegistro = false,
  flexWrap,
  paddingBottom = 2,
  ocultarPadding,
  indexTarget,
}: CustomDataTableType) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  ocultarBarraTitulo =
    typeof ocultarBarraTitulo === 'boolean' ? ocultarBarraTitulo : false

  const [todoSeleccionado, setTodoSeleccionado] = useState(false)

  const cambiarTodoSeleccionado = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setTodoSeleccionado(event.target.checked)
  }

  const [indicesSeleccionados, setIndicesSeleccionados] = useState<
    Array<boolean>
  >([])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const index = Number(event.target.name)
    setIndicesSeleccionados((prev) => {
      const newState = [...prev]
      newState[index] = event.target.checked
      return newState
    })
  }

  useEffect(
    () => {
      if (seleccionados) {
        seleccionados(
          indicesSeleccionados.reduce(
            (resulltado: Array<number>, value, index) => {
              if (value) {
                resulltado.push(index)
              }
              return resulltado
            },
            []
          )
        )
      }

      if (
        indicesSeleccionados.filter((value) => value).length ==
        indicesSeleccionados.length
      )
        setTodoSeleccionado(true)
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(indicesSeleccionados)]
  )

  useEffect(
    () => {
      setIndicesSeleccionados(
        new Array(contenidoTabla.length).fill(todoSeleccionado)
      )
    }, // eslint-disable-next-line react-hooks/exhaustive-deps
    [todoSeleccionado]
  )

  useEffect(
    () => {
      if (!cargando) {
        setIndicesSeleccionados(new Array(contenidoTabla.length).fill(false))
        setTodoSeleccionado(false)
      }
    }, // eslint-disable-next-line react-hooks/exhaustive-deps
    [cargando, contenidoTabla.length]
  )

  const totalSeleccionados =
    indicesSeleccionados?.filter((value) => !!value).length || 0

  const textoSeleccionado =
    totalSeleccionados > 0
      ? `${totalSeleccionados} ${
          totalSeleccionados === 1 ? 'seleccionado' : 'seleccionados'
        }`
      : ''

  const cardStyles = ({ theme, xs, soloCards }: any) => ({
    borderRadius: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    border: `solid ${theme.palette.divider} ${xs || soloCards ? '0px' : '1px'}`,
    pt: 0,
    ...(!ocultarPadding && {
      pl: { sm: 3, md: 3, xl: 3 },
      pr: { sm: 3, md: 3, xl: 3 },
      pb: { sm: 2, md: 2, xl: 2 },
      mb: { sm: 3, md: 3, xl: 3 },
    }),

    backgroundColor: xs || soloCards ? { sm: 'inherit', xs: 'inherit' } : {},
  })

  return (
    <Box sx={{ pb: paddingBottom }}>
      {/*título y acciones*/}
      {!ocultarBarraTitulo && (
        <Grid
          container
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <TituloTabla
            tituloPrincipal={titulo}
            tituloSecundario={descripcion}
            flexDirectionColumn={flexDirectionColumn}
            flexWrap={flexWrap}
            loading={cargando}
            variant={tituloVariant}
            acciones={(
              (seleccionable
                ? [
                    {
                      tipoAccion: 'texto',
                      name: 'texto_seleccionado',
                      label: textoSeleccionado,
                      icono: 'dot',
                    },
                  ]
                : []) as AccionItem[]
            ).concat(accionesJson || [])}
            cantidadAccionesVisible={cantidadAccionesVisible}
          />
        </Grid>
      )}

      {/* filtros */}
      {filtros && (
        <Box
          p={2}
          sx={{
            borderLeft: `solid ${theme.palette.divider} 1px`,
            borderRight: `solid ${theme.palette.divider} 1px`,
          }}
        >
          {filtros}
        </Box>
      )}

      {/* Contenedor de la tabla */}
      {
        <Box>
          {error ? (
            <Card sx={cardStyles({ theme, xs, soloCards })}>
              <TableContainer>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell />
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        <Grid
                          container
                          spacing={0}
                          direction="column"
                          alignItems="center"
                          justifyContent="center"
                          justifyItems={'center'}
                        >
                          <Grid item xs={3} xl={4}>
                            <Typography
                              variant={'body1'}
                              component="h1"
                              noWrap={true}
                              alignItems={'center'}
                            >
                              {`Error obteniendo información`}
                            </Typography>
                          </Grid>
                        </Grid>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          ) : contenidoTabla.length == 0 && !cargando ? (
            !ocultarMensajeSinRegistro && (
              <Card sx={cardStyles({ theme, xs, soloCards })}>
                <TableContainer>
                  <Table>
                    <TableBody>
                      <TableRow>
                        <TableCell />
                      </TableRow>
                      <TableRow>
                        <TableCell>
                          <Grid
                            container
                            spacing={0}
                            direction="column"
                            alignItems="center"
                            justifyContent="center"
                            justifyItems={'center'}
                          >
                            <Grid item xs={3} xl={4}>
                              <Typography
                                variant={'body1'}
                                component="h1"
                                alignItems={'center'}
                                width={'100%'}
                                textAlign={'center'}
                              >
                                {mensajeSinRegistros ||
                                  `No se encontraron coincidencias, intenta nuevamente.`}
                              </Typography>
                            </Grid>
                          </Grid>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Card>
            )
          ) : (
            <Card
              sx={{
                ...cardStyles({ theme, xs, soloCards }),
                overflow: 'visible',
              }}
            >
              <Box pt={1} sx={{ overflow: 'visible' }}>
                {xs || soloCards ? (
                  cargando && contenidoTabla.length === 0 ? (
                    <ListSkeleton filas={5} />
                  ) : (
                    <div>
                      {contenidoTabla.map((contenidoFila, index) => (
                        <Box
                          key={`box-row-id-${index}`}
                          sx={{
                            backgroundColor: theme.palette.background.paper,
                            borderRadius: 1.5,
                          }}
                        >
                          <Card // en lugar de CardActionArea para no usar hover en móvil
                            sx={{
                              borderWidth: 1,
                              borderColor:
                                indexTarget === index
                                  ? theme.palette.primary.light
                                  : 'transparent',
                              borderRadius: 1.5,
                              mb: 1,
                              backgroundColor:
                                indexTarget === index
                                  ? alpha(theme.palette.primary.light, 0.1)
                                  : undefined,
                            }}
                            key={`row-id-${index}`}
                            variant={'outlined'}
                          >
                            <CardContent sx={{ '&:last-child': { pb: 1 } }}>
                              {seleccionable && (
                                <Grid
                                  key={`Grid-id-${index}-seleccionar`}
                                  container
                                  direction="row"
                                  paddingBottom={'0px'}
                                  justifyContent="space-between"
                                  alignItems="center"
                                >
                                  <Typography
                                    color="text.secondary"
                                    variant={'subtitle2'}
                                  >
                                    {'Seleccionar'}
                                  </Typography>
                                  {indicesSeleccionados.length > index && (
                                    <Checkbox
                                      checked={indicesSeleccionados[index]}
                                      onChange={handleChange}
                                      name={`${index}`}
                                    />
                                  )}
                                </Grid>
                              )}
                              {contenidoFila.map(
                                (contenido, indexContenido) => (
                                  <Grid
                                    key={`Grid-id-${index}-${indexContenido}`}
                                    container
                                    direction="row"
                                    paddingTop={'5px'}
                                    paddingBottom={'0px'}
                                    justifyContent="space-between"
                                    alignItems="center"
                                  >
                                    <Typography
                                      color="text.secondary"
                                      variant={'subtitle2'}
                                    >
                                      {columnas[indexContenido]
                                        ? columnas[indexContenido].nombre
                                        : ''}
                                    </Typography>
                                    {contenido}
                                  </Grid>
                                )
                              )}
                            </CardContent>
                          </Card>
                        </Box>
                      ))}
                    </div>
                  )
                ) : (
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow
                          sx={{
                            borderBottom: `solid ${
                              theme.palette.mode === 'light'
                                ? theme.palette.primary.light
                                : theme.palette.divider
                            } 0px`,
                            color: theme.palette.primary.main,
                          }}
                        >
                          {seleccionable && (
                            <TableCell key={`cabecera-id-seleccionar`}>
                              <Checkbox
                                checked={todoSeleccionado}
                                disabled={cargando}
                                onChange={cambiarTodoSeleccionado}
                                indeterminate={
                                  indicesSeleccionados.filter((value) => value)
                                    .length != indicesSeleccionados.length &&
                                  indicesSeleccionados.filter((value) => value)
                                    .length > 0
                                }
                              />
                            </TableCell>
                          )}
                          {columnas.map((columna, index) => (
                            <TableCell
                              key={`cabecera-id-${index}`}
                              sx={{
                                color: theme.palette.primary.main,
                                backgroundColor: columna.bgColor,
                                width: columna.width,
                                minWidth: columna.width,
                              }}
                            >
                              {columna.component ? (
                                columna.component
                              ) : (
                                <>
                                  {columna.ordenar ? (
                                    <Button
                                      disabled={cargando}
                                      style={{
                                        justifyContent: 'flex-start',
                                        minWidth: '0',
                                        padding: '0 1',
                                        color: theme.palette.primary.main,
                                      }}
                                      onClick={() => {
                                        const nuevosCriterios = [...columnas] // crea una copia del array original

                                        if (cambioOrdenCriterios) {
                                          cambioOrdenCriterios(
                                            nuevosCriterios.map(
                                              (value, indice) => ({
                                                ...value,
                                                ...{
                                                  orden:
                                                    index == indice
                                                      ? ToggleOrden(value.orden)
                                                      : undefined,
                                                },
                                              })
                                            )
                                          )
                                        }
                                      }}
                                    >
                                      <Typography
                                        variant={'body2'}
                                        color="inherit"
                                        fontWeight={'medium'}
                                        align={'left'}
                                      >
                                        {columna.nombre}
                                      </Typography>
                                      {columna.orden && <Box width={'10px'} />}
                                      {columna.orden && (
                                        <Icono
                                          fontSize={'inherit'}
                                          color={'inherit'}
                                        >
                                          {columna.orden == 'asc'
                                            ? 'north'
                                            : 'south'}
                                        </Icono>
                                      )}
                                    </Button>
                                  ) : (
                                    <Typography
                                      variant={'body2'}
                                      color={'inherit'}
                                      fontWeight={'medium'}
                                      align={'left'}
                                    >
                                      {columna.nombre}
                                    </Typography>
                                  )}
                                </>
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      </TableHead>
                      {cargando && contenidoTabla.length === 0 ? (
                        <TableSkeletonBody
                          filas={5}
                          columnas={columnas.length + (seleccionable ? 1 : 0)}
                        />
                      ) : (
                        <TableBody>
                          {contenidoTabla.map(
                            (contenidoFila, indexContenidoTabla) => (
                              <TableRow
                                key={`row-id-${indexContenidoTabla}`}
                                hover={true}
                                sx={{
                                  '&:hover .row-actions': {
                                    visibility: 'inherit',
                                  },
                                }}
                                selected={indexTarget === indexContenidoTabla}
                              >
                                {seleccionable && (
                                  <TableCell
                                    key={`row-id-seleccionar-${indexContenidoTabla}`}
                                  >
                                    <Fade in={!cargando} timeout={1000}>
                                      <Box>
                                        {indicesSeleccionados.length >
                                          indexContenidoTabla && (
                                          <Checkbox
                                            checked={
                                              indicesSeleccionados[
                                                indexContenidoTabla
                                              ]
                                            }
                                            onChange={handleChange}
                                            name={`${indexContenidoTabla}`}
                                          />
                                        )}
                                      </Box>
                                    </Fade>
                                  </TableCell>
                                )}
                                {contenidoFila.map(
                                  (contenido, indexContenidoFila) => (
                                    <TableCell
                                      key={`celda-id-${indexContenidoTabla}-${indexContenidoFila}`}
                                      sx={{
                                        bgcolor: columnas[indexContenidoFila]
                                          ? columnas[indexContenidoFila].bgColor
                                          : undefined,
                                        width: columnas[indexContenidoFila]
                                          ? columnas[indexContenidoFila].width
                                          : undefined,
                                        minWidth: columnas[indexContenidoFila]
                                          ? columnas[indexContenidoFila].width
                                          : undefined,
                                        verticalAlign: 'top',
                                      }}
                                    >
                                      <Box position={'relative'}>
                                        <Box>{contenido}</Box>
                                      </Box>
                                    </TableCell>
                                  )
                                )}
                              </TableRow>
                            )
                          )}
                        </TableBody>
                      )}
                    </Table>
                  </TableContainer>
                )}
                {paginacion}
              </Box>
            </Card>
          )}
        </Box>
      }
    </Box>
  )
}
