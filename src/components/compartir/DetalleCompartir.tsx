import { Box, Button, Slide, Theme, Typography } from '@mui/material'
import ProgresoLineal from '../progreso/ProgresoLineal'
import { Icono } from '../Icono'
import { useAuth } from '@/context/AuthProvider'
import {
  CompartirType,
  ConfiguracionCompartirType,
  ParamTipoCompartir,
} from '@/types/compartirTypes'
import { BotonPermisosCompartir } from './permisos-compartir/BotonPermisosCompartir'

import { UsuariosCompartidos } from './usuarios-compartidos/UsuariosCompartidos'
import { useCompartir } from '@/context/CompartirProvider'
import { useEffect, useRef, useState } from 'react'
import { FormPermisosCompartir } from './permisos-compartir/FormPermisosCompartir'
import { TituloModalCompartirType } from './ModalCompartir'
import { ConfirmDialogV3 } from '../modales/ConfirmDialogV3'
import {
  FormUsuariosCompartidos,
  FormUsuariosCompartidosRef,
} from './usuarios-compartidos/FormUsuariosCompartidos'
import { SkeletonDetalleCompartir } from './titulo-compartir/SkeletonDetalleCompartir'

type Props = {
  idDocHR: string
  theme: Theme
  tipo: ParamTipoCompartir
  accionCancelar: () => void
  actualizarTituloModal: (data?: TituloModalCompartirType) => void
}

export type DatosDialogoType = {
  tipoDialogo?: 'remover-todo' | 'remover-usuario' | 'detalle'
  titulo: string
  idDocHR: string
  tipo: ParamTipoCompartir
  mensaje: React.ReactNode
  mostrar?: boolean
  idUsuario?: string
  rowIndex?: number
}

