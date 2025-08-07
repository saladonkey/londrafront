import React, { Ref, forwardRef, useImperativeHandle, useState } from 'react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  DialogActions,
  DialogContent,
  Divider,
  FormHelperText,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { delay } from '@/utils'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { Controller, useFieldArray, useForm } from 'react-hook-form'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import {
  DerivacionItem,
  DerivacionesRealizadasHojaRutaType,
  DerivarAType,
  DestinatarioItem,
} from '@/types/hojaRutaTypes'
import { Constantes } from '@/config/Constantes'
import { useAlerts, useSession } from '@/hooks'
import { Icono } from '@/components/Icono'
import { useAuth } from '@/context/AuthProvider'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'
import { optionType } from '@/components/form'
import { imprimir } from '@/utils/imprimir'
import { FiltroReferencias } from './FIltroReferencias'
import { FormInputDropdownPrioridadDer } from '@/components/form/FormInputDropdownPrioridadDer'
import { FormInputDateDerivar } from '@/components/form/FormInputDateDerivar'
import { ProveidoCRUDType } from '@/app/admin/(configuracion)/proveidos/types/proveidoCRUDTypes'
import { FormInputTextProveido } from '@/components/form/FormInputTextProveido'
import dayjs, { Dayjs } from 'dayjs'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

type PrioridadOption = {
  key: string
  label: string
  value: string
  descripcion: string
}

type RespuestaAPIPrioridadDerivacion = {
  filas: PrioridadOption[]
  total: string
}

export type DestinatarioOpcion = DestinatarioItem
export type ProveidoOpcion = ProveidoCRUDType

export type FormModel = DerivarAType

export type FormOptions = {
  idHojaRuta?: string
  citeHojaRuta?: string
  titulo?: string
  subtitulo?: string
  datosIniciales?: FormModel
  labelBotonEnviar?: string
  iconoBotonEnviar?: string
  iconoTitulo?: string
  onAceptarClick?: (data: FormModel) => Promise<boolean>
  listaProveidos?: ProveidoOpcion[]
  listaDestinatarios?: DestinatarioOpcion[]
  listaPrioridades?: PrioridadOption[]
  derivacionesEnviadas?: DerivacionesRealizadasHojaRutaType[]
  mostrarReferencias?: boolean
}

export type DerivarRef = { open: (opt: FormOptions) => void }

type Props = {
  // nada
}

