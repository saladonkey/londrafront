import { Box, Button, DialogActions, Grid, DialogContent } from '@mui/material'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  CrearEditarUnidadOrganizacionalType,
  OrganismoEstado,
  RegionalEstado,
  UnidadType,
} from '../types/unidadOrganizacionalCRUDType'
import { useAlerts, useSession } from '@/hooks'
import { FormInputText } from '@/components/form'
import {
  Constantes,
  IdRegionalCero,
  LIMITE_DATOS_AUTOCOMPLETE,
} from '@/config/Constantes'
import { InterpreteMensajes, delay } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { useDebouncedCallback } from 'use-debounce'
import { nodoType } from '@/components/baseTree/base-tree-types'
import { RegionalType } from '../types/ventanillasCRUDTypes'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { useAuth } from '@/context/AuthProvider'
import { Icono } from '@/components/Icono'

export interface ModalOrganismoType {
  organismo?: CrearEditarUnidadOrganizacionalType | undefined | null
  organismoPadre?: nodoType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalUnidadOrganizacional = ({
  organismo,
  organismoPadre,
  accionCorrecta,
  accionCancelar,
}: ModalOrganismoType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const [loadingSelect, setLoadingSelect] = useState<boolean>(false)
  const [regionalesData, setRegionalesData] = useState<RegionalType[]>([])

  //alertas
  const { Alerta } = useAlerts()

  //sesion
  const { sesionPeticion } = useSession()
  const { esEntidadTipoRegional, regionalSeleccionada } = useAuth()

  const [organismosListado, setOrganismosListado] = useState<UnidadType[]>([])
  const [regionalSelect, setRegionalSelect] = useState<string>(IdRegionalCero)
  const [listarOrganismo, setListarOrganismo] = useState<boolean>(true)

  const { handleSubmit, control, formState, setValue, watch } =
    useForm<CrearEditarUnidadOrganizacionalType>({
      defaultValues: {
        id: organismo?.id,
        idOrganismoPadre: {
          key:
            (organismoPadre ? organismoPadre.id : organismo?.padre?.id) || '',
          label:
            (organismoPadre
              ? organismoPadre.nombre
              : organismo?.padre?.nombre) || '',
          value:
            (organismoPadre ? organismoPadre.id : organismo?.padre?.id) || '',
        },
        nombre: organismo?.nombre,
        sigla: organismo?.sigla,
        idRegional: organismoPadre
          ? {
              key: organismoPadre ? organismoPadre?.idRegional : '',
              label: organismoPadre ? organismoPadre?.nombreRegional : '',
              value: organismoPadre ? organismoPadre?.idRegional : '',
            }
          : organismo?.idRegional || regionalSeleccionada,
      },
      mode: 'onChange',
    })

  useEffect(() => {
    if (regionalSeleccionada) {
      setListarOrganismo(false)
    }
  }, [regionalSeleccionada])

  //Peticion para obtener las regionales
  const obtenerRegionalesPeticion = async (filtroNombre?: string) => {
    try {
      setLoadingSelect(true)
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
    setLoadingSelect(false)
  }

  const obtenerOrganismosPeticion = async (
    idRegional: string,
    filtroNombre: string
  ) => {
    try {
      setLoadingSelect(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama/unidades-organizacionales`,
        params: {
          ...(filtroNombre?.length == 0 ? {} : { filtro: filtroNombre }),
          estado: OrganismoEstado.ACTIVO,
          limite: LIMITE_DATOS_AUTOCOMPLETE,
          excluirOrganismoYDependencias: true,
          ...(organismo?.id ? { idOrganismoSeleccionado: organismo.id } : {}),
          ...(idRegional?.length == 0 ? {} : { idRegional: idRegional }),
          ...(regionalSeleccionada
            ? { idRegional: regionalSeleccionada.value }
            : {}),
        },
      })
      setOrganismosListado(respuesta.datos.filas || [])
      return respuesta.datos.filas
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingSelect(false)
    }
  }

  const guardarActualizarOrganismo = async (
    data: CrearEditarUnidadOrganizacionalType
  ) => {
    await guardarActualizarOrganismosPeticion(data)
  }

  const guardarActualizarOrganismosPeticion = async (
    organismo: CrearEditarUnidadOrganizacionalType
  ) => {
    try {
      setLoadingModal(true)
      await delay(500)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama${
          organismo?.id ? `/${organismo?.id}` : ''
        }`,
        tipo: !!organismo?.id ? 'patch' : 'post',
        body: {
          ...organismo,
          idOrganismoPadre: organismo?.idOrganismoPadre?.value,
          idRegional: esEntidadTipoRegional
            ? organismo.idRegional?.value
            : IdRegionalCero,
        },
      })
      Alerta({
        mensaje: respuesta.finalizado
          ? organismo?.id
            ? 'Se actualizó la información de la unidad organizacional exitosamente'
            : 'Unidad organizacional registrada exitosamente'
          : '',
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar organismo`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const debouncedOrganismos = useDebouncedCallback(
    (idRegional: string, filtroNombre: string) => {
      obtenerOrganismosPeticion(idRegional, filtroNombre)
    },
    1000
  )
  const debouncedRegional = useDebouncedCallback((filtroNombre: string) => {
    obtenerRegionalesPeticion(filtroNombre)
  }, 1000)

  useEffect(() => {
    if (esEntidadTipoRegional) {
      obtenerRegionalesPeticion().finally()
    }
    if (!organismoPadre) {
      obtenerOrganismosPeticion(regionalSelect, '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionalSelect])

  return (
    <>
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
                  label="Regional a la que depende:"
                  placeholder="Seleccione la regional de la que depende"
                  disabled={loadingModal || !!regionalSeleccionada}
                  options={regionalesData?.map((region) => ({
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
                      if (!organismoPadre) {
                        const selectedRegionalId = keys.value
                        setRegionalSelect(selectedRegionalId)
                        setValue('idOrganismoPadre', null)
                        setListarOrganismo(false)
                      }
                    }
                  }}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                />
              </Grid>
              <Box height={'15px'} />
            </>
          )}
          <Grid item xs={12} sm={12} md={12}>
            <FormInputAutocomplete
              id={'idOrganismoPadre'}
              loading={loadingSelect}
              control={control}
              disabled={
                loadingModal || organismoPadre
                  ? true
                  : esEntidadTipoRegional
                    ? listarOrganismo
                      ? organismo
                        ? false
                        : true
                      : false
                    : false
              }
              name={'idOrganismoPadre'}
              label={'Unidad Organizacional de nivel superior'}
              placeholder="Seleccione un Organismo"
              options={organismosListado?.map((organismo) => ({
                key: `${organismo.id}`,
                value: `${organismo.id}`,
                label: `${organismo.nombre}`,
              }))}
              onInputChange={(event, value) => {
                debouncedOrganismos(regionalSelect, value)
              }}
              getOptionLabel={(option) => option.label}
              renderOption={(option) => <>{option.label}</>}
              rules={{
                required: 'Este campo es requerido',
                validate: () => {
                  if (watch('idOrganismoPadre.key') === organismo?.id) {
                    return 'La unidad organizacional y el organismo padre no pueden ser iguales.'
                  }
                  return true
                },
              }}
            />
          </Grid>
          <Box height={'15px'} />
          <Grid item>
            <FormInputText
              id={'nombre'}
              control={control}
              name="nombre"
              label="Nombre: "
              placeholder="Ejemplo: Dirección General Ejecutiva"
              disabled={loadingModal}
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  if (!value.trim()) {
                    return 'El nombre no puede contener solo espacios en blanco'
                  }
                  return true
                },
                minLength: {
                  value: 3,
                  message: 'Mínimo 3 caracteres',
                },
                maxLength: {
                  value: 80,
                  message: 'Máximo 80 caracteres',
                },
              }}
            />
          </Grid>
          <Box height={'15px'} />

          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item>
              <FormInputText
                id={'sigla'}
                control={control}
                name="sigla"
                label="Sigla: "
                placeholder="Ejemplo: DGE"
                disabled={loadingModal}
                upperCase={true}
                rules={{
                  required: 'Este campo es requerido',
                  validate: (value) => {
                    if (!value.trim()) {
                      return 'La sigla no puede contener solo espacios en blanco'
                    }
                    return true
                  },
                  minLength: {
                    value: 2,
                    message: 'Mínimo 2 caracteres',
                  },
                  maxLength: {
                    value: 15,
                    message: 'Máximo 15 caracteres',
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
          justifyContent: {
            lg: 'flex-end',
            md: 'flex-end',
            xs: 'center',
            sm: 'center',
          },
          pt: 2,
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
          disabled={
            loadingModal || formState.isSubmitting || !formState.isValid
          }
          onClick={handleSubmit(guardarActualizarOrganismo)}
          startIcon={<Icono color="inherit">save</Icono>}
        >
          Guardar
        </Button>
      </DialogActions>
    </>
  )
}
