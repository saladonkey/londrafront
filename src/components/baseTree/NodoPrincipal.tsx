import React, { useMemo, useRef } from 'react'
import { Tree } from 'react-organizational-chart'
import {
  AppBar,
  Box,
  CircularProgress,
  Grid,
  Paper,
  Toolbar,
  Typography,
  useTheme,
} from '@mui/material'
import { Stack } from '@mui/system'
import 'split-pane-react/esm/themes/default.css'
import { nodoType } from './base-tree-types'
import { Icono } from '../Icono'
import dynamic from 'next/dynamic'
import { RegionalItem } from './MapInteraction'
import { GrupoAcciones } from '../botones/GrupoAcciones'
import { AccionItem } from '@/types/hojaRutaTypes'

export interface BaseTreeProps {
  mostrarUnidades: string
  data: nodoType
  agregarDependencia: (organismoPadre: nodoType) => void
  editarDependencia: (organismo: nodoType) => void
  inactivarDependencia: (organismo: nodoType) => void
  onClickItem: (organismo: nodoType) => void
  opcionesEnOrganismoPrincipal?: boolean
  maxZoomOut?: number
  maxZoom?: number
  opcionesToolbar?: boolean
  noDesplazarOrganigrama?: boolean
  mostrarPantallaCompleta: () => void
  pantallaCompleta: boolean
  loading: boolean
  actualizarVista?: () => void
  idOrganismoSeleccionado?: string
  regionales?: Array<RegionalItem>
}

const MapInteractionComponent = dynamic(() => import('./MapInteraction'), {
  ssr: false,
})

