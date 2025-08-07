import React, { useEffect, useState } from 'react'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos.css'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos-componentes.css'
import { InterpreteMensajes, delay } from '@/utils'
import { useAlerts, useSession } from '@/hooks'
import { Constantes, MENSAJE_HOJA_RUTA_SIN_CITE } from '@/config/Constantes'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import {
  Box,
  CircularProgress,
  Grid,
  Slide,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  documentoItem,
  eventoItem,
  hojaRuta,
  itemSeguimientoHojaRuta,
} from '@/types/seguimientoHojaRutaType'
import { VistaSeguimientoHojaRuta } from './seguimientoHojaRuta'
import CardDetalleHojaRuta from './cardDetalleHojaRuta'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { useAuth } from '@/context/AuthProvider'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { ModalFlujoDocumento } from '../../(funcionario)/documentos/ui/seguimiento/ModalFlujoDocumento'

type SeguimientoHojaRutaResponse = Array<{
  git: string
  id: string
  nombre: string
  titulo: string
  proveido: string
  eventos: eventoItem[]
  documentos: documentoItem[]
  hojaRuta: hojaRuta
  hojaRutaPadre: hojaRuta | null
  hojaRutaAgrupada: hojaRuta | null
  estado?: string
  fechaAtencion?: string
  idDerivacionPadre?: string
  srcFoto?: string
  tipoParticipante?: string
  genero?: string | null
}>

type SeguimientoHojaRutaRespuesta = {
  hojaRuta: hojaRuta
  seguimiento: SeguimientoHojaRutaResponse
}

type PropsSeguimiento = {
  idHojaRuta: string
  mostrarTitulo: boolean
  esModal?: boolean
  abrirModal: boolean
  cerrarSeguimientoHR: () => void
}

