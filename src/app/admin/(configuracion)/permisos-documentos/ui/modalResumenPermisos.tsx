import {
  permisosDocumentosCRUDType,
  ResumenPermisosDocumentosType,
  tipoPermisosDocumentos,
  tipoPermisosDocumentosEnumValue,
} from '../types/permisosDocumentosType'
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

export interface ModalResumenPermisosType {
  nombreItem: string
  permisos?: permisosDocumentosCRUDType
  accionCancelar: () => void
}

export const VistaModalResumenPermisos = ({
  nombreItem,
  permisos,
  accionCancelar,
}: ModalResumenPermisosType) => {
  const [opcionesAsignarPermisos, setOpcionesAsignarPermisos] = useState<
    ResumenPermisosDocumentosType[]
  >([
    {
      value: tipoPermisosDocumentos.UNIDAD,
      label: 'Unidades organizacionales',
      icon: 'corporate_fare',
      permisosAsignados: [],
    },
    {
      value: tipoPermisosDocumentos.USUARIOS,
      label: 'Usuarios',
      icon: 'group',
      permisosAsignados: [],
    },
  ])

  const buscarPermisosSeleccionados = (
    permisos: permisosDocumentosCRUDType
  ): any[] => {
    const resultados: any[] = []
    if (permisos.checked === true) {
      resultados.push({
        id: permisos.value,
        nombre: permisos.label,
        datoAdicional: permisos.datoAdicional || null,
        detalleDocumento: permisos.detalleDocumentos
          ? permisos.detalleDocumentos
          : [],
      })
    }
    const buscar = (items: permisosDocumentosCRUDType['children']) => {
      if (!items || items.length === 0) return

      for (const item of items) {
        if (item.checked === true) {
          resultados.push({
            id: item.value,
            nombre: item.label,
            datoAdicional: item.datoAdicional || null,
            detalleDocumento: item.detalleDocumentos
              ? item.detalleDocumentos
              : [],
          })
          continue
        }

        buscar(item.children)
      }
    }

    buscar(permisos.children)
    return resultados
  }

  const asignarEnumPermisos = (tipo: tipoPermisosDocumentosEnumValue) => {
    switch (tipo) {
      case tipoPermisosDocumentosEnumValue.UNIDADES:
        return tipoPermisosDocumentos.UNIDAD
      case tipoPermisosDocumentosEnumValue.USUARIOS:
        return tipoPermisosDocumentos.USUARIOS
      case tipoPermisosDocumentosEnumValue.VENTANILLA:
        return tipoPermisosDocumentos.VENTANILLA
      case tipoPermisosDocumentosEnumValue.GESTOR_CORRESPONDENCIA:
        return tipoPermisosDocumentos.GESTOR_CORRESPONDENCIA
      case tipoPermisosDocumentosEnumValue.VENTANILLA_DIGITAL:
        return tipoPermisosDocumentos.VENTANILLA_DIGITAL
      default:
        return ''
    }
  }

  useEffect(() => {
    const obtenerPermisosSeleccionados = () => {
      if (permisos) {
        const resultados = buscarPermisosSeleccionados(permisos)

        for (const item of opcionesAsignarPermisos) {
          for (const permiso of resultados) {
            const destinoTipo = asignarEnumPermisos(
              permiso.id.split('-')[1] as tipoPermisosDocumentosEnumValue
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
          <Grid item xs={12} md={12} sm={12} marginTop={4} marginBottom={1}>
            {opcionesAsignarPermisos.map((opcion, index) => (
              <Grid key={`${index}-permisos`}>
                <Accordion disabled={opcion.permisosAsignados.length === 0}>
                  <AccordionSummary
                    expandIcon={<Icono>expand_more</Icono>}
                    aria-controls="panel2a-content"
                    id="panel2a-header"
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '3px',
                      }}
                    >
                      <Icono sx={{ marginRight: '5px' }}>{opcion.icon}</Icono>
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
                      {opcion.permisosAsignados?.map(
                        (permiso, indexPermiso) => (
                          <ListItem
                            key={`${index}-${indexPermiso}-permisoAsignado`}
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'flex-start',
                              padding: '5px 0',
                              '&:not(:last-child)': {
                                borderBottom: '1px solid #e0e0e0',
                              },
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                width: '100%',
                              }}
                            >
                              <Icono
                                sx={{ marginRight: '7px' }}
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
                            {permiso.detalleDocumento.map((item, indexItem) => (
                              <ListItem
                                key={`${index}-${indexPermiso}-${indexItem}-permisoAsignado`}
                                sx={{ pl: 4 }}
                              >
                                <ListItemText
                                  primary={`${item.detallesPermiso.length === 0 ? 'Puede ver cualquier documento' : 'Solo puede ver algunos documentos'}`}
                                  secondary={'Para ver más vaya a detalles'}
                                />
                              </ListItem>
                            ))}
                          </ListItem>
                        )
                      )}
                    </List>
                  </AccordionDetails>
                </Accordion>
                {index === opcionesAsignarPermisos.length - 1 ? null : (
                  <Divider />
                )}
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