const NodoInicialTreeComponent = ({
  mostrarUnidades,
  data,
  agregarDependencia,
  editarDependencia,
  inactivarDependencia,
  onClickItem,
  opcionesEnOrganismoPrincipal = true,
  maxZoomOut = 0.2,
  maxZoom = 1.5,
  opcionesToolbar = true,
  noDesplazarOrganigrama = false,
  mostrarPantallaCompleta,
  pantallaCompleta,
  loading,
  actualizarVista,
  idOrganismoSeleccionado,
  regionales,
}: BaseTreeProps) => {
  const [expanded, setExpanded] = React.useState(true)

  const handleExpandClick = () => {
    setExpanded(!expanded)
  }

  const theme = useTheme()

  const treeRef = useRef(null)

  const NodoArbol = useMemo(
    () => dynamic(() => import('./NodoArbol'), { ssr: false }),
    []
  )

  const colorTema = theme.palette.primary.main //(coloresTema as any)[themeColor][themeMode]['primary']
  const backgroundColor =
    data.estado === 'INACTIVO'
      ? '#aeaead'
      : data.color
        ? data.color
        : `${colorTema}`

  const armarAcciones = () => {
    const acciones: AccionItem[] = []

    if (data.permisoAgregar) {
      acciones.push({
        name: 'agregarDependenciaInicial',
        label: 'Agregar dependencia',
        icono: 'add',
        onClick: () => {
          agregarDependencia(data)
        },
      })
    }

    return acciones
  }

  return (
    <>
      <Paper
        className="grid-container"
        elevation={0}
        style={{
          maxWidth: '100%',
          height: '100%',
        }}
      >
        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight="40vh"
          >
            <CircularProgress />
          </Box>
        ) : (
          <MapInteractionComponent
            maxZoomScale={maxZoom}
            mimZoomScale={maxZoomOut}
            preload={loading}
            siglaOrganigrama={data.sigla}
            opcionesToolbar={opcionesToolbar}
            noDesplazarOrganigrama={noDesplazarOrganigrama}
            maximizarPantalla={() => {
              mostrarPantallaCompleta()
            }}
            pantallaCompleta={pantallaCompleta}
            gridRef={treeRef}
            actualizarVista={actualizarVista}
            focusInRef={!expanded}
            regionales={regionales}
          >
            <Grid
              className="scrollable-area"
              id="grid-container"
              style={{
                position: 'relative',
                transformOrigin: 'top left',
                transition: 'transform 0.25s ease',
              }}
            >
              <Tree
                lineWidth={'1px'}
                lineColor={theme.palette.grey[400]}
                lineBorderRadius={'10px'}
                label={
                  <Stack
                    direction={'column'}
                    sx={{ width: '275px', display: 'inline-flex' }}
                    onContextMenu={(e) => {
                      e.preventDefault()
                    }}
                  >
                    <AppBar
                      position="static"
                      style={{
                        borderRadius: '7px 7px 0 0',
                        backgroundColor,
                      }}
                    >
                      <Toolbar
                        style={{
                          minHeight: '40px',
                          paddingRight: 0,
                        }}
                      >
                        <Grid
                          ref={treeRef}
                          container
                          justifyContent="center"
                          alignItems="center"
                          style={{ cursor: 'pointer' }}
                        >
                          <Typography
                            variant="body1"
                            align="center"
                            sx={{ flexGrow: 1, fontWeight: 'bold' }}
                            color={theme.palette.getContrastText(
                              backgroundColor
                            )}
                          >
                            {data.sigla}
                          </Typography>
                        </Grid>

                        {opcionesEnOrganismoPrincipal && (
                          <GrupoAcciones
                            name="agregarDependenciaInicial"
                            acciones={armarAcciones()}
                            cantidadAccionesVisible={0}
                            label="Opciones"
                            colorHex={theme.palette.getContrastText(
                              backgroundColor
                            )}
                          />
                        )}
                      </Toolbar>
                    </AppBar>
                    <Grid container justifyContent="center" alignItems="center">
                      <div
                        style={{
                          width: '275px',
                          border:
                            data.estado === 'INACTIVO'
                              ? '1px solid #aeaead'
                              : data.color
                                ? `1px solid ${data.color}`
                                : `1px solid ${colorTema}`,
                          padding: '2px 8px 15px 8px',
                          borderRadius: '0 0 7px 7px',
                          cursor: 'pointer',
                        }}
                        onClick={handleExpandClick}
                      >
                        <small
                          style={{
                            color: data.estado === 'INACTIVO' ? '#aeaead' : '',
                          }}
                        >
                          <Typography
                            variant="body2"
                            align="center"
                            sx={{
                              marginTop: '5px',
                            }}
                          >
                            {data?.nombre ? data.nombre : 'Sin nombre'}
                          </Typography>
                        </small>
                        {data?.dependencias &&
                          data?.dependencias?.length > 0 &&
                          !expanded && (
                            <Icono
                              style={{
                                position: 'absolute',
                                bottom: '-10px',
                                left: '50%',
                                padding: '0',
                                margin: '0',
                                transform: 'translateX(-50%)',
                                backgroundColor: data.color
                                  ? data.color
                                  : colorTema,
                                zIndex: 1,
                                color: theme.palette.getContrastText(
                                  data.color || theme.palette.primary.main
                                ),
                                borderRadius: '50%',
                              }}
                            >
                              {expanded
                                ? 'keyboard_arrow_up'
                                : 'keyboard_arrow_down'}
                            </Icono>
                          )}
                      </div>
                    </Grid>
                  </Stack>
                }
              >
                {expanded ? (
                  <NodoArbol
                    mostrarUnidades={mostrarUnidades}
                    dependencias={data.dependencias}
                    agregarDependencia={(organismoPadre: nodoType) => {
                      agregarDependencia(organismoPadre)
                    }}
                    editarDependencia={(organismo: nodoType) => {
                      editarDependencia(organismo)
                    }}
                    inactivarDependencia={(organismo: nodoType) => {
                      inactivarDependencia(organismo)
                    }}
                    onClickItem={(organismo: nodoType) => {
                      onClickItem(organismo)
                    }}
                    idOrganismoSeleccionado={idOrganismoSeleccionado}
                  />
                ) : null}
              </Tree>
            </Grid>
          </MapInteractionComponent>
        )}
      </Paper>
    </>
  )
}

export default NodoInicialTreeComponent
