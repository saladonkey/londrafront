'use client'
import React, {
  useState,
  useEffect,
  useRef,
  createContext,
  useContext,
  ReactNode,
  useCallback,
} from 'react'
import LinearProgress from '@mui/material/LinearProgress'
import { useTheme } from '@mui/material/styles'
import { usePathname, useRouter } from 'next/navigation'
import { BackdropVista } from '../progreso/Backdrop'
import { delay } from '@/utils'

interface ProgresoLinealPaginaContextProps {
  cambiarDeRuta: (url: string) => void
  loadingPagina: (url: string, titulo?: string) => void
}

const ProgresoLinealPaginaContext =
  createContext<ProgresoLinealPaginaContextProps>({
    cambiarDeRuta: () => {},
    loadingPagina: () => {},
  })

const NProgressBar = ({ progress }: { progress: number }) => {
  const theme = useTheme()
  return (
    <LinearProgress
      value={progress}
      variant={'determinate'}
      sx={{
        height: '3px',
        position: 'fixed',
        width: '100%',
        top: 0,
        left: 0,
        zIndex: theme.zIndex.drawer + 2,
        background: 'transparent',
      }}
    />
  )
}

const useProgreso = () => {
  const [progress, setProgress] = useState(0)
  const [mostrarBarraProgreso, setMostrarBarraProgreso] = useState(false)
  const mostrarProgresoRef = useRef(false)

  const cargaProgreso = useCallback(async () => {
    setMostrarBarraProgreso(true)
    setProgress(0)
    let progreso = 0
    while (progreso < 96) {
      if (!mostrarProgresoRef.current) {
        setProgress(100)
        await delay(500)
        setMostrarBarraProgreso(false) // Aquí se utiliza para ocultar la barra
        break
      }
      progreso +=
        progreso < 50 ? 0.7 : progreso < 75 ? 0.5 : progreso < 85 ? 0.2 : 0.1
      setProgress(progreso)
      await delay(200)
    }
  }, [])

  return {
    progress,
    mostrarBarraProgreso,
    setMostrarBarraProgreso,
    cargaProgreso,
    mostrarProgresoRef,
  }
}

export const ProgresoLinealPaginaProvider = ({
  children,
}: {
  children: ReactNode
}) => {
  const { progress, mostrarBarraProgreso, cargaProgreso, mostrarProgresoRef } =
    useProgreso()
  const [cargandoPagina, setCargandoPagina] = useState(false)
  const [tituloCargando, setTituloCargando] = useState('')

  const pathname = usePathname()
  const router = useRouter()
  const theme = useTheme()

  const cambiarDeRuta = useCallback(
    (url: string) => {
      if (pathname !== url) {
        mostrarProgresoRef.current = true
        cargaProgreso()
        setTimeout(() => router.push(url), 200)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pathname, router, cargaProgreso]
  )

  const loadingPagina = useCallback(
    (url: string, titulo?: string) => {
      if (pathname !== url) {
        setTituloCargando(titulo || 'Cargando página')
        setCargandoPagina(true)
      }
    },
    [pathname]
  )

  useEffect(() => {
    mostrarProgresoRef.current = false
    setCargandoPagina(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return (
    <ProgresoLinealPaginaContext.Provider
      value={{ cambiarDeRuta, loadingPagina }}
    >
      {mostrarBarraProgreso && <NProgressBar progress={progress} />}
      {cargandoPagina && (
        <BackdropVista
          color={'inherit'}
          titulo={tituloCargando}
          cargando={cargandoPagina}
          zIndex={theme.zIndex.drawer + 2}
        />
      )}
      {children}
    </ProgresoLinealPaginaContext.Provider>
  )
}

export const useProgresoLinealPagina = () =>
  useContext(ProgresoLinealPaginaContext)