export const TabSeguimientoHojaRuta = ({
  idHojaRuta,
  mostrarTitulo = false,
  esModal = true,
  abrirModal = false,
  cerrarSeguimientoHR,
}: PropsSeguimiento) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { cargoSeleccionado } = useAuth()
  const { Alerta } = useAlerts()
  const { sesionPeticionDatos } = useSession()
  const [items, setItems] = useState<itemSeguimientoHojaRuta[]>([])
  const [itemDetalle, setItemDetalle] = useState<itemSeguimientoHojaRuta>()
  const [detalleHojaRuta, setDetalleHojaRuta] = useState<hojaRuta>()
  const [colorDetalle, setColorDetalle] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(true)
  const [mostrarDetalle, setMostrarDetalle] = useState(false)
  const [reverse, setReverse] = useState<boolean>(false)
  const [pantallaCompleta, setPantallaCompleta] = useState<boolean>(false)
  const [itemSeleccionado, setItemSeleccionado] = useState<{
    idHojaRuta: string
    color: string
  }>({
    idHojaRuta: '',
    color: '',
  })

  // SEGUIMIENTO DOCUMENTO DENTRO DE UNA HOJA DE RUTA
  const [modalAccion, setModalAccion] = useState(false)
  const [timeOutSlide, setTimeOutSlide] = useState<number>(0)

  const [documentoSeleccionado, setDocumentoSeleccionado] = useState<{
    idDocumento: string
    cite: string
  } | null>(null)

  const consultaCargarSeguimiento = async (idHojaRuta: string) => {
    try {
      setLoading(true)
      const { esCorrecto, datos } =
        await sesionPeticionDatos<SeguimientoHojaRutaRespuesta>({
          url: `${Constantes.baseUrl}/seguimiento/hojas-ruta/${idHojaRuta}`,
          params: {
            realizarAccionComo: cargoSeleccionado,
          },
        })
      if (!esCorrecto || !datos) {
        return
      }
      let respuestaKeys = Object.keys(datos.seguimiento ?? [])
      let itemsKeys = respuestaKeys.map((dta) => {
        const key = dta as keyof typeof datos.seguimiento
        return datos.seguimiento[key]
      })
      if (datos.hojaRuta) {
        setDetalleHojaRuta(datos.hojaRuta)
      }

      setItems(itemsKeys as itemSeguimientoHojaRuta[])
      await delay(800)
    } catch (error) {
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const mostrarFlujoDocumento = (idDocumento: string, cite: string) => {
    setDocumentoSeleccionado({
      idDocumento: idDocumento,
      cite: cite,
    })
    setModalAccion(true)
  }

  const cerrarSlideFlujoDocumento = () => {
    setModalAccion(false)
    setDocumentoSeleccionado(null)
  }

  const asignarDatos = (
    visible: boolean,
    detalle: itemSeguimientoHojaRuta | undefined,
    color: string
  ) => {
    setMostrarDetalle(visible)
    setItemDetalle(detalle)
    setColorDetalle(color)
    setItemSeleccionado({
      idHojaRuta: detalle?.id || '',
      color: color || '',
    })
  }

  const cerrarDetalle = async () => {
    setMostrarDetalle(false)
    await delay(300)
    asignarDatos(false, undefined, '')
  }

  useEffect(() => {
    const init = async () => {
      await consultaCargarSeguimiento(idHojaRuta)
      setTimeOutSlide(400)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idHojaRuta])

  const vistaSeguimientoHojaRuta = !loading ? (
    <Box
      sx={{
        position: 'relative',
        backgroundColor: `${theme.palette.background.paper}`,
        flex: '1',
        display: 'flex',
        overflow: 'hidden',
        boxShadow: '0px 2px 7px rgba(0, 0, 0, 0.3)',
        height: '100%',
        width: '100%',
        minHeight: pantallaCompleta ? '100%' : '400px',
      }}
    >
      <Grid
        container
        sx={{
          display: 'flex',
          flex: '1',
        }}
      >
        <VistaSeguimientoHojaRuta
          asuntoHojaRuta={detalleHojaRuta?.asunto || ''}
          datosSeguiminto={items}
          actualizarSeguimiento={async () => {
            asignarDatos(false, undefined, '')
            await consultaCargarSeguimiento(idHojaRuta)
          }}
          acccionReverce={() => {
            setReverse(!reverse)
            asignarDatos(false, undefined, '')
          }}
          accionCancelar={() => {}}
          expand={false}
          bandeja
          verPanel
          returnDetalle={async (item, colorSeleccinado) => {
            setMostrarDetalle(false)
            await delay(200)
            asignarDatos(false, undefined, '')
            asignarDatos(true, item, colorSeleccinado)
            setMostrarDetalle(true)
          }}
          itemSeleccionado={itemSeleccionado}
          maximizarPantalla={async () => {
            setPantallaCompleta(!pantallaCompleta)
            asignarDatos(false, undefined, '')
            setLoading(true)
            await delay(500)
            setLoading(false)
          }}
          pantallaCompleta={pantallaCompleta}
        />
      </Grid>

      <CardDetalleHojaRuta
        mostrarDetalle={mostrarDetalle}
        cerrarDetalle={cerrarDetalle}
        itemDetalle={itemDetalle}
        colorDetalle={colorDetalle}
        reverse={reverse}
        abrirSlideFlujoDocumento={mostrarFlujoDocumento}
      />
    </Box>
  ) : (
    <Box
      sx={{
        position: 'relative',
        backgroundColor: `${theme.palette.background.paper}`,
        flex: '1',
        display: 'flex',
        overflow: 'hidden',
        boxShadow: '0px 2px 7px rgba(0, 0, 0, 0.3)',
        alignItems: 'center',
        alignContent: 'center',
        minHeight: pantallaCompleta ? '100%' : '400px',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignContent: 'center',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <CircularProgress color="inherit" size={20} />
        <Typography>Cargando...</Typography>
      </Box>
    </Box>
  )

  const render = () => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: esModal
          ? {
              xs: `calc(100vh - ${esModal ? '80px' : '50px'})`,
              sm: 'calc(100vh - 150px)',
            }
          : '100%',
      }}
    >
      {mostrarTitulo && (
        <TituloTabla
          loading={loading}
          mostrarVolverAtras
          tituloPrincipal={
            detalleHojaRuta?.cite
              ? `Cite: ${detalleHojaRuta.cite}`
              : 'Módulo de seguimiento'
          }
          tituloSecundario={`Seguimiento de Solicitud`}
        />
      )}

      {!pantallaCompleta && vistaSeguimientoHojaRuta}
    </Box>
  )

  return (
    <>
      {!esModal ? (
        <>{render()}</>
      ) : (
        <CustomDialog
          title={
            detalleHojaRuta?.cite
              ? `Seguimiento hoja de ruta`
              : 'Módulo de seguimiento'
          }
          reactSubtitle={
            <>
              <CiteCustom
                maxWidth={'280px'}
                tipo={'hojaRuta'}
                cite={detalleHojaRuta?.cite || MENSAJE_HOJA_RUTA_SIN_CITE}
                citePadre={detalleHojaRuta?.citeHojaRutaPadre}
                tieneBorde={true}
                tipoCopia={'chip'}
                color={theme.palette.mode === 'light' ? 'inherit' : undefined}
                colorBorder={
                  theme.palette.mode === 'light' ? '#fff' : undefined
                }
                bgColorIconoCopiar={'inherit'}
              />
            </>
          }
          icon={
            xs
              ? undefined
              : documentoSeleccionado?.cite
                ? 'assignment'
                : 'topic'
          }
          handleClose={() => {
            setDocumentoSeleccionado(null)
            setModalAccion(false)
            setTimeOutSlide(0)
            asignarDatos(false, undefined, '')
            cerrarSeguimientoHR && cerrarSeguimientoHR()
          }}
          isOpen={abrirModal}
          maxWidth={'lg'}
          fullScreen={pantallaCompleta}
        >
          <Box
            sx={{
              width: '100%',
              height: '100%',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: modalAccion ? 'none' : 'block',
                transition: 'opacity 0.5s',
                opacity: modalAccion ? 0 : 1,
              }}
            >
              <Slide in={!modalAccion} timeout={timeOutSlide} direction="right">
                <Box width={'100%'} height={'100%'}>
                  {!documentoSeleccionado && vistaSeguimientoHojaRuta}
                </Box>
              </Slide>
            </Box>
            <Box
              sx={{
                width: '100%',
                height: '100%',
                display: modalAccion ? 'block' : 'none',
                transition: 'opacity 0.5s',
                opacity: modalAccion ? 1 : 0,
              }}
            >
              <Slide in={modalAccion} timeout={timeOutSlide} direction="left">
                <Box
                  sx={{
                    width: '100%',
                    height: pantallaCompleta
                      ? '100%'
                      : {
                          xs: `calc(100vh - 80px)`,
                          sm: 'calc(100vh - 150px)',
                        },
                    bgcolor: theme.palette.background.default,
                  }}
                >
                  {documentoSeleccionado && (
                    <ModalFlujoDocumento
                      tieneBotonVolver={true}
                      cerrarSlideFlujoDocumento={cerrarSlideFlujoDocumento}
                      idDocumento={documentoSeleccionado.idDocumento}
                    />
                  )}
                </Box>
              </Slide>
            </Box>
          </Box>
        </CustomDialog>
      )}
    </>
  )
}
