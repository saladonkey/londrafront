'use client'
import { Constantes } from '@/config/Constantes'
import { Servicios } from '@/services/Servicios'
import { imprimir } from '@/utils/imprimir'
import React, { useEffect, useState } from 'react'
import {
  AppBar,
  Box,
  Card,
  Grid,
  Slide,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { StepperItemType } from '@/components/stepper/stepperTypes'
import { CrearEditarUsuarioType } from '../admin/(administracion)/usuarios/types/usuariosCRUDTypes'
import { useForm } from 'react-hook-form'
import { VistaConfigurarEntidad } from './ui/stepEntidad'
import { useAlerts } from '@/hooks'
import { guardarCookie, InterpreteMensajes } from '@/utils'
import { formatoFecha } from '@/utils/fechas'
import { VistaConfigurarUsuarioAdministrador } from './ui/stepUsuarioAdministrador'
import Loading from './loading'
import { optionType } from '@/components/form'
import dynamic from 'next/dynamic'
import { ResumenConfiguracionInicial } from '@/app/iniciar/ui/stepResumenConfiguracion'
import Image from 'next/image'
import ThemeSwitcherButton from '@/components/botones/ThemeSwitcherButton'
import { useThemeContext } from '@/themes/ThemeRegistry'

export type optionTypeEntidad = optionType & {
  metadata: {
    nombre: string
    sigla: string
  }
}

export type ConfigurarEntidadType = {
  entidad: {
    idEntidad: optionTypeEntidad | undefined
    sigla: string
    tipo: string
    logo: string
    colorTema: string
  }
  administrador: CrearEditarUsuarioType
}

const StepersComponent = dynamic(() => import('@/components/stepper/Stepper'), {
  ssr: false,
})

export default function ConfiguracionInicialPage() {
  const [loading, setLoading] = useState<boolean>(false)
  const [loadingInicial, setLoadingInicial] = useState<boolean>(true)
  const { themeColor } = useThemeContext()

  const { Alerta } = useAlerts()

  const [guardoInformacion, setGuardoInformacion] = useState<boolean>(false)

  const methodsUseForm = useForm<ConfigurarEntidadType>({
    defaultValues: {
      entidad: {
        idEntidad: undefined,
        sigla: '',
        tipo: '',
        colorTema: '',
      },
      administrador: {
        correoElectronico: '',
        persona: {
          nroDocumento: '',
          tipoDocumento: '',
          nombres: '',
          primerApellido: '',
          segundoApellido: '',
          fechaNacimiento: '',
          genero: '',
          telefono: '',
        },
        ciudadaniaDigital: false,
      },
    },
    mode: 'onChange',
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const verificarSiYaFueConfigurado = async () => {
    try {
      setLoadingInicial(true)
      const respuesta = await Servicios.get({
        url: `${Constantes.baseUrl}/admin/configuracion-inicial/verificar/entidad`,
      })
      imprimir(respuesta)
      if (respuesta?.datos.configurada) {
        guardarCookie('configurado', 'true')
        window.location.reload()
      }
    } catch (e) {
      imprimir(`Error al obtener la información de la configuración`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingInicial(false)
    }
  }

  const [pasoActivo, setPasoActivo] = useState<number>(0)
  const steps: StepperItemType[] = [
    {
      label: 'Configuración de entidad',
      icon: 'apartment',
      arrayCamposStep: ['entidad'],
      skip: false,
      componente: <VistaConfigurarEntidad />,
    },
    {
      label: 'Usuario administrador',
      icon: 'account_circle',
      arrayCamposStep: [
        'administrador.persona.nroDocumento',
        'administrador.persona.tipoDocumento',
        'administrador.persona.nombres',
        'administrador.persona.primerApellido',
        'administrador.persona.segundoApellido',
        'administrador.persona.fechaNacimiento',
        'administrador.persona.genero',
        'administrador.persona.telefono',
        'administrador.correoElectronico',
      ],
      componente: <VistaConfigurarUsuarioAdministrador loading={loading} />,
    },
    {
      label: 'Confirmar ajuste inicial',
      icon: 'check_circle',
      arrayCamposStep: ['entidad', 'administrador'],
      skip: false,
      componente: <ResumenConfiguracionInicial />,
    },
  ]

  const guardarConfiguracion = async (data: ConfigurarEntidadType) => {
    await guardarConfiguracionPeticion(data)
  }

  const guardarConfiguracionPeticion = async (data: ConfigurarEntidadType) => {
    try {
      setGuardoInformacion(true)
      const { administrador, entidad } = data
      setLoading(true)
      const respuesta = await Servicios.post({
        url: `${Constantes.baseUrl}/admin/configuracion-inicial`,
        body: {
          entidad: {
            idEntidad: entidad?.idEntidad?.value,
            sigla: entidad.sigla,
            tipo: entidad.tipo,
            colorTema: themeColor,
          },
          administrador: {
            persona: {
              ...administrador.persona,
              ...{
                fechaNacimiento: formatoFecha(
                  administrador.persona.fechaNacimiento,
                  'YYYY-MM-DD'
                ),
              },
              genero: administrador?.persona.genero || undefined,
              telefono: administrador.persona.telefono || undefined,
            },
            correoElectronico: administrador.correoElectronico || undefined,
          },
        },
      })
      imprimir(respuesta)
      if (respuesta?.datos) {
        Alerta({
          mensaje: `${InterpreteMensajes(respuesta)}`,
          variant: 'success',
        })
        guardarCookie('configurado', 'true')
        window.location.reload()
      }
    } catch (e) {
      imprimir(`Error al obtener la información de la configuración`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      setLoading(false)
      setGuardoInformacion(false)
    }
  }

  useEffect(() => {
    verificarSiYaFueConfigurado().finally()
    // eslint-disable-next-line
  }, [])

  useEffect(() => {
    const handleBeforeUnload = (event: any) => {
      if (!guardoInformacion) {
        event.returnValue =
          '¿Estás seguro de que deseas recargar la página? Los datos del formulario se perderán.'
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
    // eslint-disable-next-line
  }, [guardoInformacion])

  return (
    <>
      <AppBar position="absolute" sx={{ backgroundColor: 'transparent' }}>
        <Toolbar>
          <Box overflow={'hidden'}>
            <Image
              src={`${Constantes.sitePath}/logos/${theme.palette.mode === 'light' ? 'londra_light.png' : 'londra_dark.png'}`}
              alt={'Londra'}
              width="175"
              height="65"
              style={{ maxWidth: '100%', height: 'auto', objectFit: 'contain' }}
              priority
            />
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <ThemeSwitcherButton />
        </Toolbar>
      </AppBar>
      {loadingInicial ? (
        <Loading />
      ) : (
        <>
          <Grid
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              zIndex: 2,
              backgroundColor: theme.palette.background.default,
            }}
            container
            justifyContent="center"
            alignItems="center"
          >
            <Grid
              item
              xs={12}
              sm={11}
              lg={10}
              xl={9}
              container
              justifyContent={'center'}
              py={8}
            >
              <Card
                elevation={1}
                sx={{
                  padding: `${xs ? '1rem' : '0.5rem 2rem 0.5rem 2rem'}`,
                  width: '100%',
                  maxWidth: '1100px',
                  minWidth: '350px',
                  minHeight: '80vh',
                  borderRadius: '20px',
                  border: '1px solid',
                  borderColor: theme.palette.divider,
                  margin: '0 auto',
                }}
              >
                <Box mt={4} mb={1}>
                  <Typography
                    variant={'h5'}
                    align={'center'}
                    color={
                      theme.palette.mode === 'dark' ? 'primary' : 'primary'
                    }
                  >
                    ¡Bienvenido a Londra!
                  </Typography>
                  <Typography
                    variant={'body2'}
                    align={'center'}
                    component={'p'}
                  >
                    Plataforma de Correspondencia
                  </Typography>
                </Box>
                {
                  <Slide
                    direction="up"
                    in={true}
                    timeout={500}
                    mountOnEnter
                    unmountOnExit
                  >
                    <Box>
                      <StepersComponent
                        steps={steps}
                        setPasoActivo={setPasoActivo}
                        pasoActivo={pasoActivo}
                        onFinish={methodsUseForm.handleSubmit(
                          guardarConfiguracion
                        )}
                        loadingData={loading}
                        methodsUseForm={methodsUseForm}
                        formRestrictivo={true}
                        validarBtnPrevAction={false}
                        mostrarDividers={false}
                        nextStepEnIcono={false}
                        mostrarErrores={false}
                        mostrarBtnGuardar={
                          pasoActivo === Object.values(steps).length - 1
                        }
                      />
                    </Box>
                  </Slide>
                }
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </>
  )
}
