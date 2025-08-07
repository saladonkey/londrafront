'use client'
import { Constantes } from '@/config/Constantes'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import {
  obtenerDatosPaginaInicio,
  PortalInicioType,
} from './utils/DatosPaginaInicio'
import { PortalContacto } from './ui/portal/PortalContacto'
import { PortalPiePagina } from './ui/portal/PortalPiePagina'
import { PortalPrincipal } from './ui/portal/PortalPrincipal'
import { PortalInformacion } from './ui/portal/PortalInformacion'
import { PortalFlujo } from './ui/portal/PortalFlujo'
import AppBarHideInicio from './ui/portal/AppBarHideInicio'
import { BotonFlotantePortal } from './ui/portal/BotonFlotantePortal'
import { siteName } from '@/utils'
import { usePerfilEntidad } from '@/context/PerfilEntidadContext'

const PaginaPortal = () => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const altoNavBar = xs ? 50 : 80
  const [portal, setPortal] = useState<PortalInicioType>()
  const seccionBienvenidoRef = useRef<HTMLDivElement>(null)
  const seccionInformacionRef = useRef<HTMLDivElement>(null)
  const [esInicio, setEsInicio] = useState(true)
  const [strollTop, setStrollTop] = useState(true)
  const perfilEntidad = usePerfilEntidad()

  const handleFabClick = () => {
    if (esInicio) {
      seccionInformacionRef.current?.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    }
    setEsInicio(!esInicio)
  }

  const handleScrollDebounced = useDebouncedCallback(() => {
    const seccionInformacionTop = 400
    const scrollTop = window.scrollY || document.documentElement.scrollTop
    setEsInicio(scrollTop < seccionInformacionTop)
    setStrollTop(scrollTop === 0)
  }, 50)

  useEffect(() => {
    setPortal(obtenerDatosPaginaInicio())

    window.addEventListener('scroll', handleScrollDebounced)
    return () => {
      window.removeEventListener('scroll', handleScrollDebounced)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <title>{`Londra - ${siteName()}`}</title>
      <Box
        sx={{
          backgroundImage: `url(${Constantes.sitePath}/img/figura-espiral.svg)`,
          backgroundSize: { xs: '250% auto', sm: '200% auto', md: '150% auto' },
          backgroundRepeat: 'repeat-y',
          backgroundPosition: 'top',
        }}
      >
        <AppBarHideInicio
          perfilEntidad={perfilEntidad || undefined}
          altoNavBar={altoNavBar}
          strollTop={strollTop}
        />

        <BotonFlotantePortal
          size={xs ? 'medium' : 'large'}
          accionBoton={handleFabClick}
          esInicio={esInicio}
          margin={xs ? 10 : 50}
        />

        <Box height={`${altoNavBar}px`} />

        {portal && (
          <>
            <Box ref={seccionBienvenidoRef}>
              <PortalPrincipal
                altoNavBar={altoNavBar}
                data={portal.principal}
                cards={portal.cards}
                sigla={perfilEntidad?.sigla}
                theme={theme}
                xs={xs}
              />
            </Box>

            <Box
              ref={seccionInformacionRef}
              sx={{
                width: '100%',
                background: theme.palette.background.paper,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <PortalInformacion data={portal.info} theme={theme} />
            </Box>

            <PortalFlujo
              theme={theme}
              data={portal.flujo}
              bgPrimary={theme.palette.primary.main}
              xs={xs}
            />

            {perfilEntidad?.contactos && (
              <PortalContacto
                data={perfilEntidad?.contactos}
                urlLogo={perfilEntidad?.urlLogo}
                bgPrimary={theme.palette.primary.main}
                theme={theme}
                xs={xs}
              />
            )}

            <PortalPiePagina data={portal.piePagina} theme={theme} />
          </>
        )}
      </Box>
    </>
  )
}

export default PaginaPortal
