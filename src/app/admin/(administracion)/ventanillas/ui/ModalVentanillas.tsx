import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Button, DialogActions, DialogContent, Grid } from '@mui/material'
import {
  CrearEditarVentanillaCRUDType,
  OrganismoType,
  RegionalType,
  VentanillaCRUDType,
} from '../types/ventanillasCRUDTypes'
import { useAlerts, useSession } from '@/hooks'
import { delay, InterpreteMensajes } from '@/utils'
import {
  Constantes,
  IdRegionalCero,
  LIMITE_DATOS_AUTOCOMPLETE,
} from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { FormInputText } from 'src/components/form'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { useDebouncedCallback } from 'use-debounce'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { useAuth } from '@/context/AuthProvider'
import {
  RegionalEstado,
  VentanillaEstado,
} from '@/app/admin/(administracion)/unidades/types/unidadOrganizacionalCRUDType'

export interface ModalVentanillaType {
  ventanilla?: VentanillaCRUDType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalVentanilla = ({
  ventanilla,
  accionCorrecta,
  accionCancelar,
}: ModalVentanillaType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [loadingSelect, setLoadingSelect] = useState<boolean>(false)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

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
  //Peticion para obtener las regionales
  const obtenerOrganismosPeticion = async (
    idRegional: string,
    filtroNombreOrganismo: string
  ) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama/unidades-organizacionales`,
        params: {
          ocultarPadre: true,
          estado: VentanillaEstado.ACTIVO,
          ...(filtroNombreOrganismo.length == 0
            ? {}
            : { filtro: filtroNombreOrganismo }),
          ...(idRegional?.length == 0
            ? {}
            : { idRegional: idRegionalWatch?.value }),
        },
      })
      setOrganismosData(respuesta.datos.filas || [])
      return respuesta.datos.filas
    } catch (e) {
      imprimir(`Error al obtener organismos`, e)
    } finally {
      setLoadingSelect(false)
    }
  }
  const { handleSubmit, control, formState, watch, setValue } =
    useForm<CrearEditarVentanillaCRUDType>({
      mode: 'all',
      defaultValues: {
        id: ventanilla?.id,
        nombre: ventanilla?.nombre,
        direccion: ventanilla?.direccion,
        idOrganismo: ventanilla?.organismo
          ? {
              key: ventanilla?.idOrganismo || '',
              label: ventanilla?.organismo.nombre || '',
              value: ventanilla?.idOrganismo || '',
            }
          : null,
        idRegional: ventanilla?.regional
          ? {
              key: ventanilla.regional.id,
              label: ventanilla.regional.nombre,
              value: ventanilla.regional.id,
            }
          : null,
      },
    })

  const idRegionalWatch = watch('idRegional')
  const guardarActualizarVentanilla = async (
    data: CrearEditarVentanillaCRUDType
  ) => {
    await guardarActualizarVentanillasPeticion(data)
  }

  const guardarActualizarVentanillasPeticion = async (
    ventanilla: CrearEditarVentanillaCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/ventanillas${
          ventanilla.id ? `/${ventanilla.id}` : ''
        }`,
        tipo: !!ventanilla.id ? 'patch' : 'post',
        body: {
          ...ventanilla,
          idOrganismo: ventanilla.idOrganismo?.value,
          idRegional: ventanilla.idRegional?.value,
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

  const debouncedOrgnanismos = useDebouncedCallback(
    (idRegional: string, filtroNombreOrganismo: string) => {
      obtenerOrganismosPeticion(idRegional, filtroNombreOrganismo)
    },
    1000
  )
  const debouncedRegional = useDebouncedCallback((filtroNombre: string) => {
    obtenerRegionalesPeticion(filtroNombre)
  }, 1000)

  useEffect(() => {
    if (!esEntidadTipoRegional) {
      obtenerOrganismosPeticion(IdRegionalCero, '')
    } else {
      obtenerRegionalesPeticion()
    }
    if (ventanilla?.regional) {
      setRegionalSelect(ventanilla.regional.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (idRegionalWatch?.value && idRegionalWatch.value.length > 0) {
      obtenerOrganismosPeticion(idRegionalWatch.value, '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idRegionalWatch])

  useEffect(() => {
    if (regionalSeleccionada) {
      setValue('idRegional', regionalSeleccionada)
      setRegionalSelect(regionalSeleccionada.value)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionalSeleccionada])

  return (
    <form onSubmit={handleSubmit(guardarActualizarVentanilla)}>
      <DialogContent dividers>
        <Grid container direction={'column'} justifyContent="space-evenly">
          {esEntidadTipoRegional && (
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
                disabled={loadingModal || !!regionalSeleccionada}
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
                searchIcon
              />
            </Grid>
          )}
          <Box height={'10px'} />
          <Grid item xs={12} sm={12} md={12}>
            <FormInputAutocomplete
              id={'idOrganismo'}
              loading={loadingSelect}
              control={control}
              name="idOrganismo"
              label={'Unidad Organizacional de la que depende'}
              placeholder="Seleccione la unidad organizacional de la que depende"
              disabled={
                loadingModal || esEntidadTipoRegional ? !regionalSelect : false
              }
              options={organismoData?.map((organismo) => ({
                key: organismo.id,
                value: organismo.id,
                label: organismo.nombre,
              }))}
              onInputChange={(event, value) => {
                debouncedOrgnanismos(regionalSelect, value)
              }}
              getOptionLabel={(option) => option.label}
              renderOption={(option) => <>{option.label}</>}
              rules={{
                required: {
                  value: true,
                  message: 'Este campo es requerido',
                },
              }}
              searchIcon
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
                placeholder="Ejemplo: Ventanilla 1"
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
                    value: 50,
                    message: 'El campo debe tener máximo 50 caracteres',
                  },
                  minLength: {
                    value: 3,
                    message: 'El campo debe tener mínimo 3 caracteres',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={12} md={12}>
              <FormInputText
                id={'dirección'}
                control={control}
                name="direccion"
                label="Dirección"
                placeholder="Ejemplo: Pedro Salazar #330"
                disabled={loadingModal}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!value.trim()) {
                      return 'La dirección no puede contener solo espacios en blanco'
                    }
                    return true
                  },
                  maxLength: {
                    value: 50,
                    message: 'El campo debe tener máximo 50 caracteres',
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
