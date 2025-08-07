import Typography from '@mui/material/Typography'
import { ReactNode, useEffect, useRef, useState } from 'react'
import { useAlerts, usePermisos, useSession } from '@/hooks'
import { VentanillaCRUDType } from '../types/ventanillasCRUDTypes'
import { useAuth } from '@/context/AuthProvider'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { delay, InterpreteMensajes, siteName } from '@/utils'
import { Constantes, IdRolEnum, IDVentanillaDigital } from '@/config/Constantes'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { ordenFiltrado } from '@/utils/orden'
import { Paginacion } from '@/components/datatable/Paginacion'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { FiltroVentanillas } from './FIltroVentanillas'
import { VistaModalVentanilla } from './ModalVentanillas'
import { optionType } from '@/components/form'
import { MainContainer } from '@/components/containers'
import { AccionItem } from '@/types/hojaRutaTypes'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { Dot } from '@/components/dot/Dot'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { RegionalEstado } from '../../unidades/types/unidadOrganizacionalCRUDType'
import { EstadoOrganismoEnum } from '../../usuarios/types/cargoType'

export default function VentanillasPage() {
  const [ventanillasData, setVentanillasData] = useState<VentanillaCRUDType[]>(
    []
  )
  const [loading, setLoading] = useState<boolean>(false)
  const confirmRef = useRef<ConfirmRef>(null)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const [errorVentanillasData, setErrorVentanillasData] = useState<any>()

  const [modalVentanilla, setModalVentanilla] = useState(false)

  const [ventanillaEdicion, setVentanillaEdicion] = useState<
    VentanillaCRUDType | undefined | null
  >()

  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { esEntidadTipoRegional, rolUsuario, regionalSeleccionada } = useAuth()

  const [filtroVentanilla, setFiltroVentanilla] = useState<string>('')
  const [filtroDireccion, setFiltroDireccion] = useState<string>('')
  const [filtroOrganismo, setFiltroOrganismo] = useState<
    optionType[] | undefined
  >([])
  const [filtroRegional, setFiltroRegional] = useState<
    optionType[] | undefined
  >([])
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const [mostrarFiltroVentanillas, setMostrarFiltroVentanillas] =
    useState(false)
  const { permisos } = usePermisos()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  /// Petición que cambia el estado de un parámetro
  const cambiarEstadoVentanillaPeticion = async (
    ventanilla: VentanillaCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/ventanillas/${ventanilla.id}/${
          ventanilla.estado == 'ACTIVO' ? `inactivacion` : `activacion`
        }`,
        tipo: 'patch',
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })

      await obtenerVentanillasPeticion()
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  /// Criterios de orden
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nombre', nombre: 'Nombre', ordenar: true },
    {
      campo: 'idOrganismo',
      nombre: 'Unidad organizacional',
      ordenar: true,
    },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones', width: '62px' },
  ])

  const armarAccionesVentanilla = (ventanillaData: VentanillaCRUDType) => {
    const acciones: AccionItem[] = []

    if (permisos.update && ventanillaData.estado == 'ACTIVO') {
      acciones.push({
        name: `cambiarEstadoVentanilla-${ventanillaData.id}`,
        label: 'Inactivar ventanilla',
        icono: 'toggle_off',
        onClick: () => {
          if (!ventanillaData) return
          confirmRef.current?.open({
            title: 'Inactivar ventanilla',
            message: (
              <Typography>
                Al inactivar la ventanilla{' '}
                <strong>{ventanillaData.nombre}</strong>, ya no se permitirá el
                registro de solicitudes externas para esta ventanilla. ¿Desea
                continuar?
              </Typography>
            ),
            onAccept: async () => {
              await cambiarEstadoVentanillaPeticion(ventanillaData)
            },
          })
        },
      })
    }

    if (permisos.update && ventanillaData.estado == 'INACTIVO') {
      acciones.push({
        name: `cambiarEstadoVentanilla-${ventanillaData.id}`,
        label: 'Activar ventanilla',
        icono: 'toggle_on',
        onClick: () => {
          confirmRef.current?.open({
            title: 'Activar ventanilla',
            message: (
              <Typography>
                Al activar la ventanilla{' '}
                <strong>{ventanillaData.nombre}</strong>, los usuarios asignados
                a esta ventanilla podrán operar el sistema con normalidad,
                ¿Desea continuar?
              </Typography>
            ),
            onAccept: async () => {
              await cambiarEstadoVentanillaPeticion(ventanillaData)
            },
          })
        },
      })
    }

    if (permisos.update && ventanillaData.id !== IDVentanillaDigital) {
      acciones.push({
        name: `editarVentanillas-${ventanillaData.id}`,
        label: 'Editar ventanilla',
        icono: 'edit',
        onClick: () => {
          editarVentanillaModal(ventanillaData)
        },
      })
    }

    return acciones
  }

  const renderColumnaAcciones = (ventanillaData: VentanillaCRUDType) => {
    const acciones = armarAccionesVentanilla(ventanillaData)
    return (
      <GrupoAcciones
        name={ventanillaData.id}
        acciones={acciones}
        loading={loading}
      />
    )
  }

  const renderColumnaNombre = (ventanillaData: VentanillaCRUDType) => {
    const desactivado = ventanillaData.estado === 'INACTIVO'
    return (
      <Box display={'flex'}>
        <TooltipCustom
          mostrarTooltip={desactivado}
          title={desactivado ? 'Esta ventanilla ha sido inactivada' : undefined}
        >
          <Box>
            <Typography color={desactivado ? 'text.disabled' : 'primary'}>
              {ventanillaData.nombre}
            </Typography>
            <Typography color={desactivado ? 'text.disabled' : 'inherit'}>
              {ventanillaData.direccion || '-'}
            </Typography>
          </Box>
        </TooltipCustom>
      </Box>
    )
  }

  const renderColumnaRegional = (ventanillaData: VentanillaCRUDType) => {
    if (!ventanillaData.regional) {
      return <Typography>-</Typography>
    }
    const desactivadoRegional =
      ventanillaData.regional.estado === RegionalEstado.INACTIVO

    return (
      <Box
        sx={{ color: desactivadoRegional ? theme.palette.text.disabled : {} }}
      >
        {' '}
        <Dot
          variant="regional"
          mensajeTooltip={
            desactivadoRegional ? 'Esta regional ha sido inactivada' : undefined
          }
          color={
            desactivadoRegional
              ? theme.palette.text.disabled
              : ventanillaData.regional.color
          }
          label={ventanillaData.regional.nombre || ''}
        />
      </Box>
    )
  }

  const renderColumnaOrganismo = (ventanillaData: VentanillaCRUDType) => {
    if (!ventanillaData.organismo) {
      return <>-</>
    }

    const desactivadoOrganismo =
      ventanillaData.organismo.estado === EstadoOrganismoEnum.INACTIVO

    return (
      <Box display={'flex'}>
        <TooltipCustom
          mostrarTooltip={desactivadoOrganismo}
          title={
            desactivadoOrganismo
              ? 'Este organismo ha sido inactivado'
              : undefined
          }
        >
          <Typography
            color={desactivadoOrganismo ? 'text.disabled' : 'inherit'}
          >
            {ventanillaData.organismo.nombre || '-'}
          </Typography>
        </TooltipCustom>
      </Box>
    )
  }

  const contenidoTabla: Array<Array<ReactNode>> = ventanillasData.map(
    (ventanillaData, indexRegional) => {
      const regional = renderColumnaRegional(ventanillaData)

      const contenido = [
        renderColumnaNombre(ventanillaData),
        renderColumnaOrganismo(ventanillaData),
        <SelectorEstados
          key={`${ventanillaData.id}-${indexRegional}-estado`}
          estadoActual={ventanillaData.estado}
        />,
        renderColumnaAcciones(ventanillaData),
      ]

      if (esEntidadTipoRegional) {
        contenido.splice(2, 0, regional)
      }
      return contenido
    }
  )

  const obtenerVentanillasPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/ventanillas`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroVentanilla.length == 0 ? {} : { filtro: filtroVentanilla }),
          ...(filtroDireccion.length == 0
            ? {}
            : { direccion: filtroDireccion }),
          ...(filtroOrganismo && filtroOrganismo?.length > 0
            ? {
                idsOrganismoLista: filtroOrganismo.map(
                  (option) => option.value
                ),
              }
            : {}),

          ...(filtroRegional && filtroRegional?.length > 0
            ? { idsRegionalLista: filtroRegional.map((option) => option.value) }
            : {}),
          ...(regionalSeleccionada
            ? { idsRegionalLista: [regionalSeleccionada.value] }
            : {}),
          ...(filtroEstado.length == 0 ? {} : { estado: filtroEstado }),

          ...(ordenFiltrado(ordenCriterios).length == 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriterios).join(','),
              }),
        },
      })
      await delay(500)
      setVentanillasData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorVentanillasData(null)
    } catch (e) {
      setErrorVentanillasData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarVentanillaModal = () => {
    setVentanillaEdicion(undefined)
    setModalVentanilla(true)
  }
  const editarVentanillaModal = (ventanilla: VentanillaCRUDType) => {
    setVentanillaEdicion(ventanilla)
    setModalVentanilla(true)
  }

  const cerrarModalVentanilla = async () => {
    setModalVentanilla(false)
    await delay(500)
    setVentanillaEdicion(undefined)
  }

  useEffect(() => {
    if (esEntidadTipoRegional) {
      // agregamos la columna de la regional
      ordenCriterios.splice(2, 0, {
        campo: 'idRegional',
        nombre: 'Regional',
        ordenar: true,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolUsuario])

  useEffect(() => {
    if (rolUsuario?.idRol !== IdRolEnum.ADMINISTRADOR_ENTIDAD) return

    obtenerVentanillasPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(filtroRegional),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(filtroOrganismo),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(ordenCriterios),
    filtroVentanilla,
    filtroDireccion,
    filtroEstado,
    rolUsuario,
  ])

  useEffect(() => {
    if (!mostrarFiltroVentanillas) {
      setFiltroVentanilla('')
      setFiltroDireccion('')
      setFiltroOrganismo([])
      setFiltroRegional([])
      setFiltroEstado('')
    }
  }, [mostrarFiltroVentanillas])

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
      onClick: () => setMostrarFiltroVentanillas(!mostrarFiltroVentanillas),
      disabled: loading,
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
      disabled: loading,
    })
  }
  if (permisos.read) {
    accionesJson.push({
      tipoAccion: 'tooltip',
      name: 'actualizar',
      icono: 'refresh',
      label: 'Actualizar',
      onClick: obtenerVentanillasPeticion,
      disabled: loading,
    })
  }
  if (permisos.create) {
    accionesJson.push({
      tipoAccion: 'boton',
      name: 'agregar',
      icono: 'add',
      label: 'Agregar',
      onClick: agregarVentanillaModal,
      disabled: loading,
    })
  }

  return (
    <>
      <MainContainer>
        <title>{`Ventanillas - ${siteName()}`}</title>
        <CustomDialog
          isOpen={modalVentanilla}
          handleClose={cerrarModalVentanilla}
          icon={ventanillaEdicion ? 'edit' : 'add'}
          title={ventanillaEdicion ? 'Editar ventanilla' : 'Nueva ventanilla'}
        >
          <VistaModalVentanilla
            ventanilla={ventanillaEdicion}
            accionCorrecta={() => {
              cerrarModalVentanilla().finally()
              obtenerVentanillasPeticion().finally()
            }}
            accionCancelar={cerrarModalVentanilla}
          />
        </CustomDialog>
        <CustomDataTable
          titulo={'Ventanillas'}
          descripcion={
            regionalSeleccionada ? (
              <Dot
                label={regionalSeleccionada.label}
                variant="regional"
                color={regionalSeleccionada.metadata.color}
              />
            ) : (
              'Gestor de ventanillas'
            )
          }
          flexWrap={true}
          accionesJson={accionesJson}
          error={!!errorVentanillasData}
          cargando={loading}
          columnas={ordenCriterios}
          cambioOrdenCriterios={setOrdenCriterios}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroVentanillas && (
              <FiltroVentanillas
                cargando={loading}
                filtroVentanilla={filtroVentanilla}
                filtroDireccion={filtroDireccion}
                filtroIdOrganismo={filtroOrganismo}
                filtroIdRegional={filtroRegional}
                filtroEstado={filtroEstado}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroVentanilla(filtros.nombre)
                  setFiltroDireccion(filtros.direccion)
                  setFiltroOrganismo(filtros.idOrganismo)
                  setFiltroRegional(filtros.idRegional)
                  setFiltroEstado(filtros.estado)
                }}
                accionCerrar={() => ({})}
              />
            )
          }
        />
      </MainContainer>
      <ConfirmDialog ref={confirmRef} />
    </>
  )
}
