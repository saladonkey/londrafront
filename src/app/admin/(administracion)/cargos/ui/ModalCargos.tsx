import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Button, DialogActions, DialogContent, Grid } from '@mui/material'
import { useAlerts, useSession } from '@/hooks'
import { delay, InterpreteMensajes } from '@/utils'
import {
  Constantes,
  IdRegionalCero,
  LIMITE_DATOS_AUTOCOMPLETE,
} from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import {
  FormInputDropdown,
  FormInputText,
  optionType,
} from 'src/components/form'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { useDebouncedCallback } from 'use-debounce'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import {
  CargoCRUDType,
  CrearEditarCargoCRUDType,
  OrganismoType,
  RegionalType,
} from '../types/cargosCRUDTypes'
import {
  CrearEditarUnidadOrganizacionalType,
  OrganismoEstado,
  RegionalEstado,
} from '@/app/admin/(administracion)/unidades/types/unidadOrganizacionalCRUDType'
import { useAuth } from '@/context/AuthProvider'

export interface ModalCargoType {
  cargo?: CargoCRUDType | null
  organismo?: CrearEditarUnidadOrganizacionalType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalCargo = ({
  cargo,
  organismo,
  accionCorrecta,
  accionCancelar,
}: ModalCargoType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  const [loadingSelect, setLoadingSelect] = useState<boolean>(false)
  // Proveedor de la sesión
  const { sesionPeticion } = useSession()
  const { esEntidadTipoRegional, regionalSeleccionada } = useAuth()

  const [regionalesData, setRegionalesData] = useState<RegionalType[]>([])
  const [organismoData, setOrganismosData] = useState<OrganismoType[]>([])

  const [regionalSelect, setRegionalSelect] = useState<string>('')

  //Peticion para obtener las regionales
  const obtenerRegionalesPeticion = async (filtroNombre?: string) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/regional`,
        params: {
          ...(filtroNombre?.length == 0 ? {} : { filtro: filtroNombre }),
          estado: RegionalEstado.ACTIVO,
          limite: LIMITE_DATOS_AUTOCOMPLETE,
        },
      })
      setRegionalesData(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
    } finally {
    }
  }
  //Petición para obtener los Organismos
  const obtenerOrganismosPeticion = async (
    idRegional: string,
    filtroNombreOrganismo: string
  ) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama/unidades-organizacionales`,
        params: {
          ...(filtroNombreOrganismo.length == 0
            ? {}
            : { filtro: filtroNombreOrganismo }),
          ...(idRegional?.length == 0
            ? {}
            : { idRegional: idRegionalWatch.value }),
          ...(regionalSeleccionada
            ? { idRegional: regionalSeleccionada.value }
            : {}),
          ocultarPadre: true,
          estado: OrganismoEstado.ACTIVO,
          limite: LIMITE_DATOS_AUTOCOMPLETE,
        },
      })
      setOrganismosData(respuesta.datos.filas || [])
      return respuesta.datos.filas
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
    } finally {
      setLoadingSelect(false)
    }
  }
  const { handleSubmit, control, formState, watch, setValue } =
    useForm<CrearEditarCargoCRUDType>({
      defaultValues: {
        id: cargo?.id,
        nombre: cargo?.nombre,
        numeroAsignacion: cargo?.numeroAsignacion,
        tipo: cargo?.tipo,
        modalidad: cargo?.modalidad,
        idOrganismo: cargo
          ? {
              key: cargo?.idOrganismo,
              label: cargo?.nombreOrganismo,
              value: cargo?.idOrganismo,
            }
          : null,
        idRegional: {
          key: cargo?.idRegional,
          label: cargo?.nombreRegional,
          value: cargo?.idRegional,
        },
      },
      mode: 'onChange',
    })

  const idRegionalWatch = watch('idRegional')
  const guardarActualizarCargo = async (data: CrearEditarCargoCRUDType) => {
    await guardarActualizarCargoPeticion(data)
  }

  const guardarActualizarCargoPeticion = async (
    cargo: CrearEditarCargoCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const idRegional = cargo.idRegional as unknown as optionType
      const idOrganismo = cargo.idOrganismo as unknown as optionType
      // si en mi array exite el regional.nombre
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/cargos${
          cargo.id ? `/${cargo.id}` : ''
        }`,
        tipo: !!cargo.id ? 'patch' : 'post',
        body: {
          ...cargo,
          idOrganismo: idOrganismo.value,
          idRegional: idRegional.value,
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar regional`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const debouncedOrganismos = useDebouncedCallback(
    (idRegional: string, filtroNombreOrganismo: string) => {
      obtenerOrganismosPeticion(idRegional, filtroNombreOrganismo)
    },
    1000
  )
  const debouncedRegional = useDebouncedCallback((filtroNombre: string) => {
    obtenerRegionalesPeticion(filtroNombre)
  }, 1000)

  useEffect(() => {
    if (esEntidadTipoRegional) {
      obtenerRegionalesPeticion()
    } else {
      obtenerOrganismosPeticion(IdRegionalCero, '')
      setRegionalSelect(IdRegionalCero)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (idRegionalWatch?.value?.length > 0) {
      obtenerOrganismosPeticion(idRegionalWatch?.value, '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idRegionalWatch])

  useEffect(() => {
    if (organismo && organismo.id) {
      setValue('idOrganismo', {
        key: organismo.id,
        label: organismo.nombre,
        value: organismo.id,
      })
    }
    if (organismo?.idRegional) {
      setValue('idRegional', organismo?.idRegional)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organismo])

  const TipoCargo = [
    {
      key: 'MAXIMA_AUTORIDAD_EJECUTIVA',
      label: 'Máxima Autoridad Ejecutiva',
      value: 'MAXIMA_AUTORIDAD_EJECUTIVA',
    },
    { key: 'SUPERVISOR', label: 'Supervisor', value: 'SUPERVISOR' },
    {
      key: 'OPERATIVO',
      label: 'Operativo',
      value: 'OPERATIVO',
    },
  ]

  const TipoModalidad = [
    {
      key: 'A_PLAZO_FIJO',
      label: 'A plazo fijo',
      value: 'A_PLAZO_FIJO',
    },
    {
      key: 'CONDICIONAL_EVENTUAL',
      label: 'Condicional o eventual',
      value: 'CONDICIONAL_EVENTUAL',
    },
    {
      key: 'POR_REALIZACION_SERVICIO',
      label: 'Por realización de Servicio',
      value: 'POR_REALIZACION_SERVICIO',
    },
    {
      key: 'POR_TEMPORADA',
      label: 'Por temporada',
      value: 'POR_TEMPORADA',
    },
    {
      key: 'TIEMPO_INDEFINIDO',
      label: 'Tiempo indefinido',
      value: 'TIEMPO_INDEFINIDO',
    },
  ]
  useEffect(() => {
    if (regionalSeleccionada) {
      setValue('idRegional', regionalSeleccionada)
      setRegionalSelect(regionalSeleccionada.value)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionalSeleccionada])

  return (
    <form onSubmit={handleSubmit(guardarActualizarCargo)}>
      <DialogContent dividers>
        <Grid container direction={'column'} justifyContent="space-evenly">
          {esEntidadTipoRegional && (
            <>
              <Grid item xs={12} sm={12} md={12}>
                <FormInputAutocomplete
                  id={'idRegional'}
                  loading={loadingSelect}
                  control={control}
                  name="idRegional"
                  label="Regional"
                  placeholder="Seleccione la regional de la que depende"
                  freeSolo
                  newValues
                  forcePopupIcon
                  disabled={
                    loadingModal ||
                    !!organismo?.idRegional ||
                    !!regionalSeleccionada
                  }
                  options={regionalesData.map((region) => ({
                    key: region.id,
                    value: region.id,
                    label: region.nombre,
                  }))}
                  onInputChange={(event, value) => {
                    debouncedRegional(value)
                  }}
                  getOptionLabel={(option) => option.label}
                  renderOption={(option) => <>{option.label}</>}
                  onChange={(keys: any) => {
                    if (keys) {
                      const selectedRegionalId = keys.value
                      setRegionalSelect(selectedRegionalId)
                      setValue('idOrganismo', null)
                    }
                  }}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
              <Box height={'10px'} />
            </>
          )}
          <Grid item xs={12} sm={12} md={12}>
            <FormInputAutocomplete
              id={'idOrganismo'}
              loading={loadingSelect}
              control={control}
              name="idOrganismo"
              label={'Unidad oganizacional'}
              placeholder="Seleccione una unidad organizacional"
              freeSolo
              newValues
              forcePopupIcon
              disabled={
                loadingModal || organismo?.id
                  ? true
                  : esEntidadTipoRegional
                    ? !idRegionalWatch?.value
                    : false
              }
              options={organismoData?.map((organismo) => ({
                key: organismo.id,
                value: organismo.id,
                label: organismo.nombre,
              }))}
              onInputChange={(event, value) => {
                debouncedOrganismos(regionalSelect, value)
              }}
              getOptionLabel={(option) => option.label}
              renderOption={(option) => <>{option.label}</>}
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
          <Box height={'10px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'nombre'}
                control={control}
                name="nombre"
                label="Nombre"
                disabled={loadingModal}
                placeholder="Ejemplo: Responsable de auditoría"
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!value.trim()) {
                      return 'El campo no puede contener solo espacios en blanco'
                    }
                    return true
                  },
                  maxLength: {
                    value: 100,
                    message: 'El campo debe tener máximo 100 caracteres',
                  },
                  minLength: {
                    value: 3,
                    message: 'El campo debe tener mínimo 3 caracteres',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'numero asignacion'}
                control={control}
                name="numeroAsignacion"
                label="Nro. Asignación"
                disabled={loadingModal}
                placeholder="Ejemplo: 123"
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!/^\d+$/.test(value)) {
                      return 'El número de asignación debe contener solo números.'
                    }
                    if (parseInt(value, 10) === 0) {
                      return 'El número de asignación no puede ser 0.'
                    }
                    return true
                  },
                  maxLength: {
                    value: 10,
                    message: 'El campo debe tener máximo 10 caracteres',
                  },
                  minLength: {
                    value: 1,
                    message: 'El campo debe tener mínimo 1 carácter',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputDropdown
                id="tipo"
                name="tipo"
                control={control}
                label="Tipo de cargo"
                placeholder="Elija una opción"
                options={TipoCargo}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputDropdown
                id="modalidad"
                name="modalidad"
                control={control}
                label="Modalidad"
                placeholder="Elija una opción"
                options={TipoModalidad}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <ProgresoLineal mostrar={loadingModal} />
          <Box height={'5px'} />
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
        >
          Cancelar
        </Button>
        <Button
          variant={'contained'}
          disabled={!formState.isValid}
          type={'submit'}
        >
          Guardar
        </Button>
      </DialogActions>
    </form>
  )
}
