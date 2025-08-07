import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Divider,
  Grid,
  IconButton,
  MobileStepper,
  Slide,
  Step,
  StepConnector,
  stepConnectorClasses,
  StepLabel,
  Stepper as StepperMui,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import React, { Dispatch, SetStateAction, useEffect, useState } from 'react'
import { StepperItemType } from './stepperTypes'
import { AlertDialog } from '../modales/AlertDialog'
import { Icono } from '../Icono'
import { IconoTooltip } from '../botones/IconoTooltip'
import ProgresoLineal from '../progreso/ProgresoLineal'
import { FormProvider } from 'react-hook-form'
import { useAlerts } from '@/hooks'
import { imprimir } from '@/utils/imprimir'
import { styled } from '@mui/material/styles'
import { TooltipOverflow } from '../tooltip/TooltipOverflow'

interface StepperListType {
  steps: StepperItemType[]
  setPasoActivo: Dispatch<SetStateAction<number>>
  pasoActivo: number
  onFinish: () => void
  loadingData: boolean
  methodsUseForm: any // métodos de useForm
  formRestrictivo?: boolean
  mostrarBotonesForm?: boolean
  onClickBtnNextAction?: () => void
  onClickBtnPrevAction?: () => void
  onClickBtnGuardar?: () => void
  nextStepEnIcono?: boolean
  efectoEntradaSalida?: boolean
  guardarEnTodosLosPasos?: boolean
  mostrarProgreso?: boolean
  habilitarBtnEnter?: boolean
  mostrarBtnGuardar?: boolean
  validarBtnPrevAction?: boolean
  mostrarErrores?: boolean
  mostrarDividers?: boolean
}

