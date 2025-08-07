import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Box,
  Button,
  CardActionArea,
  DialogActions,
  DialogContent,
  Grid,
  Skeleton,
  alpha,
  styled,
} from '@mui/material'
import {
  CrearEditarRegionalCRUDType,
  RegionalCRUDType,
} from '../types/regionalesCRUDTypes'
import { useAlerts, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { FormInputText } from 'src/components/form'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { useThemeContext } from '@/themes/ThemeRegistry'
import { Icono } from '@/components/Icono'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { useAuth } from '@/context/AuthProvider'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

export interface ModalRegionalType {
  regionalesData?: RegionalCRUDType[]
  regional?: RegionalCRUDType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

type ColorTipo = {
  codigoColor: string
  asignado: boolean
}

export const VistaModalRegional = ({
  regional,
  accionCorrecta,
  accionCancelar,
}: ModalRegionalType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { themeMode } = useThemeContext()
  const [colorSeleccionado, setColorSeleccionado] = useState<ColorTipo | null>({
    codigoColor: regional?.color || '',
    asignado: true,
  })
  const [colores, setColores] = useState<ColorTipo[]>([])
  const [loading, setLoading] = useState(false)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const { consultaRegionalesParaCambiarEspacioTrabajo } = useAuth()

  // Proveedor de la sesión
  const { sesionPeticionDatos } = useSession()

  const [mostrarTodos, setMostrarTodos] = useState(false)

  const peticionObtenerColores = async () => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<ColorTipo[]>({
      url: `${Constantes.baseUrl}/admin/regional/colores`,
    })
    setLoading(false)
    if (!esCorrecto) return []
    return datos || []
  }

  const { handleSubmit, control, formState } =
    useForm<CrearEditarRegionalCRUDType>({
      defaultValues: {
        id: regional?.id,
        nombre: regional?.nombre,
        sigla: regional?.sigla,
        color: regional?.color,
      },
      mode: 'onChange',
    })

  const guardarActualizarRegional = async (
    data: CrearEditarRegionalCRUDType
  ) => {
    if (!colorSeleccionado?.codigoColor) {
      Alerta({ mensaje: `Debe seleccionar un color`, variant: 'warning' })
      return
    }
    // Actualiza el estado del gestor de correspondencia en el objeto data
    data.estadoGestor = regional?.gestorCorrespondencia.estado || 'ACTIVO'
    data.sigla = data.sigla.toUpperCase()
    data.color =
      themeMode === 'dark'
        ? colorSeleccionado.codigoColor
        : colorSeleccionado.codigoColor
    await guardarActualizarRegionalesPeticion(data)
  }

  const guardarActualizarRegionalesPeticion = async (
    regional: CrearEditarRegionalCRUDType
  ) => {
    setLoadingModal(true)

    const { esCorrecto } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/regional${
        regional.id ? `/${regional.id}` : ''
      }`,
      tipo: !!regional.id ? 'patch' : 'post',
      body: regional,
    })
    setLoadingModal(false)
    if (!esCorrecto) {
      return
    } else {
      consultaRegionalesParaCambiarEspacioTrabajo()
      accionCorrecta()
      Alerta({
        mensaje: `${regional.id ? 'Regional modificada correctamente' : 'Regional registrada exitosamente'}`,
        variant: 'success',
      })
    }
  }

  const BoxStyle = styled(CardActionArea)(({ theme }) => ({
    height: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'red',
    border: `solid 1px ${theme.palette.divider}`,
    borderRadius: Number(theme.shape.borderRadius) * 1.25,
  }))

  useEffect(() => {
    const init = async () => {
      const respuesta = await peticionObtenerColores()
      setColores(respuesta)

      if (regional) {
        const initialColor = respuesta?.find(
          (color: ColorTipo) => color.codigoColor === regional?.color
        )
        setColorSeleccionado(initialColor || null)
        if (
          respuesta?.findIndex(
            (color) => color.codigoColor === regional?.color
          ) > 9
        ) {
          setMostrarTodos(true)
        }
      }
    }
    init().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form onSubmit={handleSubmit(guardarActualizarRegional)}>
      <DialogContent dividers>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                label="Nombre"
                disabled={loadingModal}
                placeholder="Ejemplo: La Paz"
                onChange={() => {}}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!value.trim()) {
                      return 'El nombre no puede contener solo espacios en blanco'
                    }
                    return true
                  },
                  maxLength: {
                    value: 150,
                    message: 'El campo debe tener máximo 150 caracteres',
                  },
                  minLength: {
                    value: 3,
                    message: 'El campo debe tener mínimo de 3 caracteres',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={6} mt={2}>
              <FormInputText
                id={'sigla'}
                control={control}
                name="sigla"
                label="Sigla"
                placeholder="Ejemplo: LP"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (/\s/.test(value)) {
                      return 'La sigla no debe contener espacios en blanco'
                    }
                    return true
                  },
                  maxLength: {
                    value: 20,
                    message: 'El campo debe tener máximo 20 caracteres',
                  },
                  minLength: {
                    value: 1,
                    message: 'El campo debe tener mínimo 1 carácter',
                  },
                }}
                upperCase={true}
              />
            </Grid>
          </Grid>
          <Box mt={4} mb={2}>
            <label htmlFor="Color">Color *</label>
          </Box>
          <Grid
            container
            direction="row"
            spacing={{ xs: 2, sm: 1, md: 2 }}
            my={4}
          >
            {loading &&
              Array.from({ length: 10 }).map((_, index) => (
                <Grid key={index} item xs={2.1}>
                  <BoxStyle sx={{ marginLeft: '20px' }}>
                    <Skeleton width={30} height={20} animation="wave" />
                  </BoxStyle>
                </Grid>
              ))}

            {!loading &&
              colores.filter(
                (color) =>
                  !color.asignado || color.codigoColor === regional?.color
              ).length === 0 && (
                <Grid item width={'100%'}>
                  <AlertCustomV2
                    mensaje={'Alcanzó el numero máximo de regionales'}
                    variant="warning"
                  />
                </Grid>
              )}
            {!loading &&
              colores.length > 0 && [
                ...colores
                  .filter(
                    (color) =>
                      !color.asignado || color.codigoColor === regional?.color
                  )
                  .slice(0, mostrarTodos ? undefined : 9)
                  .map((color) => {
                    const colorValue = color.codigoColor
                    const isSelected =
                      colorSeleccionado?.codigoColor === color.codigoColor
                    return (
                      <Grid key={colorValue} item xs={2.1}>
                        <BoxStyle
                          sx={{
                            marginLeft: '20px',
                            ...(isSelected && {
                              bgcolor: alpha(colorValue, 0.1),
                              borderColor: alpha(colorValue, 0.2),
                              transition: (theme) =>
                                theme.transitions.create('all', {
                                  easing: theme.transitions.easing.easeInOut,
                                  duration: theme.transitions.duration.shorter,
                                }),
                            }),
                          }}
                          onClick={() => setColorSeleccionado(color)}
                        >
                          <Box
                            sx={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              bgcolor: color.codigoColor,
                              transition: (theme) =>
                                theme.transitions.create('all', {
                                  easing: theme.transitions.easing.easeInOut,
                                  duration: theme.transitions.duration.shorter,
                                }),
                              ...(isSelected && { transform: 'none' }),
                            }}
                          />
                        </BoxStyle>
                      </Grid>
                    )
                  }),

                colores.filter(
                  (color) =>
                    !color.asignado || color.codigoColor === regional?.color
                ).length > 9 && (
                  <Grid key={`mostrarTodosBtn-${mostrarTodos}`} item xs={2.1}>
                    <TooltipCustom
                      title={mostrarTodos ? 'Mostrar menos' : 'Mostrar todos'}
                    >
                      <BoxStyle
                        sx={{
                          marginLeft: '20px',
                        }}
                        onClick={() => {
                          setMostrarTodos((mostrarTodos) => !mostrarTodos)
                        }}
                      >
                        <Icono>
                          {mostrarTodos ? 'expand_less' : 'expand_more'}
                        </Icono>
                      </BoxStyle>
                    </TooltipCustom>
                  </Grid>
                ),
              ]}
          </Grid>
          <ProgresoLineal mostrar={loadingModal} />
        </Grid>
      </DialogContent>
      <DialogActions
        sx={{
          my: 1,
          mx: 2,
          justifyContent: {
            lg: 'flex-end',
            md: 'flex-end',
            xs: 'center',
            sm: 'center',
          },
        }}
      >
        <Button
          variant={'outlined'}
          disabled={loadingModal}
          onClick={accionCancelar}
          startIcon={<Icono color="inherit">close</Icono>}
        >
          Cancelar
        </Button>
        <Button
          variant={'contained'}
          disabled={!formState.isValid}
          type={'submit'}
          startIcon={<Icono color="inherit">save</Icono>}
        >
          Guardar
        </Button>
      </DialogActions>
    </form>
  )
}
