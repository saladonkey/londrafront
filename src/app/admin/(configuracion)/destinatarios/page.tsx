'use client'
import Typography from '@mui/material/Typography'
import { ReactNode, useEffect, useState } from 'react'
import { useAlerts, usePermisos, useSession } from '@/hooks'
import { Box, Button, Chip, Grid, useMediaQuery, useTheme } from '@mui/material'
import { delay, InterpreteMensajes, siteName, titleCase } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { ordenFiltrado } from '@/utils/orden'
import { Paginacion } from '@/components/datatable/Paginacion'
import { AlertDialog } from '@/components/modales/AlertDialog'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { VistaModalDestinatario } from './ui'
import { MainContainer } from '@/components/containers'
import { DestinatarioCRUDType } from './types/destinatariosCRUDTypes'
import { optionType } from '@/components/form'
import { FiltroDestinatarios } from './ui/FiltroDestinatarios'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { AccionItem } from '@/types/hojaRutaTypes'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { TipoPersonaEnum } from '../../(correspondencia)/(ventanilla)/recepcionar/ui/formulario-solicitud-fisica'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { ListarParametrosItemType } from '../../(correspondencia)/(ventanilla)/recepcionar/types'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { LaptopChromebook, Print } from '@mui/icons-material'

const formatearTipoEntidadDestinatario = (tipo: string | null): string => {
  switch (tipo) {
    case TipoPersonaEnum.ENTIDAD_PRIVADA:
      return 'Entidad Privada/Otros'
    case TipoPersonaEnum.ENTIDAD_PUBLICA:
      return 'Entidad Pública'
    case TipoPersonaEnum.PERSONA_NATURAL:
      return 'Persona Natural'
    case null:
    default:
      return 'Entidad Pública'
  }
}