const StepperStyled = ({
  steps,
  pasoActivo,
  setPasoActivo,
  onFinish,
  formRestrictivo = false,
  loadingData,
  methodsUseForm,
  mostrarBotonesForm = true,
  onClickBtnNextAction,
  onClickBtnPrevAction,
  nextStepEnIcono = true,
  onClickBtnGuardar = () => {},
  efectoEntradaSalida = true,
  guardarEnTodosLosPasos = false,
  mostrarProgreso = true,
  habilitarBtnEnter = false,
  mostrarBtnGuardar = true,
  validarBtnPrevAction = true,
  mostrarErrores = true,
  mostrarDividers = true,
}: StepperListType) => {
  const [saltar, setSaltar] = useState(new Set<number>())
  const [falloVerificar, setFalloVerificar] = useState(new Set<number>())
  const [openAlert, setOpenAlert] = useState(false)

  // permite saber si estamos avanzando o retrocediendo en el stepper
  const [accion, setAccion] = useState<'avanzar' | 'retroceder' | ''>('')

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.down('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { Alerta } = useAlerts()

  const esOpcional = (step: number) => {
    return Object.values(steps)[step]?.skip
  }

  const saltarStep = (step: number) => {
    return saltar.has(step)
  }

  const stepConErrores = (step: number) => {
    return falloVerificar.has(step)
  }

  const siguienteStep = async () => {
    setAccion('avanzar')

    const accionCorrecta = await verificarFormularioStep(
      Object.values(steps)[pasoActivo].arrayCamposStep
    )
    const siguienteStep = verificarNextStep(accionCorrecta)
    if (!siguienteStep) return null
    onClickBtnNextAction && onClickBtnNextAction()
  }

  const handleKeyDown = (e: any) => {
    if (e.key === 'Enter' && !habilitarBtnEnter) {
      e.preventDefault()
    }
  }

  const verificarNextStep = (accionCorrecta: boolean) => {
    if (!accionCorrecta) {
      let tmpFallos = falloVerificar
      tmpFallos.add(pasoActivo)
      setFalloVerificar(new Set(tmpFallos.values()))
    } else {
      let tmpFallos = falloVerificar
      tmpFallos.delete(pasoActivo)
      setFalloVerificar(new Set(tmpFallos.values()))
    }

    if (formRestrictivo && !accionCorrecta) {
      Alerta({
        mensaje: `${
          Object.values(steps)[pasoActivo].mensajeError
            ? Object.values(steps)[pasoActivo].mensajeError
            : 'Por favor, Verificar el formulario, existen errores!'
        }`,
        variant: 'warning',
      })
      return null
    }

    let newSkipped = saltar
    if (saltarStep(pasoActivo)) {
      newSkipped = new Set(newSkipped.values())
      newSkipped.delete(pasoActivo)
    }

    setPasoActivo((prevActiveStep) => prevActiveStep + 1)
    setSaltar(newSkipped)
  }

  const verificarFormularioStep = async (
    formularioStep: string[]
  ): Promise<boolean> => {
    return await methodsUseForm.trigger(formularioStep)
  }

  // Verificamos el paso actual
  const verificarPasoActual = async (next: number) => {
    const accionCorrecta = await verificarFormularioStep(
      Object.values(steps)[pasoActivo].arrayCamposStep
    )

    if (!accionCorrecta) {
      let tmpFallos = falloVerificar
      tmpFallos.add(pasoActivo)
      setFalloVerificar(new Set(tmpFallos.values()))
    } else {
      let tmpFallos = falloVerificar
      tmpFallos.delete(pasoActivo)
      setFalloVerificar(new Set(tmpFallos.values()))
    }

    if (formRestrictivo && !accionCorrecta) {
      Alerta({
        mensaje: 'Por favor, Verificar el formulario, existen errores!',
        variant: 'warning',
      })
      return null
    }

    let newSkipped = saltar
    if (saltarStep(pasoActivo)) {
      newSkipped = new Set(newSkipped.values())
      newSkipped.delete(pasoActivo)
    }
    setPasoActivo(next)
    setSaltar(newSkipped)
  }

  const handleBack = async () => {
    setAccion('retroceder')
    if (!validarBtnPrevAction) {
      setPasoActivo((prevActiveStep) => {
        setFalloVerificar((prevFallo) => {
          const newFallo = new Set(prevFallo)
          newFallo.delete(prevActiveStep - 1)
          return newFallo
        })
        return prevActiveStep - 1
      })
      return
    }

    const accionCorrecta = await verificarFormularioStep(
      Object.values(steps)[pasoActivo].arrayCamposStep
    )

    setFalloVerificar((prevFallo) => {
      const newFallo = new Set(prevFallo)
      accionCorrecta ? newFallo.delete(pasoActivo) : newFallo.add(pasoActivo)
      return newFallo
    })

    setPasoActivo((prevActiveStep) => {
      setFalloVerificar((prevFallo) => {
        const newFallo = new Set(prevFallo)
        newFallo.delete(prevActiveStep - 1)
        return newFallo
      })
      return prevActiveStep - 1
    })

    onClickBtnPrevAction && onClickBtnPrevAction()
  }

  const handleSkip = () => {
    if (Object.values(steps).length - 1 === pasoActivo) {
      return handleAlert()
    }
    if (!esOpcional(pasoActivo)) {
      throw new Error('No puedes saltarte un paso que no sea opcional.')
    }

    setPasoActivo((prevActiveStep) => prevActiveStep + 1)
    setSaltar((prevSkipped) => {
      const newSkipped = new Set(prevSkipped.values())
      newSkipped.add(pasoActivo)
      return newSkipped
    })
  }

  const handleAlert = () => {
    setOpenAlert(!openAlert)
  }

  const verificarTodo = () => {
    Object.values(steps).forEach(async (step, idx) => {
      const accionCorrecta = await verificarFormularioStep(step.arrayCamposStep)
      if (!accionCorrecta) {
        setFalloVerificar((prev) => new Set([...prev.values()].concat(idx)))
      } else {
        setFalloVerificar(
          (prev) => new Set([...prev.values()].filter((value) => value !== idx))
        )
      }
    })
    if (!falloVerificar.size) {
      onFinish()
    } else {
      Alerta({
        mensaje: 'Tienes errores en tu formulario por favor revisar.',
        variant: 'error',
      })
    }
  }

  const handleSubmitForm = () => {
    if (pasoActivo === steps.length - 1) {
      verificarTodo()
    } else {
      siguienteStep()
    }
  }

  useEffect(() => {
    if (methodsUseForm.formState.isValid) {
      imprimir(`Formulario steps es valido: `, methodsUseForm.formState.isValid)
    }
    if (methodsUseForm.formState.errors) {
      imprimir(`Errores formulario steps: `, methodsUseForm.formState.errors)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [methodsUseForm.formState.isValid])

  const QontoConnector = styled(StepConnector)(({ theme }) => ({
    [`&.${stepConnectorClasses.alternativeLabel}`]: {
      top: 10,
      left: 'calc(-50% + 16px)',
      right: 'calc(50% + 16px)',
    },
    [`&.${stepConnectorClasses.active}`]: {
      [`& .${stepConnectorClasses.line}`]: {
        borderColor: theme.palette.primary.main,
      },
    },
    [`&.${stepConnectorClasses.completed}`]: {
      [`& .${stepConnectorClasses.line}`]: {
        borderColor: theme.palette.primary.main,
      },
    },
    [`& .${stepConnectorClasses.line}`]: {
      borderColor:
        theme.palette.mode === 'dark' ? theme.palette.grey[800] : '#eaeaf0',
      borderTopWidth: 3,
      borderRadius: 1,
    },
  }))

  return (
    <Box
      minWidth={240}
      display="flex"
      justifyContent="flex-end"
      flexDirection="column"
      alignContent={'inherit'}
    >
      <AlertDialog
        isOpen={openAlert}
        titulo={<TooltipOverflow textVariant="h6" text={'Información'} />}
        texto={`Es el último paso se guardara la información`}
      >
        <Button onClick={handleAlert} disabled={loadingData}>
          Cancelar
        </Button>
        <Button
          onClick={() => {
            handleAlert()
            onFinish()
          }}
          disabled={loadingData}
        >
          Aceptar
        </Button>
      </AlertDialog>
      <FormProvider {...methodsUseForm}>
        <form
          onKeyDown={handleKeyDown}
          onSubmit={methodsUseForm.handleSubmit(handleSubmitForm)}
        >
          {mostrarDividers && <Divider />}
          <DialogContent id="formularioStep">
            <StepperMui
              nonLinear={!!nextStepEnIcono}
              activeStep={pasoActivo}
              sx={{ paddingY: 2 }}
              connector={<QontoConnector />}
            >
              {steps.map((step, idx) => {
                const stepProps: { completed?: boolean } = {}
                const labelProps: {
                  optional?: React.ReactNode
                  error?: boolean
                } = {}
                if (saltarStep(idx)) {
                  stepProps.completed = false
                }
                if (stepConErrores(idx) && idx !== pasoActivo) {
                  labelProps.error = true
                }
                return !xs ? (
                  <Step
                    key={`${step.label}/${idx}`}
                    {...stepProps}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <StepLabel
                      {...labelProps}
                      sx={{
                        cursor: nextStepEnIcono ? 'pointer' : 'default',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        background: `${
                          idx <= pasoActivo
                            ? theme.palette.primary.main
                            : theme.palette.divider
                        }`,
                        width: '50px',
                        elevation: '10px',
                        height: '50px',
                      }}
                      onClick={() => {
                        if (nextStepEnIcono) {
                          verificarPasoActual(idx)
                        }
                      }}
                      icon={
                        <Box
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column',
                            marginLeft: '0.5rem',
                          }}
                        >
                          {mostrarErrores &&
                          stepConErrores(idx) &&
                          idx !== pasoActivo ? (
                            <Icono color="error">error</Icono>
                          ) : !stepConErrores(idx) && idx < pasoActivo ? (
                            <Icono
                              sx={{
                                color: `${theme.palette.getContrastText(
                                  theme.palette.primary.main
                                )}`,
                              }}
                            >
                              check
                            </Icono>
                          ) : (
                            <Icono
                              sx={{
                                color: `${theme.palette.getContrastText(
                                  theme.palette.primary.main
                                )}`,
                              }}
                            >
                              {step.icon}
                            </Icono>
                          )}
                        </Box>
                      }
                      optional={
                        step.skip ? (
                          <Typography variant="overline">opcional</Typography>
                        ) : null
                      }
                    ></StepLabel>
                    <Box sx={{ marginTop: '3px' }}>
                      <Typography
                        variant="body2"
                        component="div"
                        color={`${
                          idx !== pasoActivo ? 'textSecondary' : 'bold'
                        }`}
                      >
                        {step.label}
                      </Typography>
                    </Box>
                  </Step>
                ) : (
                  <Grid
                    key={`${step.label}/${idx}`}
                    container
                    display={pasoActivo === idx ? 'auto' : 'none'}
                    alignItems="center"
                  >
                    <Grid item marginRight={2}>
                      <IconButton>
                        {stepConErrores(idx) ? (
                          <Icono color="error">error</Icono>
                        ) : (
                          <Icono
                            sx={{
                              color: `${theme.palette.primary.main}`,
                            }}
                          >
                            {step.icon}
                          </Icono>
                        )}
                      </IconButton>
                    </Grid>
                    <Grid item>
                      <Typography
                        variant="body2"
                        textTransform="uppercase"
                        fontWeight={500}
                      >
                        {step.label}
                      </Typography>
                      {labelProps.optional ? (
                        labelProps.optional
                      ) : step.skip ? (
                        <Typography variant="overline">opcional</Typography>
                      ) : null}
                    </Grid>
                  </Grid>
                )
              })}
            </StepperMui>

            {!mostrarProgreso && (
              <MobileStepper
                variant="progress"
                steps={steps.length}
                position="static"
                activeStep={pasoActivo}
                sx={{
                  padding: 0,
                  height: '1px',
                }}
                nextButton={<></>}
                backButton={<></>}
              />
            )}
            <Divider />

            <Grid
              my={3}
              container
              direction={'row'}
              style={{
                overflow: 'hidden',
              }}
            >
              {steps.map((step, index) =>
                efectoEntradaSalida && pasoActivo === index ? (
                  <Slide
                    key={`${index}-container-step`}
                    direction={accion === 'avanzar' ? 'left' : 'right'}
                    in={true}
                    timeout={400}
                    mountOnEnter
                    unmountOnExit
                  >
                    <div
                      style={{
                        width: '100%',
                      }}
                    >
                      {step.componente}
                    </div>
                  </Slide>
                ) : (
                  pasoActivo === index && (
                    <Grid
                      key={`${index}-container-step`}
                      container
                      direction="row"
                    >
                      {step.componente}
                    </Grid>
                  )
                )
              )}
            </Grid>
          </DialogContent>
          <Divider />
          <ProgresoLineal mostrar={loadingData} />
          <Box height={'10px'} />
          <DialogActions
            sx={{
              justifyContent: {
                lg: 'flex-end',
                md: 'flex-end',
                xs: 'center',
                sm: 'center',
              },
            }}
          >
            <>
              {mostrarBotonesForm && (
                <>
                  {pasoActivo > 0 && (
                    <>
                      {!sm ? (
                        <Button
                          disabled={pasoActivo === 0 || loadingData}
                          onClick={handleBack}
                          variant="outlined"
                          startIcon={<Icono color="inherit">arrow_back</Icono>}
                        >
                          Atrás
                        </Button>
                      ) : (
                        <IconoTooltip
                          titulo={`Paso anterior ${pasoActivo}`}
                          id="icon-step-anterior"
                          desactivado={pasoActivo === 0 || loadingData}
                          accion={handleBack}
                          name="step-anterior"
                          icono={'arrow_back'}
                        />
                      )}
                    </>
                  )}
                  {pasoActivo < Object.values(steps).length - 1 && (
                    <>
                      {!sm ? (
                        <Button
                          id="btn-siguiente"
                          onClick={siguienteStep}
                          disabled={loadingData}
                          variant="contained"
                          title="Siguiente paso"
                          endIcon={<Icono color="inherit">arrow_forward</Icono>}
                        >
                          Siguiente
                        </Button>
                      ) : (
                        <IconoTooltip
                          titulo="Siguiente paso"
                          id="btn-siguiente"
                          desactivado={loadingData}
                          accion={siguienteStep}
                          name="step-siguiente"
                          icono={'arrow_forward'}
                        />
                      )}
                    </>
                  )}
                  {esOpcional(pasoActivo) && (
                    <>
                      <Button
                        color="inherit"
                        onClick={handleSkip}
                        disabled={loadingData}
                      >
                        Omitir
                      </Button>
                    </>
                  )}
                </>
              )}
              {mostrarBtnGuardar && (
                <Button
                  id="btn-guardar-stepper"
                  type={'submit'}
                  onKeyDown={handleKeyDown}
                  disabled={
                    loadingData || !methodsUseForm.formState.isValid
                      ? true
                      : guardarEnTodosLosPasos
                        ? false
                        : pasoActivo !== Object.values(steps).length - 1
                  }
                  variant="contained"
                  startIcon={<Icono color="inherit">save</Icono>}
                  onClick={onClickBtnGuardar}
                >
                  Guardar
                </Button>
              )}
            </>
          </DialogActions>
        </form>
      </FormProvider>
    </Box>
  )
}

export default StepperStyled
