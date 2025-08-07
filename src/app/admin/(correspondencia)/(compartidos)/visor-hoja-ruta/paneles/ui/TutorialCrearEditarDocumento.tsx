import React, { useEffect, useRef, useState } from 'react'
import { TourPage } from '@/components/tourPage/TourPage'
import { Step } from 'react-joyride'
import { delay } from '@/utils'
import { Fab, useMediaQuery, useTheme } from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { useSidebar } from '@/context/SideBarProvider'
import {
  EDITOR_ITEM_LIST,
  ItemName,
} from '@/app/admin/(configuracion)/tipos-documento/componentes'
import { useDocumento } from '@/context/DocumentoProvider'

export const componentesSinTour = [
  ItemName.conCopiaArchivo,
  ItemName.piePagina,
  ItemName.textoHTML,
  ItemName.titulo,
]

export const componentesPermitirClick = [
  ItemName.asunto,
  ItemName.contenidoHTML,
]

export interface TutorialCrearEditarDocumento {
  abrirTour: boolean
  finalizarTour: () => void
}

export const TutorialCrearEditarDocumento = ({
  abrirTour,
  finalizarTour,
}: TutorialCrearEditarDocumento) => {
  const { closeSideMenu } = useSidebar()

  const { obtenerDocumentoFORM } = useDocumento()
  const documento = obtenerDocumentoFORM()
  const componentes = documento ? documento?.plantilla?.componentes || {} : {}

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const [mostrarTutorial, setMostrarTutorial] = useState<boolean>(false)

  const [run, setRun] = useState<boolean>(false)

  const imgLondra = useRef(null)

  const seccion0: Step[] = [
    {
      target: imgLondra.current!,
      title: 'Estas a punto de crear un documento',
      content:
        'Te guiaré en el proceso de creación de tu documento para que puedas saber que función tiene cada componente que se encuentra en tu plantilla.',
      disableBeacon: true,
      placement: 'auto',
      spotlightPadding: 0,
      isFixed: true,
      spotlightClicks: false,
    },
  ]

  const seccionComponentes: Step[] = []

  // AGREGAMOS TODOS LOS COMPONENTES QUE TENGA LA PLANTILLA
  Object.keys(componentes)
    .sort((a, b) => {
      return componentes[a].posicion > componentes[b].posicion ? 1 : -1
    })
    .map((key) => {
      const item = EDITOR_ITEM_LIST[componentes[key].etiqueta]

      const existe = seccionComponentes.find(
        (item) => item.target === `#${componentes[key].etiqueta}-form`
      )
      const componenteNoTieneTour = componentesSinTour.includes(
        componentes[key].etiqueta as ItemName
      )
      if (!existe && !componenteNoTieneTour) {
        seccionComponentes.push({
          target: `#${componentes[key].etiqueta}-form`,
          title: '',
          content: `${item.descripcionFormulario || ''}`,
          disableBeacon: true,
          placement: 'auto',
          spotlightClicks: componentesPermitirClick.includes(
            componentes[key].etiqueta as ItemName
          ),
          spotlightPadding: 15,
        })
      }
    })

  const seccionAcciones: Step[] = [
    {
      target: '#acciones-documento',
      title: 'Acciones',
      content: 'Guarda o envía tu documento.',
      disableBeacon: true,
      placement: 'auto',
      spotlightClicks: false,
    },
  ]

  const tourSteps: Step[] = [
    ...seccion0,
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
      {mostrarTutorial && (!xs || !sm) && (
        <>
          <TourPage
            tourSteps={tourSteps}
            tourOpen={run}
            mostrarBotonOmitir={true}
            ocultarBotonAtras={false}
            accionCancelar={() => {
              setRun(false)
              setMostrarTutorial(false)
              finalizarTour()
            }}
            duracionScroll={100}
          />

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
        </>
      )}
    </>
  )
}
