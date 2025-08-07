import {
  AppBar,
  Box,
  Chip,
  Grid,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import React from 'react'
import { TreeNode } from 'react-organizational-chart'
import { Icono } from '../Icono'
import { nodoType } from './base-tree-types'
import { OrganismoEstado } from '@/app/admin/(administracion)/unidades/types/unidadOrganizacionalCRUDType'
import { AccionItem } from '@/types/hojaRutaTypes'
import { GrupoAcciones } from '../botones/GrupoAcciones'

interface nodoArbolProps {
  mostrarUnidades?: string
  dependencias?: nodoType[]
  agregarDependencia?: (organismoPadre: nodoType) => void
  editarDependencia?: (organismo: nodoType) => void
  inactivarDependencia?: (organismo: nodoType) => void
  onClickItem?: (organismo: nodoType) => void
  idOrganismoSeleccionado?: string
}

const NodoArbol = ({
  mostrarUnidades,
  dependencias,
  agregarDependencia,
  editarDependencia,
  inactivarDependencia,
  onClickItem,
  idOrganismoSeleccionado,
}: nodoArbolProps) => {
  const [contraer, setContraer] = React.useState<boolean[]>([false])

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  // verificar si se puede contraer una dependencia
  const puedeContraer = (dependencia: nodoType) => {
    let puede = true
    if (dependencia.dependencias?.length === 0) {
      puede = false
    }
    return puede
  }

  const editarEstadoDependencias = (organismo: nodoType) => {
    inactivarDependencia && inactivarDependencia(organismo)
  }

  const armarAcciones = (organismoItem: nodoType) => {
    const acciones: AccionItem[] = []

    if (!xs) {
      acciones.push({
        name: 'cargos-organismo',
        label: 'Ver cargos',
        icono: 'badge',
        onClick: () => {
          if (onClickItem && organismoItem) {
            onClickItem(organismoItem)
          }
        },
      })
    }

    if (
      agregarDependencia &&
      organismoItem?.permisoAgregar &&
      organismoItem?.estado === OrganismoEstado.ACTIVO
    ) {
      acciones.push({
        name: `agregar-organismo-${organismoItem.id}`,
        label: 'Agregar dependencia',
        icono: 'add',
        onClick: () => {
          agregarDependencia(organismoItem)
        },
      })
    }

    if (editarDependencia && organismoItem?.permisoEditar) {
      acciones.push({
        name: `editar-organismo-${organismoItem.id}`,
        label: 'Editar organismo',
        icono: 'edit',
        onClick: () => {
          editarDependencia(organismoItem)
        },
      })
    }

    if (organismoItem.estado === 'ACTIVO') {
      acciones.push({
        name: `inactivar-organismo-${organismoItem.id}`,
        label: 'Inactivar',
        icono: 'toggle_off',
        onClick: () => {
          editarEstadoDependencias(organismoItem)
        },
      })
    }

    if (organismoItem.estado === 'INACTIVO') {
      acciones.push({
        name: `activar-organismo-${organismoItem.id}`,
        label: 'Activar',
        icono: 'toggle_on',
        onClick: () => {
          editarEstadoDependencias(organismoItem)
        },
      })
    }

    return acciones
  }

  return dependencias ? (
    <>
      {dependencias?.map((item: nodoType, index: number) => {
        const colorFondoSigla =
          item.estado === 'INACTIVO'
            ? theme.palette.background.default
            : item.color
              ? item.color
              : theme.palette.primary.main
        const colorBordeSigla =
          item.estado === 'INACTIVO'
            ? theme.palette.divider
            : item.color
              ? item.color
              : theme.palette.primary.main
        const colorTextoSigla =
          item.estado === 'INACTIVO'
            ? theme.palette.text.disabled
            : theme.palette.getContrastText(colorFondoSigla)
        const colorFondoDescripcion = theme.palette.background.paper
        const colorTextoDescripcion =
          item.estado === 'INACTIVO'
            ? theme.palette.text.disabled
            : theme.palette.getContrastText(colorFondoDescripcion)
        if (item.estado === mostrarUnidades || mostrarUnidades === 'TODO') {
          return (
            <TreeNode
              key={index}
              label={
                <Stack
                  direction={'column'}
                  sx={{
                    minWidth: '120px',
                    display: 'inline-flex',
                    borderRadius: '10px',
                    marginX: 1,
                  }}
                >
                  <Box
                    style={{
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <Box
                      style={{
                        width: 'auto',
                        borderRadius: '10px 10px 10px 10px',
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault()
                      }}
                      sx={{
                        boxShadow:
                          idOrganismoSeleccionado === item.id
                            ? `3px 3px 3px 3px ${colorFondoSigla}55`
                            : '',
                        elevation: idOrganismoSeleccionado === item.id ? 8 : '',
                        ':hover': {
                          boxShadow: `3px 3px 3px 3px ${colorFondoSigla}55`,
                          transition: 'box-shadow 0.3s ease',
                          elevation: 8,
                        },
                      }}
                    >
                      <AppBar
                        position="static"
                        style={{
                          borderRadius: '7px 7px 0 0',
                          backgroundColor: colorFondoSigla,
                          borderLeft: `solid ${colorBordeSigla} 1px`,
                          borderTop: `solid ${colorBordeSigla} 1px`,
                          borderRight: `solid ${colorBordeSigla} 1px`,
                        }}
                      >
                        <Toolbar
                          style={{
                            minHeight: '40px',
                            paddingRight: 0,
                            display: 'flex',
                            justifyContent: 'space-between',
                          }}
                        >
                          <Grid
                            container
                            justifyContent="center"
                            alignItems="center"
                          >
                            <Typography
                              variant="body1"
                              align="center"
                              sx={{ flexGrow: 1, fontWeight: 'bold' }}
                              color={colorTextoSigla}
                            >
                              {item.sigla}
                            </Typography>
                          </Grid>

                          {(item.permisoAgregar ||
                            item.permisoEditar ||
                            item.permisoActualizarEstado) && (
                            <>
                              <GrupoAcciones
                                name="btn-acciones"
                                acciones={armarAcciones(item)}
                                cantidadAccionesVisible={0}
                                label="Opciones"
                                colorHex={colorTextoSigla}
                              />
                            </>
                          )}
                        </Toolbar>
                      </AppBar>

                      <Grid
                        container
                        justifyContent="center"
                        alignItems="center"
                        onClick={() => {
                          setContraer((items) => {
                            const auxContraer = [...items]
                            auxContraer[index] = !auxContraer[index]
                            return auxContraer
                          })
                        }}
                        style={{ width: '275px' }}
                      >
                        <Box
                          style={{
                            width: '100%',
                            border: `solid ${colorBordeSigla} 1px`,
                            borderRadius: '0 0 7px 7px',
                            padding: '2px 8px 15px 8px',
                            cursor: puedeContraer(item) ? 'pointer' : '',
                            position: 'relative',
                          }}
                        >
                          <Typography
                            variant="body2"
                            align="center"
                            sx={{
                              marginTop: '5px',
                              color: colorTextoDescripcion,
                            }}
                          >
                            {item?.nombre ? item.nombre : 'Sin nombre'}
                          </Typography>
                          {item.tieneVentanilla && (
                            <Chip
                              sx={{
                                marginTop: '10px',
                                padding: '8px',
                              }}
                              icon={
                                <Icono
                                  sx={{
                                    margin: '2px 0 2px 4px',
                                    color: colorFondoSigla,
                                  }}
                                  color={'inherit'}
                                >
                                  mark_as_unread
                                </Icono>
                              }
                              label="Tiene ventanilla"
                            />
                          )}
                          {puedeContraer(item) && contraer[index] && (
                            <Icono
                              style={{
                                position: 'absolute',
                                bottom: '-10px',
                                left: '50%',
                                padding: '0',
                                margin: '0',
                                transform: 'translateX(-50%)',
                                backgroundColor: colorFondoSigla,
                                zIndex: 1,
                                color: colorTextoSigla,
                                borderRadius: '50%',
                              }}
                            >
                              {contraer[index]
                                ? 'keyboard_arrow_up'
                                : 'keyboard_arrow_down'}
                            </Icono>
                          )}
                          {item.estado === 'INACTIVO' && (
                            <Chip
                              sx={{
                                marginTop: '10px',
                                padding: '8px',
                              }}
                              label="Inactivo"
                            />
                          )}
                        </Box>
                      </Grid>
                    </Box>
                  </Box>
                </Stack>
              }
            >
              {item.dependencias &&
              item.dependencias.length > 0 &&
              !contraer[index] ? (
                <NodoArbol
                  mostrarUnidades={mostrarUnidades}
                  dependencias={item.dependencias}
                  agregarDependencia={agregarDependencia}
                  editarDependencia={editarDependencia}
                  inactivarDependencia={inactivarDependencia}
                  onClickItem={onClickItem}
                  idOrganismoSeleccionado={idOrganismoSeleccionado}
                ></NodoArbol>
              ) : null}
            </TreeNode>
          )
        }
      })}
    </>
  ) : null
}
export default NodoArbol
