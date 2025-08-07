import Typography from '@mui/material/Typography'
import React, { ReactNode, useEffect, useRef, useState } from 'react'
import { useAlerts, usePermisos, useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { delay, InterpreteMensajes } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { ordenFiltrado } from '@/utils/orden'
import { Paginacion } from '@/components/datatable/Paginacion'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { optionType } from '@/components/form'
import { CargoCRUDType } from '../types/cargosCRUDTypes'
import { VistaModalCargo } from '../ui/ModalCargos'
import { FiltroCargos } from '../ui/FiltroCargos'
import {
  CrearEditarUnidadOrganizacionalType,
  OrganismoEstado,
  RegionalEstado,
} from '@/app/admin/(administracion)/unidades/types/unidadOrganizacionalCRUDType'
import { AccionItem } from '@/types/hojaRutaTypes'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { Dot } from '@/components/dot/Dot'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'

export interface CargosPageProps {
  mostrarFiltroOrganismo: boolean
  mostrarFiltroRegional: boolean
  mostrarCardsEnTabla?: boolean
  flexDirectionColumn?: boolean
  organismo?: CrearEditarUnidadOrganizacionalType | null
  mensajeSinRegistros?: string
}

export const TablaCargos = ({
  mostrarFiltroOrganismo = true,
  mostrarFiltroRegional = true,
  mostrarCardsEnTabla = false,
  flexDirectionColumn = false,
  organismo,
  mensajeSinRegistros,
}: CargosPageProps) => {
  const [cargosData, setCargosData] = useState<CargoCRUDType[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const confirmRef = useRef<ConfirmRef>(null)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const [errorCargosData, setErrorCargosData] = useState<any>()

  const [modalCargo, setModalCargo] = useState(false)

  const [cargoEdicion, setCargoEdicion] = useState<
    CargoCRUDType | undefined | null
  >()

  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { esEntidadTipoRegional, regionalSeleccionada } = useAuth()

  const [filtroCargo, setFiltroCargo] = useState<string>('')
  const [filtroNumeroAsignacion, setFiltroNumeroAsignacion] =
    useState<string>('')
  const [filtroTipo, setFiltroTipo] = useState<string>('')
  const [filtroModalidad, setFiltroModalidad] = useState<string>('')
  const [filtroOrganismo, setFiltroOrganismo] = useState<
    optionType[] | undefined
  >([])
  const [filtroRegional, setFiltroRegional] = useState<
    optionType[] | undefined
  >([])
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const [mostrarFiltroCargos, setMostrarFiltroCargos] = useState(false)
  const { permisos } = usePermisos()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  /// Petición que cambia el estado de un parámetro
  const cambiarEstadoCargoPeticion = async (cargo: CargoCRUDType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/cargos/${cargo.id}/${
          cargo.estado == 'ACTIVO' ? `inactivacion` : `activacion`
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta estado cargo: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })

      await obtenerCargosPeticion()
    } catch (e) {
      imprimir(`Error estado cargo`, e)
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
    { campo: 'modalidad', nombre: 'Modalidad', ordenar: true },
    { campo: 'numeroAsignacion', nombre: 'Nro. Asignación', ordenar: true },

    {
      campo: 'organismo',
      nombre: 'Organismo',
      ordenar: true,
    },
    ...(esEntidadTipoRegional
      ? [{ campo: 'regional', nombre: 'Regional', ordenar: true }]
      : []),
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones' },
  ])

  const TipoModalidad = [
    {
      key: 'A_PLAZO_FIJO',
      label: 'A plazo fijo',
    },
    {
      key: 'CONDICIONAL_EVENTUAL',
      label: 'Condicional o eventual',
    },
    {
      key: 'POR_REALIZACION_SERVICIO',
      label: 'Por realización de Servicio',
    },
    {
      key: 'POR_TEMPORADA',
      label: 'Por temporada',
    },
    {
      key: 'TIEMPO_INDEFINIDO',
      label: 'Tiempo indefinido',
    },
  ]

  function obtenerLabelDeModalidad(modalidad: string): string | undefined {
    const tipoModalidad = TipoModalidad.find((tipo) => tipo.key === modalidad)
    return tipoModalidad ? tipoModalidad.label : undefined
  }

  const renderColumnaNombre = (cargo: CargoCRUDType) => {
    const desactivado = cargo.estado === 'INACTIVO'

    if (desactivado) {
      return (
        <TooltipCustom
          mostrarTooltip={desactivado}
          title={desactivado ? 'Este cargo ha sido inactivado' : undefined}
        >
          <Box>
            <Typography color={desactivado ? 'text.disabled' : 'primary'}>
              {cargo.nombre}
            </Typography>
          </Box>
        </TooltipCustom>
      )
    }

    return (
      <>
        <Typography color={'primary'}>{cargo.nombre}</Typography>
        {cargo.designaciones.map((designacion, designacionIndex) => {
          const estadoAsignacion = designacion.estado
          if (estadoAsignacion !== 'ACTIVO') {
            return (
              <Box key={`designacion-${designacionIndex}`} display={'flex'}>
                <TooltipCustom title={'Esta asignación NO se encuentra ACTIVA'}>
                  <Box>
                    <Typography color={'text.disabled'}>
                      {designacion.nombre}
                      {designacion.tipo === 'INTERINO' ? ' (Interino)' : ''}
                    </Typography>
                  </Box>
                </TooltipCustom>
              </Box>
            )
          }

          return (
            <Box key={`designacion-${designacionIndex}`}>
              <Typography>
                {designacion.nombre}
                {designacion.tipo === 'INTERINO' ? ' (Interino)' : ''}
              </Typography>
            </Box>
          )
        })}
      </>
    )
  }

  const renderColumnaOrganismo = (cargo: CargoCRUDType) => {
    if (!cargo.idOrganismo) {
      return <>-</>
    }

    const desactivadoOrganismo =
      cargo.estadoOrganismo === OrganismoEstado.INACTIVO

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
            {cargo.nombreOrganismo || '-'}
          </Typography>
        </TooltipCustom>
      </Box>
    )
  }

  const renderColumnaModalidad = (cargo: CargoCRUDType) => {
    return <Typography>{obtenerLabelDeModalidad(cargo.modalidad)}</Typography>
  }

  const renderColumnaNroASignacion = (cargo: CargoCRUDType) => {
    return <Typography>{cargo.numeroAsignacion}</Typography>
  }

  const renderColumnaRegional = (cargo: CargoCRUDType) => {
    if (!cargo.idRegional) {
      return <Typography>-</Typography>
    }
    const desactivadoRegional = cargo.estadoRegional === RegionalEstado.INACTIVO

    return (
      <Box
        sx={{ color: desactivadoRegional ? theme.palette.text.disabled : {} }}
      >
        <Dot
          variant="regional"
          mensajeTooltip={
            desactivadoRegional ? 'Esta regional ha sido inactivada' : undefined
          }
          color={
            desactivadoRegional
              ? theme.palette.text.disabled
              : cargo.colorRegional
          }
          label={cargo.nombreRegional || ''}
        />
      </Box>
    )
  }

  const armarAccionesCargo = (cargo: CargoCRUDType) => {
    const acciones: AccionItem[] = []

    if (permisos.update && cargo.estado == 'ACTIVO') {
      acciones.push({
        name: `cambiarEstadoCargo-${cargo.id}`,
        label: 'Inactivar cargo',
        icono: 'toggle_off',
        onClick: () => {
          if (!cargo) return
          confirmRef.current?.open({
            title: 'Inactivar cargo',
            message: (
              <Typography>
                Al inactivar el cargo <strong>{cargo.nombre}</strong>, el
                usuario designado con este cargo no tendrá acceso a las bandejas
                asociadas a la misma. ¿Deseas continuar?
              </Typography>
            ),
            onAccept: async () => {
              await cambiarEstadoCargoPeticion(cargo)
            },
          })
        },
      })
    }

    if (permisos.update && cargo.estado == 'INACTIVO') {
      acciones.push({
        name: `cambiarEstadoCargo-${cargo.id}`,
        label: 'Activar cargo',
        icono: 'toggle_on',
        onClick: () => {
          confirmRef.current?.open({
            title: 'Activar cargo',
            message: (
              <Typography>
                Al activar el cargo <strong>{cargo.nombre}</strong>, el usuario
                designado a este podrá operar el sistema con normalidad, ¿Desea
                continuar?
              </Typography>
            ),
            onAccept: async () => {
              await cambiarEstadoCargoPeticion(cargo)
            },
          })
        },
      })
    }

    if (permisos.update) {
      acciones.push({
        name: `editarCargos-${cargo.id}`,
        label: 'Editar',
        icono: 'edit',
        onClick: () => {
          editarCargoModal(cargo)
        },
      })
    }

    return acciones
  }

  const renderColumnaAcciones = (ventanillaData: CargoCRUDType) => {
    const acciones = armarAccionesCargo(ventanillaData)
    return (
      <GrupoAcciones
        name={ventanillaData.id}
        acciones={acciones}
        loading={loading}
      />
    )
  }

  const contenidoTabla: Array<Array<ReactNode>> = cargosData?.map(
    (cargo, indexRegional) => {
      const regional = renderColumnaRegional(cargo)

      const contenido = [
        renderColumnaNombre(cargo),
        renderColumnaModalidad(cargo),
        renderColumnaNroASignacion(cargo),
        renderColumnaOrganismo(cargo),
        <SelectorEstados
          key={`${cargo.id}-${indexRegional}-estado`}
          estadoActual={cargo.estado}
        />,
        renderColumnaAcciones(cargo),
      ]

      if (esEntidadTipoRegional) {
        contenido.splice(4, 0, regional)
      }

      return contenido
    }
  )

  const obtenerCargosPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/cargos`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroCargo.length == 0 ? {} : { nombre: filtroCargo }),
          ...(filtroNumeroAsignacion.length == 0
            ? {}
            : { numeroAsignacion: filtroNumeroAsignacion }),
          ...(filtroTipo.length == 0 ? {} : { tipo: filtroTipo }),
          ...(filtroModalidad.length == 0 ? {} : { tipo: filtroModalidad }),
          ...(organismo
            ? { idOrganismo: organismo.id }
            : filtroOrganismo && filtroOrganismo.length > 0
              ? {
                  idsOrganismoLista: filtroOrganismo.map(
                    (option) => option.value
                  ),
                }
              : {}),
          ...(filtroRegional && filtroRegional.length > 0
            ? {
                idsRegionalLista: filtroRegional.map((option) => option.value),
              }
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
      setCargosData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorCargosData(null)
    } catch (e) {
      imprimir(`Error al obtener cargos`, e)
      setErrorCargosData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarCargoModal = () => {
    setCargoEdicion(undefined)
    setModalCargo(true)
  }
  const editarCargoModal = (cargo: CargoCRUDType) => {
    setCargoEdicion(cargo)
    setModalCargo(true)
  }

  const cerrarModalCargo = async () => {
    setModalCargo(false)
    await delay(500)
    setCargoEdicion(undefined)
  }

  useEffect(() => {
    if (
      (!organismo && !mostrarCardsEnTabla) ||
      (organismo && mostrarCardsEnTabla)
    ) {
      obtenerCargosPeticion().finally(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    filtroRegional,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    filtroOrganismo,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(ordenCriterios),
    filtroCargo,
    filtroNumeroAsignacion,
    filtroTipo,
    filtroModalidad,
    filtroEstado,
    organismo,
  ])

  useEffect(() => {
    if (!mostrarFiltroCargos) {
      setFiltroCargo('')
      setFiltroNumeroAsignacion('')
      setFiltroTipo('')
      setFiltroModalidad('')
      setFiltroOrganismo([])
      setFiltroRegional([])
      setFiltroEstado('')
    }
  }, [mostrarFiltroCargos])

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
      onClick: () => setMostrarFiltroCargos(!mostrarFiltroCargos),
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
      onClick: obtenerCargosPeticion,
      disabled: loading,
    })
  }

  if (permisos.create) {
    accionesJson.push({
      tipoAccion: 'boton',
      name: 'agregar',
      icono: 'add',
      label: 'Agregar',
      onClick: agregarCargoModal,
      disabled: loading,
    })
  }

  return (
    <>
      <CustomDialog
        isOpen={modalCargo}
        handleClose={cerrarModalCargo}
        icon={cargoEdicion ? 'edit' : 'add'}
        title={cargoEdicion ? 'Editar Cargo' : 'Nuevo Cargo'}
      >
        <VistaModalCargo
          cargo={cargoEdicion}
          organismo={organismo}
          accionCorrecta={() => {
            cerrarModalCargo().finally()
            obtenerCargosPeticion().finally()
          }}
          accionCancelar={cerrarModalCargo}
        />
      </CustomDialog>
      <CustomDataTable
        titulo={`Cargos${organismo ? ` - ${organismo.sigla}` : ''}`}
        descripcion={
          regionalSeleccionada ? (
            <Dot
              label={regionalSeleccionada.label}
              variant="regional"
              color={regionalSeleccionada.metadata.color}
            />
          ) : (
            'Gestor de cargos'
          )
        }
        flexDirectionColumn={flexDirectionColumn}
        flexWrap={true}
        accionesJson={accionesJson}
        error={!!errorCargosData}
        cargando={loading}
        soloCards={mostrarCardsEnTabla}
        columnas={ordenCriterios}
        cambioOrdenCriterios={setOrdenCriterios}
        paginacion={paginacion}
        contenidoTabla={contenidoTabla}
        mensajeSinRegistros={mensajeSinRegistros}
        filtros={
          mostrarFiltroCargos && (
            <FiltroCargos
              cargando={loading}
              mostrarFiltroOrganismo={mostrarFiltroOrganismo}
              mostrarFiltroRegional={mostrarFiltroRegional}
              filtroCargo={filtroCargo}
              filtroNumeroAsignacion={filtroNumeroAsignacion}
              filtroTipo={filtroTipo}
              filtroModalidad={filtroModalidad}
              filtroIdOrganismo={filtroOrganismo}
              filtroIdRegional={filtroRegional}
              filtroEstado={filtroEstado}
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroCargo(filtros.nombre)
                setFiltroNumeroAsignacion(filtros.numeroAsignacion)
                setFiltroTipo(filtros.tipo)
                setFiltroModalidad(filtros.modalidad)
                setFiltroOrganismo(filtros.idOrganismo)
                setFiltroRegional(filtros.idRegional)
                setFiltroEstado(filtros.estado)
              }}
              accionCerrar={() => {
                imprimir(`👀 cerrar`)
              }}
            />
          )
        }
      />
      <ConfirmDialog ref={confirmRef} />
    </>
  )
}
