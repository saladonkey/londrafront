'use client'
import Typography from '@mui/material/Typography'
import { ReactNode, useEffect, useRef, useState } from 'react'
import { useAlerts, usePermisos, useSession } from '@/hooks'
import { GestorType, RegionalCRUDType } from './types/regionalesCRUDTypes'
import { Box, Grid, Switch, useMediaQuery, useTheme } from '@mui/material'
import { delay, InterpreteMensajes, siteName } from '@/utils'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { ordenFiltrado } from '@/utils/orden'
import { Paginacion } from '@/components/datatable/Paginacion'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { FiltroRegionales } from './ui/FiltroRegionales'
import { VistaModalRegional } from './ui'
import { MainContainer } from '@/components/containers'
import { AccionItem } from '@/types/hojaRutaTypes'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { Dot } from '@/components/dot/Dot'

export default function RegionalesPage() {
  const [regionalesData, setRegionalesData] = useState<RegionalCRUDType[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  const confirmRef = useRef<ConfirmRef>(null)

  // Hook para mostrar alertas
  const { Alerta } = useAlerts()
  const [errorRegionalesData, setErrorRegionalesData] = useState<any>()

  const [modalRegional, setModalRegional] = useState(false)

  const [regionalEdicion, setRegionalEdicion] = useState<
    RegionalCRUDType | undefined | null
  >()

  // Variables de páginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const { sesionPeticion } = useSession()
  const { permisos } = usePermisos()

  const [filtroRegional, setFiltroRegional] = useState<string>('')
  const [filtroSigla, setFiltroSigla] = useState<string>('')
  const [filtroEstadoGestor, setFiltroEstadoGestor] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')

  const [mostrarFiltroRegionales, setMostrarFiltroRegionales] = useState(false)

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const editarEstadoGestorRegionalModal = async (gestor: GestorType) => {
    await cambiarEstadoGestorPeticion(gestor)
  }

  /// Petición que cambia el estado de un parámetro
  const cambiarEstadoRegionalPeticion = async (regional: RegionalCRUDType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/regional/${regional.id}/${
          regional.estado == 'ACTIVO' ? `inactivacion` : `activacion`
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta estado regional: ${respuesta}`)
      Alerta({
        mensaje: `${regional.estado == 'ACTIVO' ? 'Se inactivó a la regional exitosamente' : 'Se activó a la regional exitosamente'}`,
        variant: 'success',
      })
      await obtenerRegionalesPeticion()
    } catch (e) {
      imprimir(`Error estado regional`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  /// Petición que cambia el estado de un parámetro
  const cambiarEstadoGestorPeticion = async (gestor: GestorType) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/gestor-correspondencia/${gestor.id}/${
          gestor.estado == 'ACTIVO' ? `inactivacion` : `activacion`
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta estado regional: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenerRegionalesPeticion()
    } catch (e) {
      imprimir(`Error estado regional`, e)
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
    { campo: 'sigla', nombre: 'Sigla', ordenar: true },
    {
      campo: 'estadoGestor',
      nombre: '¿Tiene gestor correspondencia?',
      ordenar: true,
    },
    {
      campo: 'estadoGestorSalida',
      nombre: '¿Tiene gestor de salida?',
      ordenar: false,
    },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones', width: '62px' },
  ])
  const renderColumnaSigla = (row: RegionalCRUDType) => {
    return <Typography>{row.sigla}</Typography>
  }

  const armarAccionesRegional = (regionalData: RegionalCRUDType) => {
    const acciones: AccionItem[] = []

    if (permisos.update && regionalData.estado == 'ACTIVO') {
      acciones.push({
        name: `cambiarEstadoRegional-${regionalData.id}`,
        label: 'Inactivar regional',
        icono: 'toggle_off',
        onClick: () => {
          if (!regionalData) return
          confirmRef.current?.open({
            title: 'Inactivar regional',
            message: (
              <Typography>
                Al inactivar la regional <strong>{regionalData.nombre}</strong>,
                ya no se permitirá el ingreso de los usuarios de las unidades
                organizacionales asociados a esta regional. ¿Desea continuar?
              </Typography>
            ),
            onAccept: async () => {
              await cambiarEstadoRegionalPeticion(regionalData)
            },
          })
        },
      })
    }

    if (permisos.update && regionalData.estado == 'INACTIVO') {
      acciones.push({
        name: `editarEstadoRegional-${regionalData.id}`,
        label: 'Activar regional',
        icono: 'toggle_on',
        onClick: () => {
          confirmRef.current?.open({
            title: 'Activar regional',
            message: (
              <Typography>
                Al activar la regional <strong>{regionalData.nombre}</strong>,
                los usuarios de organismos dependientes de esta regional podrán
                operar el sistema con normalidad, ¿Desea continuar?
              </Typography>
            ),
            onAccept: async () => {
              await cambiarEstadoRegionalPeticion(regionalData)
            },
          })
        },
      })
    }

    if (permisos.update) {
      acciones.push({
        name: `editarRegionales-${regionalData.id}`,
        label: 'Editar regional',
        icono: 'edit',
        onClick: () => {
          imprimir(`Editaremos`, regionalData)
          editarRegionalModal(regionalData)
        },
      })
    }

    return acciones
  }

  const renderColumnaNombre = (regionalData: RegionalCRUDType) => {
    const desactivado = regionalData.estado === 'INACTIVO'
    return (
      <Box sx={{ color: desactivado ? theme.palette.text.disabled : {} }}>
        <Dot
          color={desactivado ? theme.palette.text.disabled : regionalData.color}
          variant="regional"
          label={regionalData.nombre}
          mensajeTooltip={
            desactivado ? 'Esta regional ha sido inactivada' : undefined
          }
        />
      </Box>
    )
  }

  const renderColumnaAcciones = (regionalData: RegionalCRUDType) => {
    const acciones = armarAccionesRegional(regionalData)
    return (
      <GrupoAcciones
        name={regionalData.id}
        acciones={acciones}
        loading={loading}
      />
    )
  }

  const renderColumnaGestor = (gestor: GestorType) => {
    return (
      <Box display={'flex'} flexDirection={'row'} alignItems={'center'}>
        {permisos.update && (
          <Switch
            id="gestorCorrespondencia"
            disabled={loading}
            checked={gestor.estado == 'ACTIVO'}
            onChange={async () => await editarEstadoGestorRegionalModal(gestor)}
            color="primary"
          />
        )}
        {gestor.estado == 'ACTIVO' ? (
          <Typography variant="body1">Si</Typography>
        ) : (
          <Typography variant="body1">No</Typography>
        )}
      </Box>
    )
  }

  const contenidoTabla: Array<Array<ReactNode>> = regionalesData.map(
    (regionalData, indexRegional) => [
      renderColumnaNombre(regionalData),
      renderColumnaSigla(regionalData),
      <Grid
        key={`${regionalData.id}-${indexRegional}-estadoGestor`}
        container
        direction="row"
      >
        {regionalData &&
          regionalData.gestorCorrespondencia &&
          renderColumnaGestor(regionalData.gestorCorrespondencia)}
      </Grid>,
      <Grid
        key={`${regionalData.id}-${indexRegional}-estadoGestorSalida`}
        container
        direction="row"
      >
        {regionalData &&
          regionalData.gestorCorrespondencia &&
          renderColumnaGestor(regionalData.gestorSalida)}
      </Grid>,
      <SelectorEstados
        key={`${regionalData.id}-${indexRegional}-estado`}
        estadoActual={regionalData.estado}
      />,
      renderColumnaAcciones(regionalData),
    ]
  )

  const obtenerRegionalesPeticion = async () => {
    try {
      setLoading(true)

      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/regional`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroRegional.length == 0 ? {} : { filtro: filtroRegional }),
          ...(filtroSigla.length == 0 ? {} : { sigla: filtroSigla }),
          ...(filtroEstadoGestor.length == 0
            ? {}
            : { estadoGestor: filtroEstadoGestor }),
          ...(filtroEstado.length == 0 ? {} : { estado: filtroEstado }),

          ...(ordenFiltrado(ordenCriterios).length == 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriterios).join(','),
              }),
        },
      })
      await delay(500)
      setRegionalesData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
      setErrorRegionalesData(null)
    } catch (e) {
      imprimir(`Error al obtener regionales`, e)
      setErrorRegionalesData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const agregarRegionalModal = () => {
    setRegionalEdicion(undefined)
    setModalRegional(true)
  }

  const editarRegionalModal = (regional: RegionalCRUDType) => {
    setRegionalEdicion(regional)
    setModalRegional(true)
  }

  const cerrarModalRegional = async () => {
    setModalRegional(false)
    await delay(500)
    setRegionalEdicion(undefined)
  }

  useEffect(() => {
    obtenerRegionalesPeticion().finally(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(ordenCriterios),
    filtroRegional,
    filtroSigla,
    filtroEstadoGestor,
    filtroEstado,
  ])

  useEffect(() => {
    if (!mostrarFiltroRegionales) {
      setFiltroRegional('')
      setFiltroSigla('')
      setFiltroEstadoGestor('')
      setFiltroEstado('')
    }
  }, [mostrarFiltroRegionales])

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

  const armarAccionesTabla = () => {
    const accionesJson: AccionItem[] = []
    if (permisos.read) {
      accionesJson.push({
        tipoAccion: 'tooltip',
        name: 'filtrar',
        icono: 'search',
        label: 'Filtrar',
        onClick: () => setMostrarFiltroRegionales(!mostrarFiltroRegionales),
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
      })
    }

    if (permisos.read) {
      accionesJson.push({
        tipoAccion: 'tooltip',
        name: 'actualizar',
        icono: 'refresh',
        label: 'Actualizar',
        onClick: obtenerRegionalesPeticion,
      })
    }

    if (permisos.create) {
      accionesJson.push({
        tipoAccion: 'boton',
        name: 'agregar',
        icono: 'add',
        label: 'Agregar',
        onClick: agregarRegionalModal,
      })
    }

    return accionesJson
  }

  return (
    <>
      <MainContainer>
        <title>{`Regionales - ${siteName()}`}</title>
        <CustomDialog
          isOpen={modalRegional}
          handleClose={cerrarModalRegional}
          icon={regionalEdicion ? 'edit' : 'add'}
          title={regionalEdicion ? 'Editar regional' : 'Nueva regional'}
        >
          <VistaModalRegional
            regionalesData={regionalesData}
            regional={regionalEdicion}
            accionCorrecta={() => {
              cerrarModalRegional().finally()
              obtenerRegionalesPeticion().finally()
            }}
            accionCancelar={cerrarModalRegional}
          />
        </CustomDialog>
        <CustomDataTable
          titulo={'Regionales'}
          descripcion="Gestor de regionales"
          accionesJson={armarAccionesTabla()}
          flexWrap={true}
          error={!!errorRegionalesData}
          cargando={loading}
          columnas={ordenCriterios}
          cambioOrdenCriterios={setOrdenCriterios}
          paginacion={paginacion}
          contenidoTabla={contenidoTabla}
          filtros={
            mostrarFiltroRegionales && (
              <FiltroRegionales
                cargando={loading}
                filtroRegional={filtroRegional}
                filtroSigla={filtroSigla}
                filtroEstadoGestor={filtroEstadoGestor}
                filtroEstado={filtroEstado}
                accionCorrecta={(filtros) => {
                  setPagina(1)
                  setLimite(10)
                  setFiltroRegional(filtros.nombre)
                  setFiltroSigla(filtros.sigla)
                  setFiltroEstadoGestor(filtros.estadoGestor)
                  setFiltroEstado(filtros.estado)
                }}
                accionCerrar={() => {
                  imprimir(`👀 cerrar`)
                }}
              />
            )
          }
        />
      </MainContainer>
      <ConfirmDialog ref={confirmRef} />
    </>
  )
}
