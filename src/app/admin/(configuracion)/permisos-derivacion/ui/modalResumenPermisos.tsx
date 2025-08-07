import {
  permisosDerivacionCRUDType,
  ResumenPermisosDerivacionType,
  ItemPermisosDerivacionType,
  tipoPermisosDerivacion,
  tipoPermisosDerivacionEnumValue,
} from '../types/permisosDerivacionType'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
  DialogActions,
  DialogContent,
  Grid,
  Box,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import Typography from '@mui/material/Typography'
import { Icono } from '@/components/Icono'
import Divider from '@mui/material/Divider'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

export interface ModalResumenPermisosType {
  nombreItem: string
  permisos?: permisosDerivacionCRUDType
  accionCancelar: () => void
}

export const VistaModalResumenPermisos = ({
  nombreItem,
  permisos,
  accionCancelar,
}: ModalResumenPermisosType) => {
  const [opcionesAsignarPermisos, setOpcionesAsignarPermisos] = useState<
    ResumenPermisosDerivacionType[]
  >([
    {
      value: tipoPermisosDerivacion.UNIDAD,
      label: 'Unidades organizacionales',
      icon: 'corporate_fare',
      permisosAsignados: [],
    },
    {
      value: tipoPermisosDerivacion.CARGO,
      label: 'Usuarios',
      icon: 'group',
      permisosAsignados: [],
    },
    {
      value: tipoPermisosDerivacion.VENTANILLA,
      label: 'Ventanilla',
      icon: 'markunread_mailbox',
      permisosAsignados: [],
    },
    {
      value: tipoPermisosDerivacion.GESTOR_CORRESPONDENCIA,
      label: 'Gestor',
      icon: 'inbox_customize',
      permisosAsignados: [],
    },
  ])

  const buscarPermisosSeleccionados = (
    permisos: permisosDerivacionCRUDType
  ): any[] => {
    const resultados: any[] = []

    const buscar = (items: permisosDerivacionCRUDType['children']) => {
      if (!items || items.length === 0) return

      for (const item of items) {
        if (item.checked === true) {
          resultados.push({
            id: item.value,
            nombre: item.label,
            datoAdicional: item.datoAdicional || null,
          })
          continue
        }

        buscar(item.children)
      }
    }

    buscar(permisos.children)
    return resultados
  }

  const asignarEnumPermisos = (tipo: tipoPermisosDerivacionEnumValue) => {
    switch (tipo) {
      case tipoPermisosDerivacionEnumValue.UNIDADES:
        return tipoPermisosDerivacion.UNIDAD
      case tipoPermisosDerivacionEnumValue.CARGOS:
        return tipoPermisosDerivacion.CARGO
      case tipoPermisosDerivacionEnumValue.VENTANILLA:
        return tipoPermisosDerivacion.VENTANILLA
      case tipoPermisosDerivacionEnumValue.GESTOR_CORRESPONDENCIA:
        return tipoPermisosDerivacion.GESTOR_CORRESPONDENCIA
      case tipoPermisosDerivacionEnumValue.VENTANILLA_DIGITAL:
        return tipoPermisosDerivacion.VENTANILLA_DIGITAL
      default:
        return ''
    }
  }

  const renderTodasLasOpcionesSeleccionadas = (
    permisosSeleccionados: ItemPermisosDerivacionType[]
  ) => {
    if (permisosSeleccionados.length === 0 || permisosSeleccionados.length > 1)
      return null

    const nombrePermiso = permisosSeleccionados[0].nombre
    const esFemenino = nombrePermiso.includes('as') // Ejemplo: "Ventanillas" o "Gestores de correspondencia"
    const mensajeFemenino = `Todas las ${nombrePermiso.toLowerCase()} seleccionadas`
    const mensajeMasculino = `Todos los ${nombrePermiso.toLowerCase()} seleccionados`
    const mensajeFinal = esFemenino ? mensajeFemenino : mensajeMasculino

    return (
      <>
        {permisosSeleccionados.length === 1 &&
          permisosSeleccionados[0]?.id.startsWith('0-') && (
            // Si el id empieza con 0- significa que se selecciono la opción "Todos" de un grupo determinado
            <AlertCustomV2 mensaje={mensajeFinal} variant="info" />
          )}
      </>
    )
  }

  useEffect(() => {
    const obtenerPermisosSeleccionados = () => {
      if (permisos) {
        const resultados = buscarPermisosSeleccionados(permisos)

        for (const item of opcionesAsignarPermisos) {
          for (const permiso of resultados) {
            const destinoTipo = asignarEnumPermisos(
              permiso.id.split('-')[1] as tipoPermisosDerivacionEnumValue
            )
            if (item.value === destinoTipo) {
              item.permisosAsignados.push(permiso)
            }
          }
        }

        setOpcionesAsignarPermisos([...opcionesAsignarPermisos])
      }
    }

    obtenerPermisosSeleccionados()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permisos])

  return (
    <>
      <DialogContent dividers>
        <Typography
          sx={{
            fontWeight: 'medium',
          }}
          variant={'h6'}
        >
          {nombreItem || ''}
          <Grid item xs={12} md={12} sm={12} marginTop={4}>
            {opcionesAsignarPermisos.map((opcion, index) => (
              <Grid key={`${index}-permisos`}>
                <Accordion disabled={opcion.permisosAsignados.length === 0}>
                  <AccordionSummary
                    expandIcon={<Icono>expand_more</Icono>}
                    aria-controls="panel2a-content"
                    id="panel2a-header"
                  >
                    <Box
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '10px',
                      }}
                    >
                      <Icono style={{ marginRight: '5px' }}>
                        {opcion.icon}
                      </Icono>
                      <Typography>{opcion.label}</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <List
                      sx={{
                        width: '100%',
                        bgcolor: 'background.paper',
                        padding: 0,
                      }}
                    >
                      {renderTodasLasOpcionesSeleccionadas(
                        opcion.permisosAsignados
                      )}
                      {opcion.permisosAsignados?.map(
                        (permiso, indexPermiso) => (
                          <ListItem
                            key={`${index}-${indexPermiso}-permisoAsignado`}
                          >
                            <Box
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                marginBottom: '1px',
                              }}
                            >
                              <Icono
                                style={{ marginRight: '7px' }}
                                fontSize="small"
                                color="secondary"
                              >
                                key
                              </Icono>
                              <ListItemText
                                primary={permiso.nombre}
                                secondary={permiso.datoAdicional}
                              />
                            </Box>
                          </ListItem>
                        )
                      )}
                    </List>
                  </AccordionDetails>
                </Accordion>
                {index === opcionesAsignarPermisos.length - 1 ? null : (
                  <Divider />
                )}
                <Box height={'20px'} />
              </Grid>
            ))}
          </Grid>
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button variant={'outlined'} onClick={accionCancelar}>
          Cerrar
        </Button>
      </DialogActions>
    </>
  )
}