export const DetalleCompartir = ({
  idDocHR,
  theme,
  tipo,
  accionCancelar,
  actualizarTituloModal,
}: Props) => {
  const { usuario, cargoSeleccionado } = useAuth()
  const {
    consultaObtenerDetalleCompartido,
    accionActualizarPermisosCompartir,
  } = useCompartir()
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>()

  const [data, setData] = useState<CompartirType | null | undefined>(null)
  const [mostrarCompartir, setMostrarCompartir] = useState<boolean>()
  const [dataDialogo, setDataDialogo] = useState<DatosDialogoType | null>(null)

  const formRef = useRef<FormUsuariosCompartidosRef>(null)

  const accionActualizarPermisos = async (data: ConfiguracionCompartirType) => {
    setLoading(true)
    const esCorrecto = await accionActualizarPermisosCompartir(
      data,
      idDocHR,
      tipo
    )
    if (esCorrecto) {
      await actualizarDetalleCompartido()
    }
    setLoading(false)
    actualizarTituloModal()
    setMostrarCompartir(false)
  }

  const MostrarSliderPermisos = (value: boolean) => {
    setMostrarCompartir(value)
    actualizarTituloModal({
      titulo: 'Permisos de Compartir',
      icono: 'settings',
      descripcion: '',
    })
  }

  const mostrarDialogoDejarCompartir = (data: DatosDialogoType) => {
    setDataDialogo(data)
    actualizarTituloModal({
      titulo: data.titulo,
      icono: data.tipoDialogo === 'detalle' ? 'person2' : 'warning',
      descripcion: '',
    })
  }

  const cerrarDialogoDejarCompartir = () => {
    if (dataDialogo) {
      actualizarTituloModal()
      setDataDialogo(null)
    }
  }

  const accionCorrectaDialogo = async () => {
    if (!formRef.current || !dataDialogo) return
    const { tipoDialogo, rowIndex, idDocHR, idUsuario, tipo } = dataDialogo
    if (tipoDialogo === 'remover-todo') {
      const esCorrecto = await formRef.current.accionCorrectaDejarDeCompartir()
      if (esCorrecto) cerrarDialogoDejarCompartir()
    }

    if (
      tipoDialogo === 'remover-usuario' &&
      rowIndex !== undefined &&
      rowIndex !== null &&
      idUsuario
    ) {
      const esCorrecto = await formRef.current.accionEliminarUsuarioCompartir({
        idDocHR,
        idUsuario,
        tipo,
      })
      if (esCorrecto) cerrarDialogoDejarCompartir()
    }
  }
  const actualizarDetalleCompartido = async () => {
    setLoading(true)
    const { data, mensajeError } = await consultaObtenerDetalleCompartido(
      idDocHR,
      tipo,
      cargoSeleccionado
    )
    if (!data) setError(mensajeError)
    setData(data)
    setLoading(false)
  }

  useEffect(() => {
    actualizarDetalleCompartido()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const obtenerAltura = () => {
    if (mostrarCompartir) {
      return { xs: '100%', sm: '380px' }
    }
    switch (dataDialogo?.tipoDialogo) {
      case 'detalle':
        return { xs: '100%', sm: '520px' }
      case 'remover-todo':
      case 'remover-usuario':
        return { xs: '100%', sm: '200px' }
      default:
        return '100%'
    }
  }

  if (!data) {
    return <SkeletonDetalleCompartir loading={loading} error={error} />
  }

  return (
    <Box
      sx={{
        height: obtenerAltura(),
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        maxHeight: '100%',
        display: 'flex',
      }}
    >
      <Slide direction="right" in={!mostrarCompartir && !dataDialogo?.mostrar}>
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto',
            position: 'relative',
          }}
        >
          <Box
            sx={{
              py: 2,
              flexGrow: 1,
              overflow: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <FormUsuariosCompartidos
              ref={formRef}
              idDocHR={idDocHR}
              data={data}
              theme={theme}
              tipo={tipo}
              loading={loading}
              setLoading={setLoading}
              setDataDialogo={mostrarDialogoDejarCompartir}
              actualizarDetalleCompartido={actualizarDetalleCompartido}
            />

            <UsuariosCompartidos
              theme={theme}
              participantes={data.participantes}
              idUsuario={usuario?.id}
            />
          </Box>

          <ProgresoLineal mostrar={loading} />
          <Box
            sx={{
              display: 'flex',
              flexShrink: 0,
              borderTop: `1px solid ${theme.palette.divider}`,
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              ml: 1,
            }}
          >
            {data.esPropietario ? (
              <BotonPermisosCompartir
                loading={loading}
                setMostrarCompartir={MostrarSliderPermisos}
              />
            ) : (
              <Box />
            )}

            <Box display={'flex'}>
              <Button
                id={`cancelar-compartir`}
                variant={'outlined'}
                disabled={loading}
                sx={{ mr: 1, my: 1 }}
                size={'small'}
                onClick={accionCancelar}
                startIcon={<Icono color="inherit">close</Icono>}
              >
                <Typography noWrap>CERRAR</Typography>
              </Button>
            </Box>
          </Box>
        </Box>
      </Slide>

      <Slide direction="left" in={mostrarCompartir} mountOnEnter unmountOnExit>
        <Box
          sx={{
            position: 'absolute',
            height: '100%',
            top: 0,
          }}
        >
          <FormPermisosCompartir
            accionCancelar={() => {
              setMostrarCompartir(false)
              actualizarTituloModal()
            }}
            accionActualizarPermisos={accionActualizarPermisos}
            data={data.configuracionCompartir}
            loading={loading}
            theme={theme}
          />
        </Box>
      </Slide>

      <Slide
        direction="left"
        in={dataDialogo?.mostrar}
        mountOnEnter
        unmountOnExit
      >
        <Box
          sx={{
            position: 'absolute',
            height: '100%',
            width: '100%',
            top: 0,
          }}
        >
          <ConfirmDialogV3
            theme={theme}
            loading={loading}
            mensaje={dataDialogo?.mensaje}
            ocultarAccionCorrecta={dataDialogo?.tipoDialogo === 'detalle'}
            accionCancelar={cerrarDialogoDejarCompartir}
            accionCorrecta={accionCorrectaDialogo}
          />
        </Box>
      </Slide>
    </Box>
  )
}