const FormDialogComponent = ({}: Props, ref: Ref<DerivarRef>) => {
  const { Alerta } = useAlerts()
  const [open, setOpen] = useState(false)
  const { sesionPeticionDatos } = useSession()
  const { participanteSeleccionado, cargoSeleccionado } = useAuth()
  const [procesandoAccion, setProcesandoAccion] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [formOptions, setFormOptions] = useState<FormOptions>({})
  const [todosDestinatarios, setTodosDestinatarios] = useState<
    DestinatarioOpcion[]
  >([])
  const [derivacionesEnviadas, setDerivacionesEnviadas] = useState<
    DerivacionesRealizadasHojaRutaType[]
  >([])
  const [prioridadDerivacion, setPrioridadDerivacion] = useState<
    PrioridadOption[]
  >([])

  const INITIAL_VALUES: FormModel = {
    referencias: [],
    derivaciones: [],
    idTipoParticipante: participanteSeleccionado?.id || '',
  }
  const { handleSubmit, control, watch, reset, setValue, clearErrors } =
    useForm<FormModel>({
      defaultValues: {
        ...INITIAL_VALUES,
      },
    })

  const { remove: removeRef, fields: fieldsRef } = useFieldArray({
    control,
    name: 'referencias',
  })

  const {
    append: appendDerivacion,
    update: updateDerivacion,
    remove: removeDerivacion,
    fields: fieldsDerivacion,
  } = useFieldArray({
    control,
    name: 'derivaciones',
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const idHojaRutaSeleccionado = formOptions.idHojaRuta
  const mostrarReferencia = () => {
    setAgregarReferencia(true)
  }

  const cancelarReferencia = () => {
    let contador = fieldsRef.length
    while (contador > 0) {
      removeRef(0)
      contador--
    }
    setAgregarReferencia(false)
  }
  const validarDerivaciones = (data: FormModel): boolean => {
    const nullOriginal = data.derivaciones.some(
      (derivacion) =>
        derivacion.destinatario === null &&
        derivacion.tipoDerivacion === 'ORIGINAL'
    )

    const nullCopia = data.derivaciones.some(
      (derivacion) =>
        derivacion.destinatario === null &&
        derivacion.tipoDerivacion === 'COPIA'
    )

    const mensajeAlerta =
      nullOriginal && nullCopia
        ? 'Se debe seleccionar destinatarios tanto para la derivación original como para la copia.'
        : nullOriginal
          ? 'Se debe seleccionar un destinatario para la derivación original.'
          : nullCopia
            ? 'Se debe seleccionar un destinatario para la copia de derivación.'
            : undefined

    if (mensajeAlerta) {
      Alerta({
        mensaje: mensajeAlerta,
        variant: 'warning',
      })
      return false
    }

    return true
  }

  const clickAceptar = async (data: FormModel) => {
    const esValido = validarDerivaciones(data)

    if (!esValido) {
      return
    }

    if (formOptions.onAceptarClick) {
      setProcesandoAccion(true)
      const success = await formOptions.onAceptarClick(data)
      setProcesandoAccion(false)
      if (!success) {
        return
      }
    }
    await cerrarModal()
  }

  const cerrarModal = async () => {
    cancelarReferencia()
    setOpen(false)
    await delay(500)
    reset({ ...INITIAL_VALUES })
  }

  const [filtroIdReferencia] = useState<optionType | undefined>({
    key: '',
    label: '',
    value: '',
  })
  const [agregarReferencia, setAgregarReferencia] = useState(false)

  const cargarDestinatarios = async (filtro?: string) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<
      DestinatarioOpcion[]
    >({
      url: `${Constantes.baseUrl}/hojas-ruta/lista-destinatarios`,
      params: {
        realizarAccionComo: cargoSeleccionado,
        filtro,
      },
    })
    if (!esCorrecto || !datos) return
    setTodosDestinatarios(datos)
  }

  // TODO verificar si se esta enviando una lista paginada (no debería)
  const cargarPrioridadDerivacion = async () => {
    const { esCorrecto, datos } =
      await sesionPeticionDatos<RespuestaAPIPrioridadDerivacion>({
        url: `${Constantes.baseUrl}/parametros/prioridad-derivacion`,
      })
    if (!esCorrecto || !datos) return
    setPrioridadDerivacion(datos.filas)
  }

  const cargarProveidos = async () => {
    setCargando(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<ProveidoOpcion[]>({
      tipo: 'get',
      url: `${Constantes.baseUrl}/parametricas/proveido/todos`,
    })
    setCargando(false)
    if (!esCorrecto || !datos) {
      return
    }
    setProveidoData(datos)
  }

  const refHandler: () => DerivarRef = () => ({
    open: (options) => {
      setFormOptions(options)
      setOpen(true)
      reset(options.datosIniciales || { ...INITIAL_VALUES })

      if (options.listaProveidos) {
        setProveidoData(options.listaProveidos)
      } else {
        cargarProveidos()
      }

      if (options.listaDestinatarios) {
        setTodosDestinatarios(options.listaDestinatarios)
      } else {
        cargarDestinatarios()
      }

      if (options.listaPrioridades) {
        setPrioridadDerivacion(options.listaPrioridades)
      } else {
        cargarPrioridadDerivacion()
      }

      if (options.derivacionesEnviadas) {
        setDerivacionesEnviadas(options.derivacionesEnviadas)
      }
    },
  })
  const [proveidoData, setProveidoData] = useState<ProveidoOpcion[]>([])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, refHandler, [reset])

  const renderDerivacionItem = (
    der: DerivacionItem,
    derIndex: number,
    editable: boolean
  ) => {
    return (
      <Grid
        container
        sx={{
          borderRadius: 2,
          border: `solid ${theme.palette.divider} 1px`,
          backgroundColor: theme.palette.background.default,
        }}
      >
        <Grid
          container
          item
          xs={12}
          sm={4}
          md={2}
          pl={2}
          pr={2}
          pt={2}
          alignItems="center"
          justifyContent="center"
        >
          <Typography variant="body1">Tipo:</Typography>
          <Chip
            sx={{ padding: '15px', margin: '10px' }}
            color={der.tipoDerivacion === 'ORIGINAL' ? 'primary' : 'default'}
            label={der.tipoDerivacion}
            size="small"
          />
        </Grid>

        <Grid
          item
          xs={12}
          sm={8}
          md={4}
          pl={2}
          mt={4}
          pr={2}
          alignItems="center"
          justifyContent="center"
        >
          <Controller
            name={`derivaciones.${derIndex}.destinatario`}
            control={control}
            render={({ field, fieldState: { error } }) => (
              <>
                <FormInputDestinatario
                  id={`derivaciones.${derIndex}.destinatario`}
                  userList={todosDestinatarios}
                  value={der.destinatario ? [{ ...der.destinatario }] : []}
                  disabled={procesandoAccion || cargando}
                  readOnly={!editable}
                  placeholder="Seleccione un destinatario"
                  unicoInput={true}
                  disablePortal={false}
                  error={!!error}
                  onChange={(value) => {
                    field.onChange(value)
                    if (value.length > 0) {
                      clearErrors(`derivaciones.${derIndex}.destinatario`)
                    }
                    const valorDerivacionIndex = watch(
                      `derivaciones.${derIndex}`
                    )
                    updateDerivacion(derIndex, {
                      ...valorDerivacionIndex,
                      destinatario: value.length > 0 ? { ...value[0] } : null,
                    })
                  }}
                />
                {!!error && (
                  <FormHelperText error>{error?.message}</FormHelperText>
                )}
              </>
            )}
            rules={{
              required: 'Este campo es requerido',
            }}
          />
        </Grid>

        <Grid item xs={12} sm={12} md={3} pl={2} mt={3} pr={2}>
          <Box>
            <FormInputDropdownPrioridadDer
              id={`derivaciones.${derIndex}.prioridad`}
              control={control}
              name={`derivaciones.${derIndex}.prioridad`}
              label="Prioridad"
              disabled={!editable}
              options={prioridadDerivacion}
              rules={{
                required: 'Este campo es requerido',
              }}
              onChange={(event) => {
                const dias = prioridadDerivacion.find(
                  (item) => item.value === event.target.value
                )?.label

                let newDate: Dayjs | null = null

                if (dias) {
                  const numeroDias = parseInt(dias)
                  if (dias !== '0') {
                    newDate = dayjs().add(numeroDias, 'day')
                  } else {
                    newDate = null
                  }
                }

                setValue(
                  `derivaciones.${derIndex}.plazoAtencion`,
                  newDate?.format('YYYY/MM/DD')
                )
              }}
            />
          </Box>
        </Grid>

        <Grid item xs={12} sm={12} md={3} pl={2} mt={2} pr={2}>
          <FormInputDateDerivar
            id={`derivaciones.${derIndex}.plazoatencion`}
            control={control}
            disabled={!editable}
            minDate={dayjs()}
            name={`derivaciones.${derIndex}.plazoAtencion`}
            label="Plazo de atención"
            plazoAtencion={watch(`derivaciones.${derIndex}.plazoAtencion`)}
            variant="standard"
          />
        </Grid>

        <Grid item xs={12} pl={2} pr={2} pb={2}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ flex: 1, mr: 2 }}>
              <FormInputTextProveido
                id={`derivaciones.${derIndex}.proveido`}
                multiline
                rows={2}
                disabled={!editable}
                control={control}
                name={`derivaciones.${derIndex}.proveido`}
                options={proveidoData}
                label="Proveído"
                placeholder="Ej: Favor previa revisión realizar informe"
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
                    value: 120,
                    message: 'Máximo 120 caracteres',
                  },
                }}
              />
            </Box>
            <TooltipCustom title={'Eliminar derivación'}>
              <Button
                id={`derivaciones.${derIndex}.eliminar`}
                sx={{
                  borderRadius: '50%',
                  p: 1.5,
                  m: 0,
                  minWidth: '5px',
                  '&:hover': {
                    bgcolor: alpha(theme.palette.error.main, 0.2),
                  },
                }}
                disabled={!editable}
                onClick={() => {
                  removeDerivacion(derIndex)
                }}
              >
                <Icono color="error">delete</Icono>
              </Button>
            </TooltipCustom>
          </Box>
        </Grid>
      </Grid>
    )
  }

  const renderCardDerivacionHojaRuta = (
    derivacionesHojaRuta: DerivacionesRealizadasHojaRutaType,
    derIndex: number
  ) => {
    return (
      <Card
        key={derIndex}
        sx={{
          width: '100%',
          height: '100%',
          border: '1px solid',
          borderColor: alpha(theme.palette.divider, 0.1),
        }}
      >
        <CardContent>
          <Typography variant="body2">{derivacionesHojaRuta.cite}</Typography>
          <Divider sx={{ mb: 1 }} />
          <Typography sx={{ fontSize: 14 }} color="text.secondary" gutterBottom>
            Derivado a:
          </Typography>
          <Typography
            variant="body1"
            component="div"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Icono>person</Icono>
            {derivacionesHojaRuta.derivadoA.nombrePersona}
          </Typography>
          <Typography sx={{ mb: 1.5 }} color="text.secondary">
            {derivacionesHojaRuta.derivadoA.nombreParticipante}
          </Typography>
          <Typography variant="body2">
            Proveído: {derivacionesHojaRuta.derivadoA.proveido}.
            <br />
            {`Fecha derivación: ${derivacionesHojaRuta.derivadoA.fechaDerivacion} `}
          </Typography>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <CustomDialog
        isOpen={open}
        handleClose={cerrarModal}
        title={formOptions.titulo || formOptions.labelBotonEnviar || 'Derivar'}
        subtitle={
          formOptions.subtitulo ||
          `Hoja de ruta${formOptions.citeHojaRuta ? ` ${formOptions.citeHojaRuta}` : ''}`
        }
        icon={formOptions.iconoTitulo || formOptions.iconoBotonEnviar || 'send'}
        disableBackdropClick
        maxWidth="lg"
      >
        <Box sx={{ width: '100%', height: '100%', overflow: 'auto' }}>
          <form onSubmit={handleSubmit(clickAceptar)}>
            <DialogContent sx={{ margin: 0, padding: 0 }}>
              <Box height={2}>
                <ProgresoLineal mostrar={procesandoAccion || cargando} />
              </Box>
              <Box p={2}>
                <Box>
                  <AlertCustomV2
                    variant="info"
                    mensaje={
                      'Todos los campos marcados con * son de llenado obligatorio.'
                    }
                  />
                </Box>

                {derivacionesEnviadas && derivacionesEnviadas?.length > 0 && (
                  <Box px={2} pt={1}>
                    <Accordion
                      sx={{
                        width: '100%',
                      }}
                    >
                      <AccordionSummary
                        expandIcon={<Icono>expand_more</Icono>}
                        aria-controls="panel1-content"
                        id="panel1-header"
                      >
                        <Typography fontWeight={'500'}>
                          Derivaciones realizadas:
                        </Typography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Grid container spacing={1}>
                          {derivacionesEnviadas.map((der, derIndex) => {
                            return (
                              <>
                                <Grid item xs={12} sm={6} md={3}>
                                  {renderCardDerivacionHojaRuta(der, derIndex)}
                                </Grid>
                              </>
                            )
                          })}
                        </Grid>
                      </AccordionDetails>
                    </Accordion>

                    <Divider sx={{ my: 2, width: '100%' }} />
                  </Box>
                )}

                <Box py={1} sx={{ display: xs ? 'inline' : 'flex' }}>
                  <Box>
                    <Typography fontWeight={'500'}>Derivaciones:</Typography>
                  </Box>
                  <Box ml={'auto'}>
                    <Button
                      id="btn-agregar-original"
                      sx={{ m: '5px' }}
                      variant="outlined"
                      startIcon={<Icono color="inherit">folder_open</Icono>}
                      disabled={fieldsDerivacion.some(
                        (der) => der.tipoDerivacion === 'ORIGINAL'
                      )}
                      onClick={() => {
                        appendDerivacion({
                          destinatario: null,
                          prioridad: 'NORMAL',
                          proveido: '',
                          tipoDerivacion: 'ORIGINAL',
                          otroProveido: '',
                          plazoAtencion: null,
                        })
                      }}
                    >
                      Derivar ORIGINAL
                    </Button>
                    <Button
                      id="agregar-copia"
                      sx={{ m: '5px', mr: 0 }}
                      variant="outlined"
                      startIcon={<Icono color="inherit">folder_copy</Icono>}
                      onClick={() => {
                        appendDerivacion({
                          destinatario: null,
                          prioridad: 'NORMAL',
                          proveido: '',
                          tipoDerivacion: 'COPIA',
                          otroProveido: '',
                          plazoAtencion: null,
                        })
                      }}
                    >
                      Derivar COPIA
                    </Button>
                  </Box>
                </Box>

                <Box>
                  <Table sx={{ mt: 2 }}>
                    <TableBody>
                      {fieldsDerivacion.map((der, derIndex) => {
                        return (
                          <TableRow
                            key={derIndex}
                            sx={{ verticalAlign: 'top' }}
                          >
                            <TableCell sx={{ borderBottom: 'none' }}>
                              {renderDerivacionItem(der, derIndex, true)}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </Box>

                {formOptions.mostrarReferencias && (
                  <>
                    <Box py={2} display="flex" flexDirection="column">
                      {' '}
                      {!agregarReferencia ? (
                        <>
                          <Box ml={'auto'}>
                            <Button
                              id={`btn-agregar-referencia`}
                              variant="outlined"
                              startIcon={<Icono color="inherit">add</Icono>}
                              onClick={() => {
                                mostrarReferencia()
                              }}
                            >
                              Agregar Referencias
                            </Button>
                          </Box>
                          <Divider sx={{ my: 2, width: '100%' }} />
                        </>
                      ) : (
                        <>
                          <Box ml={'auto'}>
                            <Button
                              id={`btn-cancelar-referencia`}
                              variant="outlined"
                              startIcon={<Icono color="inherit">close</Icono>}
                              onClick={() => {
                                cancelarReferencia()
                              }}
                            >
                              Cancelar referencias
                            </Button>
                          </Box>
                        </>
                      )}
                    </Box>

                    {agregarReferencia && (
                      <>
                        <Box position={'relative'}>
                          <Table>
                            <TableBody>
                              <TableRow sx={{ verticalAlign: 'top' }}>
                                <TableCell>
                                  <Box
                                    display="inline-block"
                                    sx={{ width: '100%' }}
                                  >
                                    <FiltroReferencias
                                      cargando={false}
                                      filtroIdReferencia={filtroIdReferencia}
                                      idHojaRutaSeleccionado={
                                        idHojaRutaSeleccionado
                                      }
                                      accionCorrecta={(filtros, value) => {
                                        setValue('referencias', value)
                                      }}
                                      accionCerrar={() => {
                                        imprimir(`👀 cerrar`)
                                      }}
                                    />
                                  </Box>
                                </TableCell>
                              </TableRow>
                            </TableBody>
                          </Table>
                        </Box>
                      </>
                    )}
                  </>
                )}
              </Box>
            </DialogContent>
            <DialogActions
              sx={{
                my: 1,
                mx: 1,
                justifyContent: {
                  lg: 'flex-end',
                  md: 'flex-end',
                  xs: 'center',
                  sm: 'center',
                },
              }}
            >
              <Button
                id="btn-cancelar"
                variant={'outlined'}
                disabled={procesandoAccion || cargando}
                onClick={cerrarModal}
                startIcon={<Icono color="inherit">close</Icono>}
              >
                Cancelar
              </Button>
              <Button
                id="btn-submit"
                variant={'contained'}
                disabled={procesandoAccion || cargando}
                type={'submit'}
                startIcon={
                  <Icono color="inherit">
                    {formOptions.iconoBotonEnviar || 'send'}
                  </Icono>
                }
              >
                {formOptions.labelBotonEnviar || 'Derivar'}
              </Button>
            </DialogActions>
          </form>
        </Box>
      </CustomDialog>
    </>
  )
}

export const FormDialogDerivar = forwardRef(FormDialogComponent)
