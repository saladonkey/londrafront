import React, {
  Ref,
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Divider,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { delay } from '@/utils'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { useForm } from 'react-hook-form'
import { useAlerts, useSession } from '@/hooks'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { FormInputText, optionType } from '@/components/form'
import { RefItemType } from './types'
import { useAuth } from '@/context/AuthProvider'
import { IconoBoton } from '@/components/botones/IconoBoton'

export type FormModel = {
  cite: optionType[]
  textoCite: string | null
}

const INITIAL_VALUES: FormModel = {
  cite: [],
  textoCite: '',
}

export type FormOptions = {
  title?: string
  data?: FormModel
  onComplete?: (result: FormModel) => void
}

export type AgregarReferenciasEnLoteRef = { open: (opt?: FormOptions) => void }

export type Props = {
  urlConsulta: string
}

const FormDialogComponent = (
  { urlConsulta }: Props,
  ref: Ref<AgregarReferenciasEnLoteRef>
) => {
  const { sesionPeticionDatos } = useSession()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [formOptions, setFormOptions] = useState<FormOptions>({})

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  const [citesValidados, setCitesValidados] = useState<optionType[]>([])

  const loteCitesErrorRef = useRef<string>('')

  const { Alerta } = useAlerts()
  const { entidad } = useAuth()

  const { control, handleSubmit, reset, getValues, setValue } =
    useForm<FormModel>({
      defaultValues: { ...INITIAL_VALUES },
      mode: 'all',
    })

  const clickGuardar = async () => {
    if (loading) return
    if (formOptions.onComplete) {
      formOptions.onComplete({
        cite: citesValidados,
        textoCite: null,
      })
    }
    await cerrarModalModulo()
  }

  const clickProcesarCites = async (data: FormModel): Promise<void> => {
    await procesarCitesLote(data.textoCite || '')
  }

  const cerrarModalModulo = async () => {
    setOpen(false)
    await delay(500)
    reset({ ...INITIAL_VALUES })
  }

  const peticionBuscarOpciones = async (filtro?: string) => {
    const citesValido: optionType[] = []
    if (!filtro || filtro.length === 0 || filtro.trim().length === 0) {
      return
    }

    setLoading(true)

    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: Array<RefItemType>
      total: number
    }>({
      url: urlConsulta,
      params: { cites: filtro || undefined },
    })
    setLoading(false)
    if (!esCorrecto || !datos) return

    // Referencia en lote de CITES
    const citesEnFiltro = filtro.split(',').map((cite) => cite.trim())

    // filtramos los cites que existen en el filtro pero no en la respuesta
    const citesNoEncontrados = citesEnFiltro.filter(
      (cite) => !datos.filas.some((item) => item.cite === cite.trim())
    )
    if (citesNoEncontrados.length > 0) {
      loteCitesErrorRef.current += `${citesNoEncontrados.join('\n')}\n`
    }

    for (const item of datos.filas) {
      const existe = citesEnFiltro.includes(item.cite)
      if (existe) {
        const citeItem = {
          key: item.idDocumento,
          label: item.cite,
          value: item.idDocumento,
          subtitle: item.asunto,
        }
        citesValido.push(citeItem)
      } else {
        loteCitesErrorRef.current += `${item.cite}\n`
      }
    }
    return citesValido
  }

  const procesarCitesLote = async (loteCites: string) => {
    const SEPARADOR_CITES = '**'

    // Normalizar y filtrar CITES
    const todosCites = loteCites
      .replace(/[\n'" ,]+/g, SEPARADOR_CITES)
      .split(SEPARADOR_CITES)
      .map((cite) => cite.trim())
      .filter((cite) => {
        const regex = /^[a-zA-Z0-9\/-]+$/ // Solo permite letras, números, / y -
        const contieneNumero = /[0-9]/ // Al menos un número
        return (
          typeof cite === 'string' &&
          cite.length >= 3 &&
          regex.test(cite) &&
          contieneNumero.test(cite)
        )
      })
      .filter((cite) => cite.length > 3)

    if (todosCites.length === 0) {
      Alerta({
        mensaje:
          'No se encontraron CITES validos, por favor verifique la información',
        variant: 'error',
      })
      return
    }
    setLoading(true)

    const citesValidos: optionType[] = []
    // SI EXISTE EL CITE EN EL LOTE NO REALIZAMOS NINGUNA ACCIÓN
    const citesNuevos = todosCites.filter(
      (cite) =>
        !getValues('cite')?.some((item: optionType) => item.label === cite) &&
        !citesValidados.some((item: optionType) => item.label === cite)
    )
    if (citesNuevos.length === 0) {
      loteCitesErrorRef.current = ''
      setValue('textoCite', '')
      setLoading(false)
      return
    }

    const cites = new Set<string>(citesNuevos)
    const result = await peticionBuscarOpciones(Array.from(cites).join(','))

    if (result) {
      citesValidos.push(...result)
    }

    setLoading(false)
    setCitesValidados((prev) => [
      ...prev,
      ...citesValidos.map((cite) => ({
        key: cite.key,
        label: cite.label,
        value: cite.value,
        subtitle: cite.subtitle,
      })),
    ])

    if (loteCitesErrorRef.current) {
      Alerta({
        mensaje: `Los siguientes CITES no fueron encontrados: ${loteCitesErrorRef.current}`,
        variant: 'error',
      })
      setValue('textoCite', loteCitesErrorRef.current)
      loteCitesErrorRef.current = ''
      return
    }

    await delay(500)
    loteCitesErrorRef.current = ''
    setValue('textoCite', '')
  }

  const refHandler: () => AgregarReferenciasEnLoteRef = () => ({
    open: (options = {}) => {
      setFormOptions(options)
      setOpen(true)
      reset(options.data || { ...INITIAL_VALUES })
      setCitesValidados(options.data?.cite || [])
    },
  })
  useImperativeHandle(ref, refHandler, [reset])

  return (
    <CustomDialog
      isOpen={open}
      handleClose={cerrarModalModulo}
      title={formOptions.title || 'Agregar referencias en lote'}
      icon="checklist"
      maxWidth="md"
      disableBackdropClick
    >
      <form onSubmit={handleSubmit(clickGuardar)}>
        <DialogContent style={{ margin: 0, padding: 0 }}>
          <Box height={2}>
            <ProgresoLineal mostrar={loading} />
          </Box>
          <Box p={3}>
            <Grid container columnSpacing={1} alignItems={'center'}>
              <Grid item xs={12} sm={10} md={10}>
                <Typography variant="body2" fontWeight={500}>
                  Ingrese el CITE de cada documento, separados por comas o
                  saltos de línea.
                </Typography>
              </Grid>
              <Grid
                item
                xs={12}
                sm={2}
                md={2}
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                <Button
                  onClick={handleSubmit(clickProcesarCites)}
                  variant="outlined"
                  size="small"
                  disabled={loading}
                >
                  Verificar cites
                </Button>
              </Grid>

              <Grid item xs={12}>
                <FormInputText
                  id={`cite`}
                  control={control}
                  name={`textoCite`}
                  disabled={loading}
                  label=""
                  multiline={true}
                  rows={7}
                  variant="outlined"
                  placeholder={`Ejemplo:\n${entidad.sigla}-NI-001\n${entidad.sigla}-NI-002\n\n${entidad.sigla}-NI-003, ${entidad.sigla}-NI-004`}
                  rules={{
                    required: 'El campo es requerido',
                    validate: (value: any) => {
                      if (!value.trim()) {
                        return 'El campo no puede contener solo espacios en blanco'
                      }
                      return true
                    },
                    minLength: {
                      value: 3,
                      message: 'El campo debe tener mínimo 3 caracteres',
                    },
                  }}
                />
              </Grid>

              <Divider />
              <Box
                sx={{
                  maxHeight: xs || sm ? '40vh' : '45vh',
                  width: '100%',
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  px: 1,
                }}
              >
                <Typography
                  variant="body2"
                  color={'secondary'}
                  fontWeight={500}
                  my={2}
                >
                  Total: {citesValidados.length}
                </Typography>
                {(citesValidados || []).map((citeItem) => {
                  return (
                    <Box
                      key={citeItem.key}
                      sx={{
                        '& .item:hover': {
                          bgcolor: theme.palette.action.hover,
                        },
                      }}
                    >
                      <Box
                        className="item"
                        py={1}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: 2,
                        }}
                      >
                        <Box sx={{ flexGrow: 1 }}>
                          <Typography
                            variant="body2"
                            color={citeItem.subtitle ? 'primary' : 'inherit'}
                            fontWeight={500}
                          >
                            {citeItem.label}
                          </Typography>
                          {citeItem.subtitle && (
                            <Typography variant="body2" color="text.secondary">
                              {citeItem.subtitle}
                            </Typography>
                          )}
                        </Box>
                        <IconoBoton
                          id={'cancelar'}
                          texto={''}
                          icono={'delete'}
                          descripcion={'Eliminar referencia'}
                          variante="icono"
                          variant="outlined"
                          accion={() => {
                            setCitesValidados((prev) =>
                              prev.filter((item) => item.key !== citeItem.key)
                            )
                          }}
                        />
                      </Box>
                    </Box>
                  )
                })}
              </Box>
            </Grid>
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
            disabled={loading}
            onClick={clickGuardar}
            type={'button'}
          >
            Aceptar
          </Button>
        </DialogActions>
      </form>
    </CustomDialog>
  )
}

export const AgregarReferenciasEnLoteFormDialog =
  forwardRef(FormDialogComponent)