export default function DestinatariosPage() {
  const [destinatariosData, setDestinatariosData] = useState<
    DestinatarioCRUDType[]
  >([])
  const [loading, setLoading] = useState<boolean>(true)
  const [loadingSincronizar, setLoadingSincronizar] = useState<boolean>(false)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const [errorDestinatariosData, setErrorDestinatariosData] = useState<any>()

  const [modalDestinatario, setModalDestinatario] = useState(false)

  /// Indicador para mostrar una vista de alerta de cambio de estado
  const [mostrarAlertaEstadoDestinatario, setMostrarAlertaEstadoDestinatario] =
    useState(false)

  const [destinatarioEdicion, setDestinatarioEdicion] = useState<
    DestinatarioCRUDType | undefined | null
  >()

  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  //Alert Dialog eliminar
  const [
    mostrarAlertaEliminarDestinatario,
    setMostrarAlertaEliminarDestinatario,
  ] = useState<boolean>(false)

  const [destinatarioEliminar, setDestinatarioEliminar] =
    useState<DestinatarioCRUDType | null>()

  const { sesionPeticion, sesionPeticionDatos } = useSession()

  const [filtroDestinatario, setFiltroDestinatario] = useState<string>('')
  const [filtroEntidad, setFiltroEntidad] = useState<optionType[] | undefined>(
    []
  )
  const [filtroCargo, setFiltroCargo] = useState<string>('')
  const [filtroDireccion, setFiltroDireccion] = useState<string>('')
  const [filtroTipoPersona, setFiltroTipoPersona] = useState<
    optionType[] | undefined
  >([])

  const [mostrarFiltroDestinatarios, setMostrarFiltroDestinatarios] =
    useState(false)
  const { permisos } = usePermisos()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [parametros, setParametros] = useState<optionType[]>([])

  const listarParametros = async () => {
    const { esCorrecto, datos } = await sesionPeticionDatos<
      ListarParametrosItemType[]
    >({
      url: `${Constantes.baseUrl}/parametros/SOLICITANTE/listado`,
    })
    await delay(500)
    if (!esCorrecto || !datos) {
      return
    }
    const parametrosNuevo: Array<optionType> = datos
      .filter((item) =>
        [
          TipoPersonaEnum.ENTIDAD_PRIVADA,
          TipoPersonaEnum.ENTIDAD_PUBLICA,
          TipoPersonaEnum.PERSONA_NATURAL,
        ].includes(item.codigo as TipoPersonaEnum)
      )
      .map((item) => ({
        key: item.codigo,
        value: item.codigo,
        label:
          item.codigo === TipoPersonaEnum.ENTIDAD_PRIVADA
            ? 'Entidad Privada/Otro'
            : item.nombre,
      }))
    setParametros(parametrosNuevo)
    return parametrosNuevo
  }

  /// Método que muestra alerta de cambio de estado

  const editarEstadoDestinatarioModal = (
    destinatario: DestinatarioCRUDType
  ) => {
    setDestinatarioEdicion(destinatario) // para mostrar datos de modal en la alerta
    setMostrarAlertaEstadoDestinatario(true) // para mostrar alerta de parametro
  }

  const cancelarAlertaEstadoDestinatario = async () => {
    setMostrarAlertaEstadoDestinatario(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
    setDestinatarioEdicion(null)
  }

  // Cancelar la alerta eliminar
  const cancelarAlertaEliminarDestinatario = async () => {
    setMostrarAlertaEliminarDestinatario(false)
    await delay(500) // para no mostrar undefined mientras el modal se cierra
    setDestinatarioEliminar(null)
  }

  // eliminar el destinatario de la base de datos
  const aceptarAlertaEliminarDestinatario = async () => {
    setMostrarAlertaEliminarDestinatario(false)
    if (destinatarioEliminar) {
      await eliminarDestinatarioPeticion(destinatarioEliminar)
    }
  }

  /// Método que oculta la alerta de cambio de estado y procede
  const aceptarAlertaEstadoDestinatario = async () => {
    setMostrarAlertaEstadoDestinatario(false)
    if (destinatarioEdicion) {
      await cambiarEstadoDestinatarioPeticion(destinatarioEdicion)
    }
    setDestinatarioEdicion(null)
  }

  /// Petición que cambia el estado de un parámetro
  const cambiarEstadoDestinatarioPeticion = async (
    destinatario: DestinatarioCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/destinatarios/${destinatario.id}/${
          destinatario.estado == 'ACTIVO' ? `inactivacion` : `activacion`
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta estado destinatario: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerDestinatariosPeticion()
    } catch (e) {
      imprimir(`Error estado destinatario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  // Peticion que elimina al destinario
  const eliminarDestinatarioPeticion = async (
    destinario: DestinatarioCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        tipo: 'delete',
        url: `${Constantes.baseUrl}/admin/destinatarios/${destinario.id}`,
      })
      imprimir(`respuesta eliminar destinatario: ${respuesta}`)
      Alerta({ mensaje: InterpreteMensajes(respuesta), variant: 'success' })
      await obtenerDestinatariosPeticion()
    } catch (error) {
      imprimir('Error eliminar destinatario', error)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const sincronizarDestinatarioPeticion = async () => {
    try {
      setLoadingSincronizar(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/destinatarios/sincronizar`,
        tipo: 'patch',
      })
      imprimir(`respuesta sincronizar destinatario: ${respuesta}`)
      Alerta({ mensaje: InterpreteMensajes(respuesta), variant: 'success' })
      return true
    } catch (e) {
      imprimir(`Error sincronizar destinatario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      return false
    } finally {
      setLoadingSincronizar(false)
    }
  }

  /// Criterios de orden
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nombre', nombre: 'Nombre', ordenar: true },
    { campo: 'idEntidadGobBo', nombre: 'Entidad', ordenar: true },
    { campo: 'cargo', nombre: 'Cargo', ordenar: true },
    { campo: 'direccion', nombre: 'Dirección', ordenar: true },
    {
      campo: 'habilitadoEnNido',
      nombre: 'Tipo de envío',
      ordenar: true,
    },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const contenidoTabla: Array<Array<ReactNode>> = destinatariosData.map(
    (items, index) => [
      <Box key={`${items.id}-${index}-nombre`}>
        <Typography variant={'body2'}>{`${items.nombre}`}</Typography>
        {items.tipo === TipoPersonaEnum.PERSONA_NATURAL && (
          <TextoTruncado
            text={formatearTipoEntidadDestinatario(items.tipo)}
            variant={'caption'}
            color={'text.secondary'}
            icono={'person2'}
            contenidoLineas={1}
            flexDirectionColum={true}
            iconoTooltip={'person2'}
            label={'Entidad'}
          />
        )}
      </Box>,
      <Box key={`${items.id}-${index}-entidad`}>
        {items.nombreEntidad ? (
          <>
            <Typography
              variant={'body2'}
            >{`${items.nombreEntidad}`}</Typography>
            <TextoTruncado
              text={formatearTipoEntidadDestinatario(items.tipo)}
              variant={'caption'}
              color={'text.secondary'}
              icono={'apartment'}
              contenidoLineas={1}
              flexDirectionColum={true}
              iconoTooltip={'apartment'}
              label={'Entidad'}
            />
          </>
        ) : (
          <>-</>
        )}
      </Box>,
      <Typography key={`${items.id}-${index}-cargo`} variant={'body2'}>
        {items.cargo || '-'}
      </Typography>,
      <Typography key={`${items.id}-${index}-direccion`} variant={'body2'}>
        {items.direccion || '-'}
      </Typography>,
      <TooltipCustom
        key={`${items.id}-${index}-habilitadoEnNido`}
        title={
          items.habilitadoEnNido
            ? 'Se puede enviar documentos de manera digital'
            : 'Solo se puede enviar documentos de manera física'
        }
      >
        <Box display="flex" flexDirection="column" gap={0.5}>
          <Chip
            label="Impreso"
            icon={<Print fontSize="small" />}
            color="default"
            sx={{ minWidth: 100 }}
          />
          {items.idEntidadGobBo !== null && items.habilitadoEnNido && (
            <Chip
              label="Digital"
              icon={<LaptopChromebook fontSize="small" />}
              color="primary"
              sx={{ minWidth: 100 }}
            />
          )}
        </Box>
      </TooltipCustom>,

      <SelectorEstados
        key={`${items.id}-${index}-estado`}
        estadoActual={items.estado}
      />,

      <Grid key={`${items.id}-${index}-acciones`}>
        {permisos.update && (
          <IconoTooltip
            id={`cambiarEstadoDestinatario-${items.id}`}
            titulo={items.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
            color={items.estado == 'ACTIVO' ? 'success' : 'error'}
            accion={() => {
              editarEstadoDestinatarioModal(items)
            }}
            desactivado={
              loading || loadingSincronizar || items.estado == 'PENDIENTE'
            }
            icono={items.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
            name={
              items.estado == 'ACTIVO'
                ? 'Inactivar Destinatario'
                : 'Activar Destinatario'
            }
          />
        )}

        {permisos.update && (
          <IconoTooltip
            id={`editarDestinatarios-${items.id}`}
            name={'Destinatarios'}
            titulo={'Editar'}
            color={'secondary'}
            accion={() => {
              imprimir(`Editaremos`, items)
              editarDestinatarioModal(items)
            }}
            icono={'edit'}
            desactivado={loading || loadingSincronizar}
          />
        )}
        {permisos.delete && (
          <IconoTooltip
            id={`eliminarDestinatarios-${items.id}`}
            name={'Destinatarios'}
            titulo={'Eliminar'}
            color={'error'}
            accion={() => {
              imprimir(`Eliminaremos`, items)
              eliminarDestinatarioAlerta(items)
            }}
            icono={'delete'}
            desactivado={loading || loadingSincronizar}
          />
        )}
      </Grid>,
    ]
  )

  const obtenerDestinatariosPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/destinatarios`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroDestinatario.length == 0
            ? {}
            : { filtro: filtroDestinatario }),
          ...(filtroEntidad && filtroEntidad?.length > 0
            ? {
                idsEntidadLista: filtroEntidad.map((x) => x.value),
              }
            : {}),
          ...(filtroCargo.length == 0 ? {} : { cargo: filtroCargo }),
          ...(filtroDireccion.length == 0
            ? {}
            : { direccion: filtroDireccion }),
          ...(ordenFiltrado(ordenCriterios).length == 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriterios).join(','),
              }),
          ...(filtroTipoPersona && filtroTipoPersona?.length > 0
            ? {
                idsTipoPersonaLista: filtroTipoPersona.map((x) => x.value),
              }
            : {}),
        },
      })
      await delay(500)
      setDestinatariosData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorDestinatariosData(null)
    } catch (e) {
      imprimir(`Error al obtener destinatarios`, e)
      setErrorDestinatariosData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarDestinatarioModal = () => {
    setDestinatarioEdicion(undefined)
    setModalDestinatario(true)
  }
  const editarDestinatarioModal = (destinatario: DestinatarioCRUDType) => {
    setDestinatarioEdicion(destinatario)
    setModalDestinatario(true)
  }

  const eliminarDestinatarioAlerta = (destinatario: DestinatarioCRUDType) => {
    setDestinatarioEliminar(destinatario)
    setMostrarAlertaEliminarDestinatario(true)
  }

  const cerrarModalDestinatario = async () => {
    setModalDestinatario(false)
    await delay(500)
    setDestinatarioEdicion(undefined)
  }

  useEffect(() => {
    obtenerDestinatariosPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(ordenCriterios),
    filtroDestinatario,
    filtroCargo,
    filtroDireccion,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(filtroEntidad),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(filtroTipoPersona),
  ])

  useEffect(() => {
    if (!mostrarFiltroDestinatarios) {
      setFiltroDestinatario('')
      setFiltroEntidad([])
      setFiltroCargo('')
      setFiltroDireccion('')
      setFiltroTipoPersona([])
    }
  }, [mostrarFiltroDestinatarios])

  const paginacion = (
    <Paginacion
      pagina={pagina}
      limite={limite}
      total={total}
      cambioPagina={setPagina}
      cambioLimite={setLimite}
      cambiarPaginaUnoAlCambiarLimite
    />
  )

  /// Acciones para data table
  const accionesJson: AccionItem[] = []
  if (permisos.read) {
    accionesJson.push({
      tipoAccion: 'tooltip',
      name: 'filtrar',
      icono: 'search',
      label: 'Filtrar',
      onClick: () => setMostrarFiltroDestinatarios(!mostrarFiltroDestinatarios),
      disabled: loading || loadingSincronizar,
    })
  }

  if (xs && permisos.read) {
    accionesJson.push({
      tipoAccion: 'ordenacion',
      name: 'ordenar',
      icono: 'sort',
      label: 'Ordenar',
      itemsOrdenacion: ordenCriterios,
      onSelectItemOrdenacion: setOrdenCriterios,
      disabled: loading || loadingSincronizar,
    })
  }

  if (permisos.read) {
    accionesJson.push({
      tipoAccion: 'tooltip',
      name: 'actualizar',
      icono: 'refresh',
      label: 'Actualizar',
      onClick: obtenerDestinatariosPeticion,
      disabled: loading || loadingSincronizar,
    })
  }

  if (permisos.create) {
    accionesJson.push({
      tipoAccion: 'boton_loading',
      name: 'sincronizar',
      icono: 'sync_alt',
      variant: 'outlined',
      label: loadingSincronizar ? 'Sincronizando...' : 'Sincronizar',
      onClick: async () => {
        const success = await sincronizarDestinatarioPeticion()
        if (success) await obtenerDestinatariosPeticion()
      },
      disabled: loading || loadingSincronizar,
      loading: loadingSincronizar,
    })
  }

  if (permisos.create) {
    accionesJson.push({
      tipoAccion: 'boton',
      name: 'agregar',
      icono: 'add',
      label: 'Agregar',
      onClick: agregarDestinatarioModal,
      disabled: loading || loadingSincronizar,
    })
  }

  useEffect(() => {
    listarParametros().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <MainContainer>
      <title>{`Destinatarios - ${siteName()}`}</title>
      <AlertDialog
        isOpen={mostrarAlertaEstadoDestinatario}
        titulo={
          <TooltipOverflow
            textVariant="h6"
            text={`${
              destinatarioEdicion?.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'
            } Destinatario: ${titleCase(destinatarioEdicion?.nombre ?? '')}`}
          />
        }
        texto={`Al ${
          destinatarioEdicion?.estado == 'ACTIVO' ? 'inactivar no' : 'activar'
        } podrá derivar correspondencia a dicho destinatario ¿Desea continuar?`}
      >
        <Button onClick={cancelarAlertaEstadoDestinatario}>CANCELAR</Button>
        <Button onClick={aceptarAlertaEstadoDestinatario}>SI, CONTINUAR</Button>
      </AlertDialog>

      <AlertDialog
        isOpen={mostrarAlertaEliminarDestinatario}
        titulo={
          <TooltipOverflow
            textVariant="h6"
            text={`Eliminar Destinatario: ${destinatarioEliminar?.nombre}`}
          />
        }
        texto={`¿Estas seguro de eliminar al destinatario "${destinatarioEliminar?.nombre}"?`}
      >
        <Button onClick={cancelarAlertaEliminarDestinatario}>CANCELAR</Button>
        <Button onClick={aceptarAlertaEliminarDestinatario}>
          SI, CONTINUAR
        </Button>
      </AlertDialog>

      <CustomDialog
        isOpen={modalDestinatario}
        handleClose={cerrarModalDestinatario}
        title={
          destinatarioEdicion ? 'Editar destinatario' : 'Nuevo Destinatario'
        }
      >
        <VistaModalDestinatario
          destinatario={destinatarioEdicion}
          parametros={parametros}
          accionCorrecta={() => {
            cerrarModalDestinatario().finally()
            obtenerDestinatariosPeticion().finally()
          }}
          accionCancelar={cerrarModalDestinatario}
        />
      </CustomDialog>
      <CustomDataTable
        titulo={'Destinatarios'}
        descripcion="Gestor de destinatarios"
        flexWrap={true}
        accionesJson={accionesJson}
        error={!!errorDestinatariosData}
        cargando={loading}
        columnas={ordenCriterios}
        cambioOrdenCriterios={setOrdenCriterios}
        paginacion={paginacion}
        contenidoTabla={contenidoTabla}
        filtros={
          mostrarFiltroDestinatarios && (
            <FiltroDestinatarios
              parametros={parametros}
              cargando={loading}
              filtroDestinatario={filtroDestinatario}
              filtroEntidad={filtroEntidad}
              filtroCargo={filtroCargo}
              filtroDireccion={filtroDireccion}
              filtroTipoPersona={filtroTipoPersona}
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroDestinatario(filtros.nombre)
                setFiltroEntidad(filtros.entidad)
                setFiltroCargo(filtros.cargo)
                setFiltroDireccion(filtros.direccion)
                setFiltroTipoPersona(filtros.tipoPersona)
              }}
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
            />
          )
        }
      />
    </MainContainer>
  )
}
