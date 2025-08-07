import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { FormInputText } from '@/components/form'
import FormInputFile from '@/components/form/FormInputFile'
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAlerts } from '@/hooks'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { FormMosparo } from '@/components/mosparo/FormMosparo'
import { validarCite, validarCodigoVerificacion } from '@/utils'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import dayjs from 'dayjs'
import { usePerfilEntidad } from '@/context/PerfilEntidadContext'

export default function VerificarDocumento() {
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const { Alerta } = useAlerts()
  const {
    control,
    handleSubmit,
    register,
    unregister,
    watch,
    setValue,
    formState,
  } = useForm({
    mode: 'onSubmit',
  })
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('xs'))

  const entidad = usePerfilEntidad()

  const anioActual = dayjs().year()

  const [tipoFormulario, setTipoFormulario] = useState<string>('')
  const submitButtonRef = useRef<HTMLButtonElement>(null)
  const handleVerificarDocumentoPDF = (filePDF: any, event: any) => {
    if (filePDF.archivo) {
      const file = filePDF.archivo[0]
      const urlPDF = URL.createObjectURL(file)
      sessionStorage.setItem('archivo', urlPDF)
      event.preventDefault()
      const formData = new FormData(event.target)
      const token = Object.fromEntries(formData.entries())
      sessionStorage.setItem('token', JSON.stringify(token))
      cambiarDeRuta(`/verificar-documento/validar-documento?pdf`)
    } else {
      Alerta({ mensaje: 'Debe subir un archivo PDF', variant: 'error' })
    }
  }

  const handleVerificarCodigo = (body: any, event: any) => {
    sessionStorage.setItem('datos', JSON.stringify(body))
    event.preventDefault()
    const formData = new FormData(event.target)
    const token = Object.fromEntries(formData.entries())
    sessionStorage.setItem('token', JSON.stringify(token))
    cambiarDeRuta(`/verificar-documento/validar-documento`)
  }

  useEffect(() => {
    if (watch('archivo') && watch('archivo').length > 0) {
      setTipoFormulario('archivo')
      unregister('citeDocumento')
      unregister('codigo')
      setTipoFormulario('archivo')
      setValue('citeDocumento', undefined)
      setValue('codigo', undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('archivo')])

  const handleMosparoVerifyComplete = () => {
    if (submitButtonRef.current) {
      submitButtonRef.current.click()
    }
  }

  useEffect(() => {
    if (watch('citeDocumento') || watch('codigo')) {
      setTipoFormulario('cite')

      register('citeDocumento', {
        required: 'El campo es requerido',
        minLength: 3,
      })
      register('codigo', { required: 'El campo es requerido', minLength: 3 })
      setValue('archivo', [])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('citeDocumento'), watch('codigo')])
  return (
    <>
      <Box height={'65px'} />
      <Box
        sx={{
          mx: xs ? 0 : 1,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: '5px',
          display: 'flex',
          flexDirection: 'column',
          height: `calc(100vh - 115px)`,
        }}
      >
        <Suspense fallback={<FullScreenLoading mensaje={'Cargando...'} />}>
          <Box sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
            <TituloTabla
              tituloPrincipal="Verificación de documentos"
              acciones={[
                {
                  name: 'volver_inicio',
                  icono: 'home_icon',
                  label: 'Volver a inicio',
                  onClick: () => {
                    cambiarDeRuta('/')
                  },
                },
              ]}
            />
          </Box>
          <Box sx={{ height: '100%', overflow: 'auto' }}>
            <Grid
              container
              sx={{
                p: 1,
                overflow: 'auto',
                width: '100%',
                height: xs || sm ? {} : `calc(100vh - 190px)`,
              }}
            >
              <Grid item xs={12} sm={12}>
                <form
                  onSubmit={handleSubmit(
                    tipoFormulario === 'cite'
                      ? handleVerificarCodigo
                      : tipoFormulario === 'archivo'
                        ? handleVerificarDocumentoPDF
                        : () => {}
                  )}
                >
                  <FormMosparo onVerifyComplete={handleMosparoVerifyComplete} />
                  <Grid
                    container
                    sx={{ justifyContent: 'center', alignItems: 'start' }}
                  >
                    <Grid
                      item
                      xs={12}
                      sm={12}
                      md={6}
                      sx={{
                        display: 'flex',
                        justifyContent: {
                          xs: 'center',
                          sm: 'center',
                          md: 'right',
                        },
                        p: 1,
                        paddingTop: { xs: 1, sm: 1, md: 3 },
                      }}
                    >
                      <Card
                        sx={{
                          borderRadius: 2,
                          overflow: 'auto',
                          minHeight: '50px',
                          maxHeight: '100%',
                          width: '100%',
                          maxWidth: '750px',
                        }}
                        elevation={1}
                      >
                        <CardContent>
                          <Typography variant="subtitle2" mb={1}>
                            Ingresa el CITE y código de verificación del
                            documento
                          </Typography>

                          <AlertCustomV2
                            variant={'info'}
                            titulo={
                              <Typography fontWeight={650}>Info</Typography>
                            }
                            mensaje={
                              <Typography
                                variant={'subtitle1'}
                                sx={{
                                  lineHeight: 1.5,
                                  textAlign: xs ? 'justify' : {},
                                }}
                              >
                                El código de verificación se encuentra en la
                                esquina superior derecha del documento, debajo
                                del código QR.
                              </Typography>
                            }
                          />
                          <Grid>
                            <Grid mt={2} sx={{ minHeight: '95px' }}>
                              <FormInputText
                                control={control}
                                id="cite"
                                label={'CITE'}
                                name="citeDocumento"
                                variant="outlined"
                                placeholder={`Ej.: ${entidad?.sigla || ''}/DGE/AJ/IT/001/${anioActual}`}
                                upperCase={true}
                                eliminarEspacios={true}
                                rules={{
                                  required:
                                    tipoFormulario === 'cite'
                                      ? 'Este campo es requerido'
                                      : false,
                                  validate: {
                                    format: (value) => {
                                      if (tipoFormulario === 'cite') {
                                        return validarCite(value, true)
                                      }
                                      return true
                                    },
                                  },
                                }}
                              />
                            </Grid>
                            <Grid sx={{ minHeight: '95px' }}>
                              <FormInputText
                                control={control}
                                id="codigo"
                                label="Código de verificación"
                                name="codigo"
                                variant="outlined"
                                placeholder="Ej.: A1B2C3"
                                upperCase={true}
                                eliminarEspacios={true}
                                rules={{
                                  required:
                                    tipoFormulario === 'cite'
                                      ? 'Este campo es requerido'
                                      : false,
                                  validate: {
                                    format: (value) => {
                                      if (tipoFormulario === 'cite') {
                                        return validarCodigoVerificacion(value)
                                      }
                                      return true
                                    },
                                  },
                                }}
                              />
                            </Grid>
                          </Grid>
                        </CardContent>
                        <CardActions
                          sx={{ display: 'flex', justifyContent: 'end', mb: 1 }}
                        >
                          <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={
                              !formState.isValid || tipoFormulario !== 'cite'
                            }
                          >
                            VERIFICAR
                          </Button>
                        </CardActions>
                      </Card>
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      sm={12}
                      md={6}
                      sx={{
                        display: 'flex',
                        justifyContent: {
                          xs: 'center',
                          sm: 'center',
                          md: 'left',
                        },
                        p: 1,
                        paddingTop: { xs: 1, sm: 1, md: 3 },
                      }}
                    >
                      <Card
                        sx={{
                          borderRadius: 2,
                          overflow: 'auto',
                          minHeight: '50px',
                          maxHeight: '100%',
                          width: '100%',
                          maxWidth: '750px',
                        }}
                        elevation={1}
                      >
                        <CardContent>
                          <FormInputFile
                            tiposPermitidos={['pdf']}
                            control={control}
                            id="archivo"
                            label="Carga el documento que deseas verificar"
                            name="archivo"
                          />
                        </CardContent>
                        <CardActions
                          sx={{ display: 'flex', justifyContent: 'end', mb: 1 }}
                        >
                          <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={tipoFormulario !== 'archivo'}
                            ref={submitButtonRef}
                          >
                            VERIFICAR
                          </Button>
                        </CardActions>
                      </Card>
                    </Grid>
                  </Grid>
                </form>
              </Grid>
            </Grid>
          </Box>
        </Suspense>
      </Box>
    </>
  )
}
