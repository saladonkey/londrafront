import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Grid,
  useTheme,
} from '@mui/material'
import { useAlerts, useSession } from '@/hooks'
import { delay, InterpreteMensajes } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { FormInputRadioIcon } from 'src/components/form'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { cambioEntidad } from './entidadTypes'
import { AlertDialog } from '@/components/modales/AlertDialog'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'

export interface ModalEntidadType {
  entidad: cambioEntidad
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalEntidad = ({
  entidad,
  accionCorrecta,
  accionCancelar,
}: ModalEntidadType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [modificado, setModificado] = useState(false)
  // Hook para mostrar alertas
  const { Alerta } = useAlerts()

  // Proveedor de la sesión
  const { sesionPeticion } = useSession()
  const theme = useTheme() // Obtiene el tema actual

  const [mostrarAlertaAdvertencia, setMostrarAlertaAdvertencia] =
    useState<boolean>(false)

  const { handleSubmit, getValues, control, formState } =
    useForm<cambioEntidad>({
      defaultValues: {
        id: entidad?.id,
        nombre: entidad?.nombre,
        sigla: entidad?.sigla,
        tipoInstancia: entidad?.tipoInstancia,
      },
      mode: 'onChange',
    })

  const cancelarAlertaAdvertencia = () => {
    setMostrarAlertaAdvertencia(false)
  }

  const aceptarAlertaAdvertencia = () => {
    guardarActualizarEntidad({
      id: entidad?.id,
      entidad: '',
      nombre: getValues('nombre'),
      sigla: getValues('sigla'),
      tipoInstancia: getValues('tipoInstancia'),
    })
    setMostrarAlertaAdvertencia(false)
  }

  const guardarActualizarEntidad = async (data: cambioEntidad) => {
    if (
      entidad?.tipoInstancia !== data.tipoInstancia &&
      !mostrarAlertaAdvertencia
    ) {
      setMostrarAlertaAdvertencia(true)
      return
    }

    // Actualiza el tipo de instancia en el objeto data
    data.sigla = data.sigla.toUpperCase()
    await guardarActualizarEntidadPeticion(data)
  }

  const guardarActualizarEntidadPeticion = async (
    datosActualizarEntidad: cambioEntidad
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/configuracion-inicial/entidad`,
        tipo: 'patch',
        body: datosActualizarEntidad,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })

      await delay(1000)
      if (entidad?.tipoInstancia !== datosActualizarEntidad?.tipoInstancia) {
        window.location.reload()
      } else {
        accionCorrecta()
      }
    } catch (e) {
      imprimir(`Error al actualizar entidad`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  useEffect(() => {
    if (!entidad?.id) {
      accionCancelar()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entidad])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaAdvertencia}
        titulo={<TooltipOverflow textVariant="h6" text={'Alerta'} />}
        texto={`¿Está seguro de cambiar el tipo de instancia de la entidad? Esta acción no se podrá restablecer. ¿Desea continuar?`}
      >
        <Button onClick={cancelarAlertaAdvertencia}>Cancelar</Button>
        <Button onClick={aceptarAlertaAdvertencia}>Si, continuar</Button>
      </AlertDialog>

      <form onSubmit={handleSubmit(guardarActualizarEntidad)}>
        <DialogContent dividers>
          <Grid container direction={'column'} justifyContent="space-evenly">
            <Box height={'15px'} />
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={12} sx={{ textAlign: 'center' }}>
                <FormInputRadioIcon
                  id="tipoInstancia"
                  name="tipoInstancia"
                  control={control}
                  label=""
                  onChangeInput={(e) => {
                    setModificado(e !== entidad.tipoInstancia)
                  }}
                  options={[
                    {
                      value: 'NACIONAL',
                      label: 'Nacional',
                      descripcion:
                        'La entidad no cuenta con regionales y solo existe una administración en el país.',
                      srcImage:
                        theme.palette.mode === 'dark'
                          ? `${Constantes.sitePath}/tipo-entidad/bolivia_nacional_dark.svg`
                          : `${Constantes.sitePath}/tipo-entidad/bolivia_nacional.svg`,
                    },
                    {
                      value: 'REGIONAL',
                      label: 'Regional',
                      descripcion:
                        'La entidad tiene más de una regional en el país y cada regional se organiza de forma independiente.',
                      srcImage:
                        theme.palette.mode === 'dark'
                          ? `${Constantes.sitePath}/tipo-entidad/bolivia_regional_dark.svg`
                          : `${Constantes.sitePath}/tipo-entidad/bolivia_regional.svg`,
                    },
                  ]}
                  rules={{ required: 'Este campo es requerido' }}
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
            disabled={!modificado || !formState.isValid || loadingModal}
            type={'submit'}
          >
            Guardar
          </Button>
        </DialogActions>
      </form>
    </>
  )
}
