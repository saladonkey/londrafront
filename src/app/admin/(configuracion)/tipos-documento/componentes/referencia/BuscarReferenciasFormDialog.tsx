import React, {
  Fragment,
  Ref,
  forwardRef,
  useImperativeHandle,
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
import { useSession } from '@/hooks'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { optionType } from '@/components/form'
import { useDebouncedCallback } from 'use-debounce'
import { FormInputAutocompleteChecklist } from '@/components/form/FormInputAutocompleteChecklist'
import { RefItemType } from './types'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { IconoBoton } from '@/components/botones/IconoBoton'

export type FormModel = {
  cite: optionType[]
}

const INITIAL_VALUES: FormModel = {
  cite: [],
}

export type FormOptions = {
  title?: string
  data?: FormModel
  onComplete?: (result: FormModel) => void
}

export type BuscarReferenciasRef = { open: (opt?: FormOptions) => void }

export type Props = {
  urlConsulta: string
  multiple?: boolean
}

export interface tipoOptionsType {
  id: string
  codigo: string
  nombre: string
}

const FormDialogComponent = (
  { urlConsulta, multiple = true }: Props,
  ref: Ref<BuscarReferenciasRef>
) => {
  const { sesionPeticionDatos } = useSession()
  const [open, setOpen] = useState(false)
  const [loadingSelect, setLoadingSelect] = useState<boolean>(false)
  const [formOptions, setFormOptions] = useState<FormOptions>({})

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))

  const [citesEncontrados, setCitesEncontrados] = useState<Array<optionType>>(
    []
  )

  const { handleSubmit, control, reset, getValues, setValue } =
    useForm<FormModel>({
      defaultValues: { ...INITIAL_VALUES },
    })

  const clickGuardar = async (data: FormModel) => {
    if (loadingSelect) return
    if (formOptions.onComplete) {
      formOptions.onComplete(data)
    }
    await cerrarModalModulo()
  }

  const cerrarModalModulo = async () => {
    setOpen(false)
    await delay(500)
    reset({ ...INITIAL_VALUES })
  }

  const peticionBuscarOpciones = async (filtro?: string) => {
    setLoadingSelect(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: Array<RefItemType>
      total: number
    }>({
      url: urlConsulta,
      params: { filtro: filtro || undefined },
    })
    setLoadingSelect(false)
    if (!esCorrecto || !datos) return
    setCitesEncontrados(
      datos.filas.map((fila) => {
        return {
          key: fila.idDocumento,
          label: fila.cite,
          value: fila.idDocumento,
          subtitle: fila.asunto,
        }
      })
    )
  }

  const eliminarReferencia = (citeItem: optionType) => {
    setCitesValidados((prev) =>
      prev.filter((item) => item.key !== citeItem.key)
    )
    setCitesEncontrados((prev) =>
      prev.filter((item) => item.key !== citeItem.key)
    )
    setValue(
      'cite',
      getValues('cite').filter((item: optionType) => item.key !== citeItem.key)
    )
  }

  const [citesValidados, setCitesValidados] = useState<optionType[]>([])

  const refHandler: () => BuscarReferenciasRef = () => ({
    open: (options = {}) => {
      setFormOptions(options)
      setOpen(true)
      reset(options.data || { ...INITIAL_VALUES })
      setCitesValidados(options.data?.cite || [])
      setCitesEncontrados(options.data?.cite || [])
    },
  })
  useImperativeHandle(ref, refHandler, [reset])

  const debouncedInputCITE = useDebouncedCallback((filtro: string) => {
    peticionBuscarOpciones(filtro)
  }, 800)

  return (
    <>
      <CustomDialog
        isOpen={open}
        handleClose={cerrarModalModulo}
        title={formOptions.title || 'Agregar referencias'}
        icon="add"
        maxWidth="md"
        disableBackdropClick
      >
        <form onSubmit={handleSubmit(clickGuardar)}>
          <DialogContent style={{ margin: 0, padding: 0 }}>
            <Box height={2}>
              <ProgresoLineal mostrar={loadingSelect} />
            </Box>
            <Box p={3}>
              <Box mb={2}>
                <Typography variant="body2" fontWeight={500}>
                  Ingresa el CITE de un documento:
                </Typography>
                <Grid container columnSpacing={2} alignItems={'center'}>
                  <Grid item xs={12}>
                    <FormInputAutocompleteChecklist
                      id={'cite'}
                      control={control}
                      name={'cite'}
                      bgcolor={'background.paper'}
                      variant="outlined"
                      label={''}
                      options={citesEncontrados}
                      accionCerrar={() => {
                        const nuevosCitesValidados = (
                          getValues('cite') || []
                        ).sort((a, b) => a.label.localeCompare(b.label))
                        setCitesValidados(nuevosCitesValidados)
                        setCitesEncontrados(nuevosCitesValidados)
                      }}
                      filtro={(value = '') => {
                        debouncedInputCITE(value)
                      }}
                      loading={loadingSelect}
                      mostrarCheckList={true}
                      limitTags={0}
                      cerrarAutomaticamente={false}
                      posicionSelecciodados={'end'}
                      mostrarChipInicial={false}
                      mostrarChip={false}
                      colorChip={'default'}
                      variantChip={'filled'}
                    />
                  </Grid>
                </Grid>
              </Box>
              <Divider />
              <Box
                sx={{
                  maxHeight: xs || sm ? '55vh' : '60vh',
                  overflowY: 'auto',
                  overflowX: 'hidden',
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
                          accion={() => eliminarReferencia(citeItem)}
                        />
                      </Box>
                    </Box>
                  )
                })}
              </Box>

              {citesValidados.length > 1 && !multiple && (
                <Box py={2}>
                  <AlertCustomV2
                    variant="warning"
                    mensaje={'Debe seleccionar un solo documento'}
                  />
                </Box>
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
              disabled={loadingSelect}
              onClick={cerrarModalModulo}
            >
              Cancelar
            </Button>
            <Button
              variant={'contained'}
              disabled={
                loadingSelect || (citesValidados?.length > 1 && !multiple)
              }
              type={'submit'}
            >
              Aceptar
            </Button>
          </DialogActions>
        </form>
      </CustomDialog>
    </>
  )
}

export const BuscarReferenciasFormDialog = forwardRef(FormDialogComponent)
