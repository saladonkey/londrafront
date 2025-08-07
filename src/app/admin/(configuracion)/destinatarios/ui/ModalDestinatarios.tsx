import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Box, Button, DialogActions, DialogContent } from '@mui/material'
import { useAlerts, useSession } from '@/hooks'
import { delay, InterpreteMensajes } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { FormInputDropdown, FormInputText } from 'src/components/form'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import {
  CrearEditarDestinatarioCRUDType,
  DestinatarioCRUDType,
} from '../types/destinatariosCRUDTypes'
import { EntidadOptionType } from '@/app/iniciar/types/entidadesTypes'
import { Servicios } from '@/services'
import { optionType } from '@/components/form'

enum TipoPersonaEnum {
  PERSONA_NATURAL = 'PERSONA_NATURAL',
  ENTIDAD_PUBLICA = 'ENTIDAD_PUBLICA',
  ENTIDAD_PRIVADA = 'ENTIDAD_PRIVADA',
}

export interface ModalDestinatarioType {
  destinatario?: DestinatarioCRUDType | null
  parametros: optionType[]
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalDestinatario = ({
  destinatario,
  accionCorrecta,
  accionCancelar,
  parametros,
}: ModalDestinatarioType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [entidadesData, setEntidadesData] = useState<EntidadOptionType[]>([])
  const [loadingAutoComplete, setLoadingAutoComplete] = useState<boolean>(false)
  const [tipoPersona, setTipoPersona] = useState<TipoPersonaEnum>(
    destinatario?.tipo || TipoPersonaEnum.ENTIDAD_PUBLICA
  )

  const obtenerEntidades = async () => {
    try {
      setLoadingAutoComplete(true)
      const respuesta = await Servicios.get({
        url: `${Constantes.baseUrl}/admin/configuracion-inicial/entidades-publicas`,
      })
      setEntidadesData(respuesta?.datos)
    } catch (e) {
      imprimir(`Error al obtener entidades: ${e}`)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingAutoComplete(false)
    }
  }

  const { handleSubmit, control, formState } =
    useForm<CrearEditarDestinatarioCRUDType>({
      defaultValues: {
        id: destinatario?.id,
        nombre: destinatario?.nombre,
        tipoPersona: destinatario?.tipo || TipoPersonaEnum.ENTIDAD_PUBLICA,
        entidadGoBo: destinatario?.idEntidadGobBo
          ? {
              key: destinatario?.idEntidadGobBo,
              value: destinatario?.idEntidadGobBo,
              label: destinatario?.nombreEntidad,
            }
          : undefined,
        entidad: destinatario?.nombreEntidad,
        cargo: destinatario?.cargo,
        direccion: destinatario?.direccion,
      },
      mode: 'onChange',
    })

  const guardarActualizarDestinatario = async (
    data: CrearEditarDestinatarioCRUDType
  ) => {
    await guardarActualizarDestinatarioPeticion(data)
  }

  const armarBody = (data: CrearEditarDestinatarioCRUDType) => {
    const { id, tipoPersona, nombre, direccion, cargo, entidad, entidadGoBo } =
      data
    const baseBody = {
      id,
      nombre,
      tipo: tipoPersona,
      ...(direccion ? { direccion } : {}),
    }
    if (validacionFormulario('publica')) {
      return {
        ...baseBody,
        cargo,
        idEntidadGobBo: entidadGoBo?.key || undefined,
        nombreEntidad: entidadGoBo?.label || undefined,
      }
    }

    if (validacionFormulario('privada')) {
      return {
        ...baseBody,
        cargo,
        nombreEntidad: entidad || undefined,
      }
    }

    if (validacionFormulario('natural')) {
      return baseBody
    }
    return {}
  }

  const guardarActualizarDestinatarioPeticion = async (
    data: CrearEditarDestinatarioCRUDType
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/destinatarios${
          data.id ? `/${data.id}` : ''
        }`,
        tipo: !!data.id ? 'patch' : 'post',
        body: armarBody(data),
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

  const validacionFormulario = (value: string): boolean => {
    if (value === 'publica') {
      return tipoPersona === TipoPersonaEnum.ENTIDAD_PUBLICA
    }

    if (value === 'privada') {
      return tipoPersona === TipoPersonaEnum.ENTIDAD_PRIVADA
    }

    if (value === 'natural') {
      return tipoPersona === TipoPersonaEnum.PERSONA_NATURAL
    }

    return false
  }

  useEffect(() => {
    obtenerEntidades().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box sx={{ overflow: 'auto' }}>
      <form onSubmit={handleSubmit(guardarActualizarDestinatario)}>
        <DialogContent dividers>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-evenly',
              flexDirection: 'column',
              gap: 1.5,
            }}
          >
            <FormInputDropdown
              control={control}
              name="tipoPersona"
              id={'tipoPersona'}
              label="Tipo destinatario"
              // loading={loadingTipoPersona}
              disabled={loadingModal}
              options={parametros}
              rules={{ required: 'Este campo es requerido' }}
              onChange={(value: any) => {
                setTipoPersona(value.target.value)
              }}
            />

            <FormInputText
              id={'nombre'}
              control={control}
              name="nombre"
              label="Nombre del destinatario externo"
              disabled={loadingModal}
              placeholder="Ej: Juan Perez"
              rules={{
                required: 'Este campo es requerido',
                maxLength: {
                  value: 70,
                  message: 'El campo debe tener máximo 70 caracteres',
                },
                minLength: {
                  value: 3,
                  message: 'El campo debe tener mínimo 3 caracteres',
                },
              }}
            />

            {validacionFormulario('privada') && (
              <FormInputText
                id={'entidad'}
                control={control}
                name="entidad"
                label="Entidad"
                disabled={loadingModal}
                placeholder="Ej: Banco Nacional de Bolivia (BNB)"
                rules={{
                  required: 'Este campo es requerido',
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
            )}

            {validacionFormulario('publica') && (
              <FormInputAutocomplete
                id={'entidadGoBo'}
                control={control}
                name="entidadGoBo"
                label="Entidad gob.bo"
                loading={loadingAutoComplete}
                searchIcon
                selectOnFocus
                newValues
                forcePopupIcon
                options={entidadesData.map((entidad) => ({
                  key: `${entidad.id}`,
                  value: `${entidad.id}`,
                  label: `${entidad.nombre}`,
                }))}
                isOptionEqualToValue={(option, value) =>
                  option.value === value.value
                }
                getOptionLabel={(option) => option.label}
                renderOption={(option) => <>{option.label}</>}
                rules={{
                  required: 'Este campo es requerido',
                }}
              />
            )}

            {!validacionFormulario('natural') && (
              <FormInputText
                id={'cargo'}
                control={control}
                name="cargo"
                label="Cargo"
                disabled={loadingModal}
                placeholder="Ej: Jefe de Área de comunicación"
                rules={{
                  required: 'Este campo es requerido',
                  maxLength: {
                    value: 70,
                    message: 'El campo debe tener máximo 70 caracteres',
                  },
                  minLength: {
                    value: 3,
                    message: 'El campo debe tener mínimo 3 caracteres',
                  },
                }}
              />
            )}

            <FormInputText
              id={'direccion'}
              control={control}
              name="direccion"
              label="Dirección"
              disabled={loadingModal}
              placeholder="Ej: Pedro Salazar 330"
              multiline={true}
              rows={2}
              rules={{
                // required: 'Este campo es requerido',
                maxLength: {
                  value: 70,
                  message: 'El campo debe tener máximo 70 caracteres',
                },
                minLength: {
                  value: 3,
                  message: 'El campo debe tener mínimo 3 caracteres',
                },
              }}
            />

            <ProgresoLineal mostrar={loadingModal} />
            <Box height={'5px'} />
          </Box>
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
    </Box>
  )
}
