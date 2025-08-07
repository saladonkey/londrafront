import React, {
  Ref,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react'
import {
  alpha,
  Box,
  Button,
  CardActionArea,
  DialogActions,
  DialogContent,
  Grid,
  Typography,
  useTheme,
} from '@mui/material'
import { delay } from '@/utils'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { useForm } from 'react-hook-form'
import { useSession } from '@/hooks'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { Constantes } from '@/config/Constantes'
import { FormInputText } from '@/components/form'
import { Icono } from '@/components/Icono'
import { useDebouncedCallback } from 'use-debounce'
import { IconoTooltip } from '@/components/botones/IconoTooltip'

export type ListaPlantillaItem = {
  key: string
  id: string
  nombre: string
  tipo: string
  sigla: string
  version: string
  validezLegal: string
  multiplesPara: string
  estado: string
}

export type HojaRutaItem = {
  id: string
  cite: string
  asunto: string
  // TODO debe ser requerido
  participanteConHojaRuta?: {
    nombrePersona: string
    nombreParticipante: string
  }
}

export type ObtenerListaPlantilla = Array<ListaPlantillaItem>

export type FormModel = {
  plantilla?: ListaPlantillaItem | null
  hojaRuta?: HojaRutaItem | null
  conHR?: boolean | null
  citeHR?: string | null
  asuntoHR?: string | null
}

const INITIAL_VALUES: FormModel = {
  plantilla: null,
  hojaRuta: null,
  conHR: null,
  citeHR: null,
  asuntoHR: null,
}

export type FormOptions = {
  title?: string
  data?: { hojaRuta?: HojaRutaItem }
  soloLectura?: boolean
  onComplete?: (result: FormModel) => void
}

export type NuevoDocRef = { open: (opt?: FormOptions) => void }

type Props = {
  // nada
  ocultarTipoDocumento?: boolean
  mensajeDocumento?: string
}

const FormDialogComponent = (props: Props, ref: Ref<NuevoDocRef>) => {
  const { sesionPeticionDatos } = useSession()
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [validando, setValidando] = useState<boolean>(false)
  const [formOptions, setFormOptions] = useState<FormOptions>({})
  const [todasPlantillas, setTodasPlantillas] = useState<ListaPlantillaItem[]>(
    []
  )

  const {
    handleSubmit,
    watch,
    control,
    reset,
    formState,
    setError,
    clearErrors,
    setValue,
  } = useForm<FormModel>({
    defaultValues: { ...INITIAL_VALUES },
    mode: 'onChange',
  })

  const citeHR = watch('citeHR')
  const conHR = watch('conHR')
  const hojaRuta = watch('hojaRuta')

  const consultaValidarCite = async (citeHR: string) => {
    setValidando(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<HojaRutaItem>({
      url: `${Constantes.baseUrl}/hojas-ruta/verifica-cite`,
      params: { cite: citeHR.trim() },
    })
    setValidando(false)
    if (!esCorrecto) {
      return
    }
    if (!datos) {
      setError('citeHR', {
        type: 'verifica-cite',
        message: 'No se encontró una hoja de ruta con este CITE',
      })
    } else {
      clearErrors('citeHR')
    }
    setValue('hojaRuta', datos || null)
  }

  const debounce = useDebouncedCallback(consultaValidarCite, 1000)

  useEffect(() => {
    if (formOptions.soloLectura) return
    if (citeHR) debounce(citeHR)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formOptions.soloLectura, citeHR])

  const clickGuardar = async (data: FormModel) => {
    if (formOptions.onComplete) {
      await cerrarModalModulo()
      formOptions.onComplete({
        ...data,
        hojaRuta: data.conHR ? data.hojaRuta : null,
      })
    }
  }

  const cerrarModalModulo = async () => {
    setOpen(false)
    await delay(500)
    reset({ ...INITIAL_VALUES })
  }

  const peticionParametrosTipoOptions = async () => {
    setLoading(true)
    const { esCorrecto, datos } =
      await sesionPeticionDatos<ObtenerListaPlantilla>({
        url: `${Constantes.baseUrl}/documentos/lista-plantillas`,
      })
    setLoading(false)
    if (!esCorrecto || !datos) {
      return
    }
    setTodasPlantillas(datos.map((item) => ({ ...item, key: item.id })))
  }

  const init = async () => {
    if (!props.ocultarTipoDocumento) {
      await peticionParametrosTipoOptions()
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initCallback = useCallback(init, [])

  const refHandler: () => NuevoDocRef = () => ({
    open: (options = {}) => {
      setFormOptions(options)
      setOpen(true)
      const nuevoValorForm: FormModel = {}
      if (options.data?.hojaRuta) {
        nuevoValorForm.hojaRuta = options.data.hojaRuta
        nuevoValorForm.conHR = true
        nuevoValorForm.citeHR = options.data.hojaRuta.cite
        nuevoValorForm.plantilla = null
      } else {
        nuevoValorForm.hojaRuta = null
        nuevoValorForm.conHR = null
        nuevoValorForm.citeHR = null
        nuevoValorForm.plantilla = null
      }
      reset(nuevoValorForm)
      initCallback()
    },
  })
  useImperativeHandle(ref, refHandler, [reset, initCallback])

  const renderCardButton = ({
    mensaje,
    onClick,
    seleccionado = false,
    icono,
  }: {
    mensaje: string
    onClick?: () => void
    seleccionado?: boolean
    icono?: string
  }) => {
    const bgColor = seleccionado
      ? alpha(theme.palette.primary.main, 0.07)
      : theme.palette.background.default
    const borderColor = seleccionado
      ? theme.palette.primary.main
      : theme.palette.divider
    const iconColor = seleccionado
      ? theme.palette.primary.main
      : theme.palette.text.disabled

    return (
      <Box p={2} borderRadius={2} overflow="hidden">
        <CardActionArea onClick={onClick} disabled={formOptions.soloLectura}>
          <Box
            sx={{
              minHeight: '140px',
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: bgColor,
              border: `solid 1px ${borderColor}`,
              p: 2,
            }}
          >
            <Box sx={{ fontSize: '48px', color: iconColor }}>
              <Icono fontSize="inherit" color="inherit">
                {icono}
              </Icono>
            </Box>
            <Typography
              align="center"
              color={seleccionado ? 'primary' : 'text.disabled'}
            >
              {mensaje}
            </Typography>
          </Box>
        </CardActionArea>
      </Box>
    )
  }

  return (
    <>
      <CustomDialog
        isOpen={open}
        handleClose={cerrarModalModulo}
        title={formOptions.title || 'Nuevo documento'}
        icon="post_add"
      >
        <form onSubmit={handleSubmit(clickGuardar)}>
          <DialogContent style={{ margin: 0, padding: 0 }}>
            <Box height={2}>
              <ProgresoLineal mostrar={loading} />
            </Box>
            <Box p={3}>
              {!props.ocultarTipoDocumento && (
                <Box>
                  <FormInputAutocomplete
                    id={'icono'}
                    control={control}
                    name="plantilla"
                    label={'Tipo de documento'}
                    placeholder="Selecciona un documento"
                    variant="outlined"
                    selectOnFocus
                    forcePopupIcon
                    disabled={loading}
                    options={todasPlantillas}
                    isOptionEqualToValue={(option, value) =>
                      option.id === value.id
                    }
                    rules={{ required: 'Este campo es requerido' }}
                    getOptionLabel={(option) =>
                      `${option.nombre} (${option.sigla})`
                    }
                    renderOption={(option) => (
                      <>
                        {option.nombre} ({option.sigla})
                      </>
                    )}
                  />
                </Box>
              )}

              <Typography variant="subtitle2" sx={{ pt: 2 }}>
                Asociar con: *
              </Typography>

              <Grid container justifyContent={'center'}>
                {!formOptions.soloLectura && (
                  <Grid item xs={6}>
                    {renderCardButton({
                      mensaje: 'Nueva hoja de ruta',
                      seleccionado: conHR !== null && !conHR,
                      onClick: () => setValue('conHR', false),
                      icono: 'create_new_folder',
                    })}
                  </Grid>
                )}

                <Grid item xs={6}>
                  {renderCardButton({
                    seleccionado: conHR !== null && conHR,
                    mensaje: props.mensajeDocumento || 'Hoja de ruta existente',
                    onClick: () => setValue('conHR', true),
                    icono: 'snippet_folder',
                  })}
                </Grid>
              </Grid>

              {conHR !== null && conHR && (
                <>
                  {!hojaRuta && (
                    <Box width={'100%'}>
                      <FormInputText
                        id="citeHR"
                        name="citeHR"
                        control={control}
                        label="CITE de hoja de ruta"
                        variant="outlined"
                        clearable={!formOptions.soloLectura}
                        placeholder="Ingrese el CITE de la hoja de ruta"
                        disabled={
                          loading || formOptions.soloLectura || validando
                        }
                        loading={validando}
                        rules={{ required: 'Este campo es requerido' }}
                      />
                    </Box>
                  )}
                  {hojaRuta && (
                    <Box mb={1}>
                      <Box
                        width={'100%'}
                        p={2}
                        sx={{
                          backgroundColor: theme.palette.background.default,
                        }}
                      >
                        <Box display={'flex'} alignItems={'center'}>
                          <Typography variant="body1" color="primary">
                            {hojaRuta.cite}
                          </Typography>
                          {!formOptions.soloLectura && (
                            <IconoTooltip
                              id={`remover-usuario`}
                              titulo={'Cambiar'}
                              color={'primary'}
                              desactivado={loading || validando}
                              accion={() => {
                                setValue('hojaRuta', null)
                              }}
                              icono={'edit'}
                              name={'cambiar'}
                            />
                          )}
                        </Box>
                        <Typography variant="body2">
                          {hojaRuta.asunto}
                        </Typography>

                        {hojaRuta.participanteConHojaRuta && (
                          <>
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                                color: 'text.secondary',
                              }}
                              mt={2}
                            >
                              <Typography
                                noWrap
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                  mb: 2,
                                }}
                              >
                                <Icono color="inherit">person</Icono> Está con:
                              </Typography>
                              <Box>
                                <Typography noWrap>
                                  {hojaRuta.participanteConHojaRuta.nombrePersona.replace(
                                    /_/g,
                                    ' '
                                  )}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  component={'p'}
                                  noWrap
                                  color={'text.disabled'}
                                >
                                  {
                                    hojaRuta.participanteConHojaRuta
                                      .nombreParticipante
                                  }
                                </Typography>
                              </Box>
                            </Box>
                          </>
                        )}
                      </Box>
                    </Box>
                  )}
                </>
              )}
              {conHR !== null && !conHR && (
                <>
                  <Box display={'flex'} alignItems={'center'}>
                    <Box width={'100%'}>
                      <FormInputText
                        id="asuntoHR"
                        name="asuntoHR"
                        control={control}
                        label="Asunto de la hoja de ruta"
                        variant="outlined"
                        clearable={!formOptions.soloLectura}
                        placeholder="Ingrese el ASUNTO de la hoja de ruta"
                        disabled={
                          loading || formOptions.soloLectura || validando
                        }
                        multiline
                        rows={3}
                        loading={validando}
                        rules={{
                          required: 'Este campo es requerido',
                          minLength: {
                            value: 3,
                            message: ' al menos 3 caracteres',
                          },
                          maxLength: {
                            value: 100,
                            message: 'máximo 100 caracteres',
                          },
                        }}
                      />
                    </Box>
                  </Box>
                </>
              )}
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
              disabled={loading}
              onClick={cerrarModalModulo}
            >
              Cancelar
            </Button>
            <Button
              variant={'contained'}
              disabled={
                loading ||
                validando ||
                conHR === null ||
                (!conHR && !formState.isValid) ||
                (conHR && (!formState.isValid || !hojaRuta))
              }
              type={'submit'}
            >
              Continuar
            </Button>
          </DialogActions>
        </form>
      </CustomDialog>
    </>
  )
}

export const FormNuevoDocumento = forwardRef(FormDialogComponent)
