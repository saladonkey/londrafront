import React, { useEffect, useRef, useState } from 'react'
import { TourPage } from '@/components/tourPage/TourPage'
import { Step } from 'react-joyride'
import { delay } from '@/utils'
import { Fab, useMediaQuery, useTheme } from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { useSidebar } from '@/context/SideBarProvider'

export interface TutorialRolFuncionarioType {
  abrirTour: boolean
}

export const TutorialRolFuncionario = ({
  abrirTour,
}: TutorialRolFuncionarioType) => {
  const { openSideMenu } = useSidebar()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [openTour, setOpenTour] = useState<boolean>(false)
  const [mostrarTutorial, setMostrarTutorial] = useState<boolean>(false)

  const imgLondra = useRef(null)

  const section0: Step[] = [
    {
      target: imgLondra.current!,
      title: '¡Bienvenido a Londra!',
      content:
        'Explora todas las increíbles funciones de nuestra plataforma y aprende cómo maximizar sus beneficios para ti.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 1,
      isFixed: true,
    },
    {
      target: '#submodulo-0-0',
      title: 'Inicio',
      content:
        'Accede a un dashboard personalizado con la información de la correspondencia que has generado.',
      disableBeacon: false,
      spotlightPadding: 1,
      placement: 'auto',
    },
    {
      target: '#submodulo-0-1',
      title: 'Perfil',
      content:
        'Revisa tus datos personales, información de contacto, cargos y roles que te han sido asignados.',
      disableBeacon: true,
      spotlightPadding: 1,
      placement: 'auto',
    },
  ]

  const seccionCorrespondencia: Step[] = [
    {
      target: '#submodulo-1-0',
      title: 'Hojas de Ruta',
      content:
        'Administra tu correspondencia y lleva un seguimiento detallado de todas las hojas de ruta en las que has participado.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 1,
    },
    {
      target: '#submodulo-1-1',
      title: 'Documentos',
      content:
        'Accede fácilmente a todos los documentos en los que has participado o a aquellos que tienes permiso para ver.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 1,
    },
    {
      target: '#submodulo-1-2',
      title: 'Aprobar y firmar',
      content:
        'Aprueba documentos con Ciudadanía Digital o fírmalos con tu token, según el tipo de documento.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 1,
    },
    {
      target: '#submodulo-2-0',
      title: 'Compartidos conmigo',
      content:
        'Accede a documentos y hojas de ruta que han sido compartidos contigo.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 1,
    },
    {
      target: '#seccion-etiquetas',
      title: 'Etiquetas',
      content:
        'Crea etiquetas para clasificar y organizar tus hojas de ruta según diversos criterios.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 1,
    },
  ]

  const tourSteps: Step[] = [...section0, ...seccionCorrespondencia]

  const abrirTourUsuarioAdministrador = async () => {
    if (abrirTour) {
      openSideMenu()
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
  }, [abrirTour])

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
