import React, { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/context/AuthProvider'
import { TourPage } from '@/components/tourPage/TourPage'
import { Step } from 'react-joyride'
import { delay } from '@/utils'
import { Fab, useMediaQuery, useTheme } from '@mui/material'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import { useSidebar } from '@/context/SideBarProvider'

export interface TutorialAdministradorInicioType {
  abrirTour: boolean
}

export const TutorialAdministradorInicio = ({
  abrirTour,
}: TutorialAdministradorInicioType) => {
  const { primerIngreso, esEntidadTipoRegional, rolUsuario } = useAuth()

  const { openSideMenu } = useSidebar()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [openTour, setOpenTour] = useState<boolean>(false)
  const [mostrarTutorial, setMostrarTutorial] = useState<boolean>(false)

  const imgLondra = useRef(null)

  const tourAdministradorContactos: Step[] = [
    {
      target: imgLondra.current!,
      title: '¡Bienvenido a Londra!',
      content:
        'Aquí, te guiaremos a través de todas las increíbles funciones que ofrece nuestra plataforma, para que puedas aprovechar al máximo sus beneficios.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 0,
      isFixed: true,
    },
    {
      target: '#submodulo-0-0',
      title: 'Perfil',
      content: 'Verifica tus datos personales.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-1-0',
      title: 'Destinatarios',
      content:
        'Gestiona los destinatarios habilitados para el envío de correspondencia externa.',
      disableBeacon: true,
      placement: 'auto',
    },
  ]

  const section0: Step[] = [
    {
      target: imgLondra.current!,
      title: '¡Bienvenido a Londra!',
      content:
        'Aquí, te guiaremos a través de todas las increíbles funciones que ofrece nuestra plataforma, para que puedas aprovechar al máximo sus beneficios.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 0,
      isFixed: true,
    },
    {
      target: '#submodulo-0-1',
      title: 'Perfil',
      content: 'Verifica tus datos personales.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-0-2',
      title: 'Entidad',
      content:
        'Verifica la información de tu entidad. Ten en cuenta que es posible modificar el tipo de entidad desde la configuración, aunque te recomendamos proceder con precaución al hacerlo.',
      disableBeacon: true,
      placement: 'auto',
    },
  ]

  const section1: Step[] = [
    {
      target: '#submodulo-1-0',
      title: 'Regionales',
      content:
        'Configura las regionales de tu entidad además de asignar un gestor de correspondencia a las mismas.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-1-1',
      title: 'Unidades',
      content:
        'Configura el organigrama de tu entidad para facilitar el flujo eficiente de correspondencia.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-1-2',
      title: 'Ventanillas',
      content: 'Gestiona las ventanillas por regional',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-1-3',
      title: 'Cargos',
      content:
        'Configura los cargos que tienes en tu entidad para asignarlos a los usuarios.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-1-4',
      title: 'Usuarios',
      content:
        'Gestiona los usuarios que tendrán acceso al sistema, asignar roles, cargos y comisiones.',
      disableBeacon: true,
      placement: 'auto',
    },
  ]

  const section1_nacional: Step[] = [
    {
      target: '#submodulo-1-0',
      title: 'Unidades',
      content:
        'Configura el organigrama de tu entidad para facilitar el flujo eficiente de correspondencia.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-1-1',
      title: 'Ventanillas',
      content:
        ' Gestiona las ventanillas de correspondencia para la recepción de documentos.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-1-2',
      title: 'Cargos',
      content:
        'Configura los cargos que tienes en tu entidad para asignarlos a los usuarios.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-1-3',
      title: 'Usuarios',
      content:
        'Gestiona los usuarios que tendrán acceso al sistema, asignar roles, cargos y comisiones.',
      disableBeacon: true,
      placement: 'auto',
    },
  ]

  const section2: Step[] = [
    {
      target: '#submodulo-2-0',
      title: 'Permisos de derivación',
      content:
        'Establece los permisos de derivación para usuarios y unidades, permitiéndoles enviar correspondencia de manera eficiente y conforme a sus roles designados.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-2-1',
      title: 'Plantillas',
      content:
        'Supervisa y gestiona las plantillas y tipos de documentos que utilizará tu entidad para su correspondencia.',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-2-2',
      title: 'Proveídos',
      content:
        'Gestiona los proveídos, anotaciones e instructivos textuales utilizados en las derivaciones',
      disableBeacon: true,
      placement: 'auto',
    },
    {
      target: '#submodulo-2-3',
      title: 'Permisos de documentos',
      content:
        'Gestiona los permisos a los documentos, comparte documentos a un usuario en especifico.',
      disableBeacon: true,
      placement: 'auto',
    },
  ]

  const tourSteps: Step[] =
    rolUsuario?.idRol === IdRolEnum.ADMINISTRADOR_CONTACTOS
      ? [...tourAdministradorContactos]
      : [
          ...section0,
          ...(esEntidadTipoRegional ? section1 : section1_nacional),
          ...section2,
        ]

  const abrirTourUsuarioAdministrador = async () => {
    if (abrirTour) {
      await openSideMenu()
      setMostrarTutorial(true)
      await delay(100)
      setOpenTour(true)
    }
  }

  let stepActual = useRef<number>(0)

  const scrollToTop = () => {
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    const init = async () => {
      scrollToTop()
      await delay(400)
      abrirTourUsuarioAdministrador().finally()
    }

    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primerIngreso, abrirTour])

  return (
    <>
      {mostrarTutorial && (
        <>
          <TourPage
            tourSteps={tourSteps}
            tourOpen={openTour}
            botonSiguienteHabilitadoEnSteps={[
              0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
            ]}
            permitirClicks={false}
            mostrarBotonOmitir={true}
            ocultarBotonAtras={false}
            accionCancelar={() => {
              setOpenTour(false)
              setMostrarTutorial(false)
            }}
            setStepIndex={(index: number) => {
              stepActual.current = index
            }}
          />
          <Fab
            ref={imgLondra}
            aria-label="Open Assistant"
            style={{
              position: 'fixed',
              bottom: '-10px',
              right: '10px',
              width: xs ? '200px' : '260px',
              height: xs ? '210px' : '270px',
              transition: 'all 5s ease !important',
              padding: '0px',
              margin: '0px',
              backgroundColor: 'transparent',
              boxShadow: 'none',
              backgroundImage: `url(${Constantes.sitePath}/img/londra-inicio.png)`,
              backgroundRepeat: 'no-repeat',
              backgroundSize: 'contain',
            }}
            variant="extended"
          ></Fab>
        </>
      )}
    </>
  )
}
