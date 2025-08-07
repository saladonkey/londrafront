import React, { useEffect, useRef, useState } from 'react'
import { TourPage } from '@/components/tourPage/TourPage'
import { ACTIONS, CallBackProps, EVENTS, STATUS, Step } from 'react-joyride'
import { delay } from '@/utils'
import { Fab, useMediaQuery, useTheme } from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { useSidebar } from '@/context/SideBarProvider'
import { EDITOR_ITEM_LIST } from '@/app/admin/(configuracion)/tipos-documento/componentes'

export interface TutorialPanelEdicionPlantilla {
  abrirTour: boolean
  finalizarTour: () => void
  abrirSeccionPlantilla: () => void
  abrirSeccionComponentes: () => void
}

export const TutorialPanelEdicionPlantilla = ({
  abrirTour,
  finalizarTour,
  abrirSeccionComponentes,
  abrirSeccionPlantilla,
}: TutorialPanelEdicionPlantilla) => {
  const { closeSideMenu } = useSidebar()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const [mostrarTutorial, setMostrarTutorial] = useState<boolean>(false)

  const [run, setRun] = useState<boolean>(false)
  const [sw, setSw] = useState<boolean>(false)

  const imgLondra = useRef(null)

  const seccion0: Step[] = [
    {
      target: imgLondra.current!,
      title: '¡Bienvenido al gestor de plantillas!',
      content:
        'Vamos a guiarte en el proceso de creación de tu plantilla para que puedas aprovechar al máximo todos los componentes que ofrecemos.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 0,
      isFixed: true,
    },
  ]

  const seccionPlantilla: Step[] = [
    {
      target: '#plantilla',
      title: 'Plantilla',
      content:
        'Verifica cuidadosamente los datos de tu plantilla antes de continuar.',
      disableBeacon: true,
      placement: 'auto',
      spotlightClicks: false,
    },
    {
      target: '#box-tipo',
      title: 'Tipo de Plantilla',
      content:
        'Selecciona el tipo de plantilla. Recuerda que, según tu selección, algunos componentes serán obligatorios.',
      disableBeacon: true,
      placement: 'left',
      spotlightPadding: 10,
    },
    {
      target: '#box-nombre',
      title: 'Nombre de la Plantilla',
      content:
        'Ingresa un nombre único para tu plantilla. No puede haber dos plantillas con el mismo nombre.',
      disableBeacon: true,
      placement: 'left',
    },
    {
      target: '#box-sigla',
      title: 'Sigla de la Plantilla',
      content:
        'Ingresa una sigla clara y significativa, ya que se utilizará para generar los cites de tus documentos.',
      disableBeacon: true,
      placement: 'left',
    },
    {
      target: '#box-validezLegal',
      title: 'Validez Legal',
      content:
        'Selecciona el tipo de validez que tendrá tu plantilla. Los participantes del documento podrán firmar o aprobar según tu selección.',
      disableBeacon: true,
      placement: 'left',
    },
    {
      target: '#box-multiplesPara',
      title: 'Múltiples Para',
      content:
        'Selecciona esta opción si deseas que tu documento permita múltiples destinatarios en el flujo de aprobación.',
      disableBeacon: true,
      placement: 'left',
    },
  ]

  const seccionComponentes: Step[] = [
    {
      target: '#agregar-componente-plantilla',
      title: 'Componentes de la Plantilla',
      content: 'Gestiona los componentes que incluirá tu plantilla.',
      disableBeacon: true,
      placement: 'left',
      spotlightClicks: false,
    },
  ]

  Object.keys(EDITOR_ITEM_LIST).map((item, index) => {
    seccionComponentes.push({
      target: `#${item}`,
      title: '',
      content: `${EDITOR_ITEM_LIST[item].descripcion}`,
      disableBeacon: true,
      placement: index > 15 ? 'top' : 'left',
      spotlightClicks: false,
      spotlightPadding: 0,
    })
  })

  const seccionAcciones: Step[] = [
    {
      target: '#acciones-tabla',
      title: 'Acciones',
      content: 'Guarda o cancela los cambios realizados en tu plantilla.',
      disableBeacon: true,
      placement: 'auto',
      spotlightClicks: false,
    },
  ]

  const tourSteps: Step[] = [
    ...seccion0,
    ...seccionPlantilla,
    ...seccionComponentes,
    ...seccionAcciones,
  ]

  const abrirTourUsuarioAdministrador = async () => {
    if (abrirTour) {
      await closeSideMenu()
      setMostrarTutorial(true)
      await delay(100)
      setRun(true)
    }
  }

  let stepActual = useRef<number>(0)

  const scrollToTop = () => {
    window.scrollTo(0, 0)
  }

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { action, index, status, type } = data

    if (([STATUS.FINISHED, STATUS.SKIPPED] as string[]).includes(status)) {
      setRun(false)
      setMostrarTutorial(false)
      finalizarTour()
    } else if (
      ([EVENTS.STEP_AFTER, EVENTS.TARGET_NOT_FOUND] as string[]).includes(type)
    ) {
      const nextStepIndex = index + (action === ACTIONS.PREV ? -1 : 1)
      setSw(!sw)

      if (index === 0) {
        abrirSeccionPlantilla()
      } else if (index === 6 && action === ACTIONS.NEXT) {
        abrirSeccionComponentes()
        setRun(false)
        setTimeout(() => {
          setRun(true)
        }, 500)
      } else if (index === 7 && action === ACTIONS.PREV) {
        abrirSeccionPlantilla()
        setRun(false)
        stepActual.current = nextStepIndex
        setTimeout(() => {
          setRun(true)
        }, 500)
      } else if (action === ACTIONS.PREV && index > 8) {
        setRun(false)
        setTimeout(() => {
          setRun(true)
        }, 200)
      }
      stepActual.current = nextStepIndex
    }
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
      {mostrarTutorial && (!xs || !sm) && (
        <>
          <TourPage
            handleJoyrideCallbackPersonalizado={handleJoyrideCallback}
            tourSteps={tourSteps}
            tourOpen={run}
            botonSiguienteHabilitadoEnSteps={[
              0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
              19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
            ]}
            mostrarBotonOmitir={true}
            ocultarBotonAtras={false}
            accionCancelar={() => {
              setRun(false)
              setMostrarTutorial(false)
              finalizarTour()
            }}
            duracionScroll={100}
          />
          {/* 27, 28, 29*/}
          {![
            tourSteps.length - 4,
            tourSteps.length - 3,
            tourSteps.length - 2,
          ].includes(stepActual.current) && (
            <Fab
              ref={imgLondra}
              aria-label="Open Assistant"
              style={{
                position: 'fixed',
                bottom: '10px',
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
                //backgroundPositionY: 'bottom',
                backgroundSize: 'contain',
              }}
              variant="extended"
            />
          )}
        </>
      )}
    </>
  )
}
