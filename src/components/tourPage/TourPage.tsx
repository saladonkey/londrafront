import { Step, STATUS, CallBackProps } from 'react-joyride'
import dynamic from 'next/dynamic'
import { useTheme } from '@mui/material'
import { useRef, useState } from 'react'

export type TourPageType = {
  tourSteps: Step[]
  tourOpen: boolean
  textoBtnSiguiente?: string
  textoBtnAtras?: string
  textoBtnFinalizar?: string
  textoBtnOmitir?: string
  mostrarProgreso?: boolean
  accionCancelar: () => void
  duracionScroll?: number
  noReiniciarGuia?: boolean
  deshabilitarFondoOscuro?: boolean
  scrollOffset?: number
  permitirClicks?: boolean
  deshabilitarCerrarConEsc?: boolean
  deshabilitarCerrarConClicks?: boolean
  stepIndex?: number
  setStepIndex?: (index: number) => void
  botonSiguienteHabilitadoEnSteps?: number[]
  botonAtrasVisibleEnSteps?: number[]
  botonOmitirVisibleEnSteps?: number[]
  mostrarBotonOmitir?: boolean
  ocultarBotonAtras?: boolean
  handleJoyrideCallbackPersonalizado?: (data: CallBackProps) => void
}

const Joyride = dynamic(() => import('react-joyride'), { ssr: false })

export const TourPage = ({
  tourSteps,
  tourOpen = false,
  textoBtnSiguiente = 'Siguiente',
  textoBtnAtras = 'Atrás',
  textoBtnFinalizar = 'Finalizar',
  textoBtnOmitir = 'Omitir',
  mostrarProgreso = true,
  accionCancelar,
  duracionScroll = 1000,
  noReiniciarGuia = true,
  deshabilitarFondoOscuro = false,
  scrollOffset = 250,
  permitirClicks = true,
  deshabilitarCerrarConEsc = true,
  deshabilitarCerrarConClicks = true,
  stepIndex = undefined,
  setStepIndex,
  botonSiguienteHabilitadoEnSteps,
  botonAtrasVisibleEnSteps,
  botonOmitirVisibleEnSteps,
  mostrarBotonOmitir = false,
  ocultarBotonAtras = true,
  handleJoyrideCallbackPersonalizado,
}: TourPageType) => {
  const stepIndexActivo = useRef<number>(0)

  const [sw, setSw] = useState<boolean>(false)

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, action } = data

    if (setStepIndex && status === STATUS.RUNNING && action === 'update') {
      setStepIndex(data.index)
      setSw(!sw)
      stepIndexActivo.current = data.index
    }

    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status as any)) {
      accionCancelar()
    }
  }

  const theme = useTheme()

  return (
    <>
      <Joyride
        steps={tourSteps}
        run={tourOpen}
        continuous={noReiniciarGuia}
        showProgress={mostrarProgreso}
        disableScrollParentFix={true}
        scrollToFirstStep={true}
        showSkipButton={
          botonOmitirVisibleEnSteps
            ? !botonOmitirVisibleEnSteps?.includes(stepIndexActivo.current)
            : mostrarBotonOmitir
        }
        hideBackButton={
          botonAtrasVisibleEnSteps
            ? !botonAtrasVisibleEnSteps?.includes(stepIndexActivo.current)
            : ocultarBotonAtras
        }
        callback={
          handleJoyrideCallbackPersonalizado
            ? handleJoyrideCallbackPersonalizado
            : handleJoyrideCallback
        }
        hideCloseButton={true}
        scrollOffset={scrollOffset}
        scrollDuration={duracionScroll}
        disableScrolling={false}
        stepIndex={stepIndex}
        disableCloseOnEsc={deshabilitarCerrarConEsc}
        disableOverlayClose={deshabilitarCerrarConClicks}
        spotlightClicks={permitirClicks}
        disableOverlay={deshabilitarFondoOscuro}
        styles={{
          options: {
            zIndex: 1500,
          },
          buttonBack: {
            color: 'primary',
          },
          buttonSkip: {
            color: theme.palette.primary.main,
          },
          buttonNext: {
            backgroundColor: botonSiguienteHabilitadoEnSteps
              ? botonSiguienteHabilitadoEnSteps?.includes(
                  stepIndexActivo.current
                )
                ? theme.palette.primary.main
                : theme.palette.grey[500]
              : theme.palette.primary.main,
            color: theme.palette.getContrastText(theme.palette.primary.main),
            pointerEvents: botonSiguienteHabilitadoEnSteps
              ? botonSiguienteHabilitadoEnSteps?.includes(
                  stepIndexActivo.current
                )
                ? 'inherit'
                : 'none'
              : 'inherit',
          },
          overlay: {
            height: `${document.body.scrollHeight}px`,
          },
        }}
        locale={{
          last: `${textoBtnFinalizar}`,
          back: `${textoBtnAtras}`,
          next: `${textoBtnSiguiente}`,
          skip: `${textoBtnOmitir}`,
        }}
      />
    </>
  )
}
