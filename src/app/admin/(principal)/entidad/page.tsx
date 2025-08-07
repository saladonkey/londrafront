'use client'
import Box from '@mui/material/Box'
import { Button, useMediaQuery, useTheme } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { delay, siteName } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { MainContainer } from '@/components/containers'
import { useSession } from '@/hooks'
import ProfileBanner from '@/components/profile-banner/ProfileBanner'
import { cambioEntidad } from './ui/entidadTypes'
import { VistaModalEntidad } from './ui/ModalEntidad'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { BackdropVista } from '@/components/progreso/Backdrop'
import { AlertDialog } from '@/components/modales/AlertDialog'
import { TabNavegacion } from '@/components/TabNavegacion/TabNavegacion'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { DatosDeEntidad } from './ui/DatosDeEntidad'
import { ConfiguracionEntidad } from './ui/ConfiguracionEntidad'
import { useAuth } from '@/context/AuthProvider'
import ModalCambioLogoEntidad, {
  ModalAbrirCambioLogo,
} from './ui/ModalCambioLogoEntidad'
import { PortalContactosType } from '@/app/inicio/utils/DatosPaginaInicio'
import { DetalleContactos } from './ui/DetalleContactos'

export default function PerfilPage() {
  const { sesionPeticionDatos } = useSession()
  const { entidad } = useAuth()
  const [tabValue, setTabValue] = useState<number>(0)
  const [entidadData, setEntidadData] = useState<cambioEntidad | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [edicion, setEdicion] = useState<boolean>(false)
  const [modalEntidad, setModalEntidad] = useState(false)
  const [
    mostrarAlertaCreacionReseteoPermisos,
    setMostrarAlertaCreacionReseteoPermisos,
  ] = useState(false)

  const modalRef = useRef<ModalAbrirCambioLogo>(null)

  const obtenerEntidadPeticion = async () => {
    const { esCorrecto, datos } = await sesionPeticionDatos<cambioEntidad>({
      url: `${Constantes.baseUrl}/admin/configuracion-inicial/perfil/entidad`,
      params: {
        pagina: undefined,
        limite: undefined,
      },
    })
    if (!esCorrecto || !datos) return

    setEntidadData(datos)
  }

  const peticionActualizarEntidad = async (data: PortalContactosType) => {
    const { esCorrecto } = await sesionPeticionDatos<cambioEntidad>({
      url: `${Constantes.baseUrl}/admin/configuracion-inicial/entidad/contactos`,
      mostrarMensajeError: true,
      mostrarMensajeExito: true,
      tipo: 'PATCH',
      body: data,
    })
    return esCorrecto
  }

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const confirmarCreacionReseteoReseteoPermisosDerivacion = () => {
    setMostrarAlertaCreacionReseteoPermisos(true)
  }

  const aceptarAlertaCreacionReseteoPermisosDerivacion = () => {
    setMostrarAlertaCreacionReseteoPermisos(false)
    ejecutarCreacionReseteoPermisosDerivacion()
  }

  const cancelarAlertaCreacionReseteoPermisosDerivacion = async () => {
    setMostrarAlertaCreacionReseteoPermisos(false)
    await delay(500)
  }

  const ejecutarCreacionReseteoPermisosDerivacion = async () => {
    setLoading(true)
    await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/permisos-derivacion/iniciar`,
      tipo: 'get',
      mostrarMensajeExito: true,
    })
    setLoading(false)
  }

  const cerrarModalEntidad = () => {
    setModalEntidad(false)
  }

  const abrirModalLogoEntidad = () => {
    if (modalRef.current) {
      modalRef.current.abrirModalLogo()
    }
  }

  useEffect(() => {
    async function init() {
      await obtenerEntidadPeticion()
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const accionCorrectaEditar = async (data: PortalContactosType) => {
    await delay(500)
    const accionEditar = await peticionActualizarEntidad(data)
    if (accionEditar) await obtenerEntidadPeticion()
    return accionEditar
  }

  return (
    <MainContainer>
      <title>{`Entidad - ${siteName()}`}</title>
      <BackdropVista
        color={'inherit'}
        titulo={'Creando permisos iniciales'}
        cargando={loading}
      />
      <AlertDialog
        isOpen={mostrarAlertaCreacionReseteoPermisos}
        titulo={<TooltipOverflow textVariant="h6" text={'Alerta'} />}
        texto={
          '¿Está seguro de crear y/o restablecer los permisos de derivación? Si presiona el botón Aceptar, entonces se borraran todos los permisos registrados y se establecerán los permisos por defecto.'
        }
      >
        <Button onClick={cancelarAlertaCreacionReseteoPermisosDerivacion}>
          Cancelar
        </Button>
        <Button onClick={aceptarAlertaCreacionReseteoPermisosDerivacion}>
          Aceptar
        </Button>
      </AlertDialog>
      <Box width={'100%'}>
        <ProfileBanner
          tituloPrincipal={entidad.sigla}
          tituloSecundario={xs ? '' : entidad.nombre}
          icono="apartment"
          imagenSrc={entidadData?.urlLogo ?? undefined}
          editarImagen={true}
          accion={abrirModalLogoEntidad}
          tituloEditar={'Editar logo entidad'}
        />
        <Box py={2}>
          <TabNavegacion
            ocultarIconos
            itemSeleccionado={tabValue}
            onChange={(tabIndex) => {
              setTabValue(tabIndex)
              return Promise.resolve(true)
            }}
            items={[
              { label: 'Datos de la entidad' },
              { label: 'Configuración' },
              { label: 'Contactos' },
            ]}
          />
        </Box>
      </Box>
      {entidadData && (
        <CustomDialog
          isOpen={modalEntidad}
          handleClose={cerrarModalEntidad}
          title={'Cambiar tipo de organización '}
        >
          <VistaModalEntidad
            entidad={entidadData}
            accionCorrecta={() => {
              cerrarModalEntidad()
              obtenerEntidadPeticion().finally()
            }}
            accionCancelar={cerrarModalEntidad}
          />
        </CustomDialog>
      )}

      {entidadData && (
        <ModalCambioLogoEntidad
          urlLogo={entidadData.urlLogo}
          nombreLogoActual={entidadData.logo}
          obtenerEntidadPeticion={obtenerEntidadPeticion}
          ref={modalRef}
        />
      )}

      {tabValue === 0 && entidadData && (
        <DatosDeEntidad
          nombreRegional={entidadData?.nombre}
          sigla={entidadData?.sigla}
          tipoInstancia={entidadData?.tipoInstancia}
        />
      )}
      {tabValue === 1 && (
        <ConfiguracionEntidad
          loading={loading}
          restablecer={confirmarCreacionReseteoReseteoPermisosDerivacion}
          setModalEntidad={setModalEntidad}
        />
      )}

      {tabValue === 2 && (
        <DetalleContactos
          edicion={edicion}
          setEdicion={setEdicion}
          data={entidadData?.contactos}
          urlLogo={entidadData?.urlLogo}
          accionCorrectaEditar={accionCorrectaEditar}
        />
      )}
    </MainContainer>
  )
}
