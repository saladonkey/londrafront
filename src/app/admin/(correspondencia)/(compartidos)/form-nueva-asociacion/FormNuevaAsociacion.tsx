import React, {
  Ref,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react'
import {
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
}

export type ObtenerListaPlantilla = {
  filas: Array<ListaPlantillaItem>
  total: number
}

export type FormModel = {
  hojaRuta?: HojaRutaItem | null
  conHR?: boolean | null
  citeHR?: string | null
  asuntoHR?: string | null
}

const INITIAL_VALUES: FormModel = {
  hojaRuta: null,
  conHR: null,
  citeHR: null,
  asuntoHR: null,
}

export type FormOptions = {
  title?: string
  data?: { hojaRuta?: HojaRutaItem }
  soloLectura?: boolean
  onComplete?: (result: FormModel) => Promise<boolean>
}

export type AsociarRef = { open: (opt?: FormOptions) => void }

type Props = {
  // nada
  ocultarTipoDocumento?: boolean
}

const FormDialogComponent = (props: Props, ref: Ref<AsociarRef>) => {
  const { sesionPeticionDatos } = useSession()
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [validando, setValidando] = useState<boolean>(false)
  const [formOptions, setFormOptions] = useState<FormOptions>({})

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
      setLoading(true)
      const success = await formOptions.onComplete(data)
      setLoading(false)
      if (success) {
        await cerrarModalModulo()
      }
    }
  }

  const cerrarModalModulo = async () => {
    setOpen(false)
    await delay(500)
    reset({ ...INITIAL_VALUES })
  }

  const refHandler: () => AsociarRef = () => ({
    open: (options = {}) => {
      setFormOptions(options)
      setOpen(true)
      const nuevoValorForm: FormModel = {}
      if (options.data?.hojaRuta) {
        nuevoValorForm.hojaRuta = options.data.hojaRuta
        nuevoValorForm.conHR = true
        nuevoValorForm.citeHR = options.data.hojaRuta.cite
      } else {
        nuevoValorForm.hojaRuta = null
        nuevoValorForm.conHR = null
        nuevoValorForm.citeHR = null
      }
      reset(nuevoValorForm)
    },
  })
  useImperativeHandle(ref, refHandler, [reset])

  const renderCardButton = (opt: {
    mensaje: string
    onClick?: () => void
    seleccionado?: boolean
    icono?: string
  }) => {
    return (
      <Box p={2} borderRadius={2} overflow={'hidden'}>
        <CardActionArea
          onClick={opt.onClick}
          disabled={formOptions.soloLectura}
        >
          <Box
            minHeight={'140px'}
            height={'140px'}
            borderRadius={2}
            sx={{
              backgroundColor: theme.palette.background.default,
              border: `solid ${opt.seleccionado ? theme.palette.primary.main : theme.palette.divider} 1px`,
            }}
            p={2}
            display={'flex'}
            flexDirection={'column'}
            justifyContent={'center'}
            alignItems={'center'}
          >
            <Box
              sx={{
                fontSize: '48px',
                color: opt.seleccionado
                  ? theme.palette.primary.main
                  : theme.palette.text.disabled,
              }}
            >
              <Icono fontSize="inherit" color="inherit">
                {opt.icono}
              </Icono>
            </Box>
            <Typography
              align="center"
              color={opt.seleccionado ? 'primary' : 'text.disabled'}
            >
              {opt.mensaje}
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
        title={formOptions.title || 'Solicitar Asociación'}
        icon="post_add"
      >
        <form onSubmit={handleSubmit(clickGuardar)}>
          <DialogContent style={{ margin: 0, padding: 0 }}>
            <Box height={2}>
              <ProgresoLineal mostrar={loading} />
            </Box>
            <Box p={3}>
              <Grid container>
                <Grid item xs={6}>
                  {renderCardButton({
                    mensaje: 'A nueva hoja de ruta',
                    seleccionado: conHR !== null && !conHR,
                    onClick: () => setValue('conHR', false),
                    icono: 'post_add',
                  })}
                </Grid>
                <Grid item xs={6}>
                  {renderCardButton({
                    seleccionado: conHR !== null && conHR,
                    mensaje: 'A hoja de ruta existente',
                    onClick: () => setValue('conHR', true),
                    icono: 'assignment',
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
                        label="Hoja de ruta"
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

export const FormNuevaAsociacion = forwardRef(FormDialogComponent)
