import React, { ReactNode, useEffect, useState } from 'react'
import {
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
import { AdjuntosType } from '@/app/admin/(correspondencia)/(funcionario)/documentos/types/documentosTypes'
import { AccionItem } from '@/types/hojaRutaTypes'

export interface CustomDataTableAdjuntoType {
  titulo?: string
  descripcion?: string
  flexDirectionColumn?: boolean
  accionesJson?: AccionItem[]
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
  adjuntos?: AdjuntosType[]
}

export const CustomDataTableAdjuntos = ({
  titulo,
  descripcion,
  flexDirectionColumn,
  accionesJson,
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
}: CustomDataTableAdjuntoType) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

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

  return (
    <Box sx={{ pb: 2 }}>
      {/*título y acciones*/}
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
          loading={cargando}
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
        />
      </Grid>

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

      {/*Contenedor de la tabla*/}
      <Card
        sx={{
          borderRadius: 2,
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
          border: `solid ${theme.palette.divider} ${
            xs || soloCards ? '0px' : '1px'
          }`,
          pt: 0,
          pl: { sm: 3, md: 3, xl: 3 },
          pr: { sm: 3, md: 3, xl: 3 },
          pb: { sm: 2, md: 2, xl: 2 },
          mb: { sm: 3, md: 3, xl: 3 },
          backgroundColor:
            xs || soloCards
              ? {
                  sm: 'inherit',
                  xs: 'inherit',
                }
              : {},
        }}
      >
        {
          <Box>
            {error ? (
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
            ) : contenidoTabla.length == 0 && !cargando ? (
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
                              {`No se encontraron coincidencias, intenta nuevamente.`}
                            </Typography>
                          </Grid>
                        </Grid>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box pt={1}>
                {xs || soloCards ? (
                  cargando && contenidoTabla.length === 0 ? (
                    <ListSkeleton filas={5} />
                  ) : (
                    <div>
                      {contenidoTabla.map((contenidoFila, index) => (
                        <Card // en lugar de CardActionArea para no usar hover en móvil
                          sx={{
                            borderRadius: 2,
                            mt: 1,
                            mb: 2,
                          }}
                          key={`row-id-${index}`}
                          variant={'outlined'}
                        >
                          <Card
                            key={`celda-id-${index}`}
                            sx={{
                              borderRadius: 3,
                            }}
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
                                      {columnas[indexContenido].nombre}
                                    </Typography>
                                    {contenido}
                                  </Grid>
                                )
                              )}
                            </CardContent>
                          </Card>
                        </Card>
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
                              <>
                                <TableRow
                                  key={`row-id-${indexContenidoTabla}`}
                                  hover={true}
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
                                          backgroundColor:
                                            columnas[indexContenidoFila]
                                              .bgColor,
                                          width:
                                            columnas[indexContenidoFila].width,
                                          minWidth:
                                            columnas[indexContenidoFila].width,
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
                                <TableRow
                                  key={`row-id-${indexContenidoTabla}-adjuntos`}
                                  hover={true}
                                  sx={{ display: 'flex', flexDirection: 'row' }}
                                >
                                  <TableCell colSpan={4} sx={{ width: '100%' }}>
                                    <Box position={'relative'}>
                                      <Box>-</Box>
                                    </Box>
                                  </TableCell>
                                </TableRow>
                              </>
                            )
                          )}
                        </TableBody>
                      )}
                    </Table>
                  </TableContainer>
                )}
                {paginacion}
              </Box>
            )}
          </Box>
        }
      </Card>
    </Box>
  )
}
