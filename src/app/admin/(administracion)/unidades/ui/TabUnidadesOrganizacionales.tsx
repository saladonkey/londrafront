'use client'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material'
import React, { ReactNode, useEffect, useRef, useState } from 'react'
import {
  CrearEditarUnidadOrganizacionalType,
  RegionalEstado,
  UnidadOrganizacionalCRUDType,
} from '../types/unidadOrganizacionalCRUDType'
import { imprimir } from '@/utils/imprimir'
import { useAuth } from '@/context/AuthProvider'
import { useSearchParams } from 'next/navigation'
import { useAlerts, usePermisos, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes, delay } from '@/utils'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { VistaModalUnidadOrganizacional } from './ModalUnidadOrganizacional'
import { ordenFiltrado } from '@/utils/orden'
import { optionType } from '@/components/form'
import { MainContainer } from '@/components/containers'
import { TablaOrganismos } from './organismos/tabla'
import { nodoType } from '@/components/baseTree/base-tree-types'
import { VistaOrganigrama } from './organismos/vista-organigrama'
import { TabNavegacion } from '@/components/TabNavegacion/TabNavegacion'
import { RegionalItem } from '@/components/baseTree/MapInteraction'
import { AccionItem } from '@/types/hojaRutaTypes'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { Dot } from '@/components/dot/Dot'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'

type RegionalItemResponse = {
  id: string
  nombre: string
  color: string
  nombrecompleto: string
  estado: RegionalEstado
}

export const TabUnidadesOrganizacionales = () => {
  const { esEntidadTipoRegional, rolUsuario, regionalSeleccionada } = useAuth()
  const { sesionPeticion, sesionPeticionDatos } = useSession()
  const { Alerta } = useAlerts()
  const confirmRef = useRef<ConfirmRef>(null)

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [regionales, setRegionales] = useState<RegionalItem[]>([])

  /// Indicador de error en una petición
  const [errorData, setErrorData] = useState<any>()
  const [loading, setLoading] = useState<boolean>(true)
  const [unidadesOrganizacionalesData, setUnidadesOrganizacionalesData] =
    useState<UnidadOrganizacionalCRUDType[]>([])

  // Variables de paginado
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  // FILTROS
  const [mostrarFiltro, setMostrarFiltro] = useState<boolean>(false)
  const [filtroNombre, setFiltroNombre] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [filtroRegional, setFiltroRegional] = useState<
    optionType[] | undefined
  >([])

  const [dependencias, setDependencias] = useState<nodoType>()

  // CRUD
  const [organismoEdicion, setOrganismoEdicion] = useState<
    CrearEditarUnidadOrganizacionalType | undefined | null
  >()
  const [modalOrganismo, setModalOrganismo] = useState<boolean>(false)
  const [mostrarUnidades, setMostrarUnidades] = useState<string>('ACTIVO')

  const obtenterUnidadesPeticion = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama`,
        params: {
          pagina: pagina,
          limite: limite,
          ocultarPadre: true,
          ...(filtroNombre.length == 0 ? {} : { filtro: filtroNombre }),
          ...(filtroEstado.length == 0 ? {} : { estado: filtroEstado }),
          ...(filtroRegional && filtroRegional?.length > 0
            ? { idsRegionalLista: filtroRegional.map((option) => option.value) }
            : {}),
          ...(ordenFiltrado(ordenCriterios).length == 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriterios).join(','),
              }),
          ...(regionalSeleccionada
            ? { idsRegionalLista: [regionalSeleccionada.value] }
            : {}),
        },
      })
      await delay(500)
      setUnidadesOrganizacionalesData(respuesta?.datos?.filas)
      setTotal(respuesta?.datos?.total)
      setErrorData(null)
    } catch (e) {
      imprimir(`Error al obtener el directorio`, e)
      setErrorData(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const resaltarRegionalSeleccionada = (nodo: nodoType) => {
    if (!regionalSeleccionada) return
    if (nodo.idRegional !== regionalSeleccionada.value) {
      nodo.color =
        theme.palette.mode === 'dark'
          ? theme.palette.grey[900]
          : theme.palette.background.default
    }
    if (!nodo.dependencias) return
    for (const nodoHijo of nodo.dependencias) {
      resaltarRegionalSeleccionada(nodoHijo)
    }
  }

  const resaltarInfoRegional = (datos: RegionalItemResponse[]) => {
    if (!regionalSeleccionada) return
    datos.forEach((item) => {
      if (item.id !== regionalSeleccionada.value) {
        item.color =
          theme.palette.mode === 'dark'
            ? theme.palette.grey[900]
            : theme.palette.background.default
      }
    })
  }

  const obtenerOrganigrama = async (preload: boolean) => {
    try {
      setLoading(preload)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama/vista`,
      })
      //imprimir('datos = ', JSON.stringify(respuesta, null, 2))
      if (regionalSeleccionada) resaltarRegionalSeleccionada(respuesta?.datos)
      setDependencias(respuesta?.datos || {})
    } catch (e) {
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const consultaObtenerRegionales = async () => {
    const { esCorrecto, datos } = await sesionPeticionDatos<
      RegionalItemResponse[]
    >({
      url: `${Constantes.baseUrl}/admin/regional/listar/truncar-nombre`,
    })
    if (!esCorrecto || !datos) return
    resaltarInfoRegional(datos)
    setRegionales(
      datos.map((item) => ({
        nombre: item.nombre,
        color: item.color,
        nombreCompleto: item.nombrecompleto,
        estado: item.estado,
      }))
    )
  }

  useEffect(() => {
    if (esEntidadTipoRegional) {
      consultaObtenerRegionales()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { permisos } = usePermisos()

  /// Criterios de orden
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'nombre', nombre: 'Nombre', ordenar: true },
    { campo: 'sigla', nombre: 'Sigla', ordenar: true },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: 'acciones', nombre: 'Acciones', width: '62px' },
  ])

  const searchParams = useSearchParams()
  const [tabIndex, setTabIndex] = React.useState(0)

  const renderColumnaSigla = (row: UnidadOrganizacionalCRUDType) => {
    return <Typography>{row.sigla}</Typography>
  }

  const handleInactivarOrganismo = (
    organismo: UnidadOrganizacionalCRUDType
  ) => {
    if (!organismo) return
    confirmRef.current?.open({
      title: 'Inactivar organismo',
      message: (
        <Typography>
          Al inactivar al organismo <strong>{organismo.nombre}</strong>, ya no
          se permitirá el ingreso de los usuarios que forman parte de este.
          ¿Desea continuar?
        </Typography>
      ),
      onAccept: async () => {
        await cambiarEstadoOrganismoPeticion(organismo)
        obtenerOrganigrama(false).finally()
        setMostrarUnidades('ACTIVO')
      },
    })
  }

  const handleActivarOrganismo = (organismo: UnidadOrganizacionalCRUDType) => {
    confirmRef.current?.open({
      title: 'Activar organismo',
      message: (
        <Typography>
          Al activar al organismo <strong>{organismo.nombre}</strong>, los
          usuarios que forman parte de este podrán operar el sistema con
          normalidad, ¿Desea continuar?
        </Typography>
      ),
      onAccept: async () => {
        await cambiarEstadoOrganismoPeticion(organismo)
        obtenerOrganigrama(false).finally()
        setMostrarUnidades('ACTIVO')
      },
    })
  }

  const armarAccionesOrganismo = (organismo: UnidadOrganizacionalCRUDType) => {
    const acciones: AccionItem[] = []

    if (permisos.update && organismo.estado == 'ACTIVO') {
      acciones.push({
        name: `editarEstadoUnidad-${organismo.id}`,
        label: 'Inactivar Organismo',
        icono: 'toggle_off',
        onClick: () => handleInactivarOrganismo(organismo),
      })
    }

    if (permisos.update && organismo.estado == 'INACTIVO') {
      acciones.push({
        name: `editarEstadoUnidad-${organismo.id}`,
        label: 'Activar organismo',
        icono: 'toggle_on',
        onClick: () => handleActivarOrganismo(organismo),
      })
    }

    if (permisos.update) {
      acciones.push({
        name: `editarOrganismo-${organismo.id}`,
        label: 'Editar organismo',
        icono: 'edit',
        onClick: () => {
          editarOrganismoModal(organismo)
        },
      })
    }

    return acciones
  }

  const renderColumnaAcciones = (
    organismoData: UnidadOrganizacionalCRUDType
  ) => {
    const acciones = armarAccionesOrganismo(organismoData)
    return (
      <GrupoAcciones
        name={organismoData.id}
        acciones={acciones}
        loading={loading}
      />
    )
  }

  const renderColumnaNombre = (unidad: UnidadOrganizacionalCRUDType) => {
    const desactivado = unidad.estado === 'INACTIVO'
    return (
      <Box display={'flex'}>
        <TooltipCustom
          mostrarTooltip={desactivado}
          title={desactivado ? 'Este organismo ha sido inactivado' : undefined}
        >
          <Box>
            <Typography color={desactivado ? 'text.disabled' : 'primary'}>
              {unidad.nombre}
            </Typography>
            <Typography color={desactivado ? 'text.disabled' : 'inherit'}>
              {unidad.ubicacion}
            </Typography>
          </Box>
        </TooltipCustom>
      </Box>
    )
  }

  const renderColumnaRegional = (unidad: UnidadOrganizacionalCRUDType) => {
    const desactivadoRegional =
      unidad.estadoRegional === RegionalEstado.INACTIVO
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
              : unidad.colorRegional
          }
          label={unidad.nombreRegional || ''}
        />
      </Box>
    )
  }

  const renderColumnaEstado = (unidad: UnidadOrganizacionalCRUDType) => {
    return <SelectorEstados estadoActual={unidad.estado} />
  }

  const contenidoTabla: Array<Array<ReactNode>> =
    unidadesOrganizacionalesData.map((unidad) => {
      const regional = renderColumnaRegional(unidad)
      const contenido = [
        renderColumnaNombre(unidad),
        renderColumnaSigla(unidad),
        renderColumnaEstado(unidad),
        renderColumnaAcciones(unidad),
      ]
      if (esEntidadTipoRegional) {
        contenido.splice(2, 0, regional)
      }
      return contenido
    })

  const cerrarModal = async () => {
    setModalOrganismo(false)
    await delay(500)
    setOrganismoEdicion(null)
  }

  const agregarUnidadModal = () => {
    setOrganismoEdicion(null)
    setModalOrganismo(true)
  }
  const editarOrganismoModal = (organismo: UnidadOrganizacionalCRUDType) => {
    setOrganismoEdicion({
      ...organismo,
      idOrganismoPadre: {
        key: organismo?.padre?.id || '',
        label: organismo?.padre?.nombre || '',
        value: organismo?.padre?.id || '',
      },
      idRegional: {
        key: organismo?.idRegional || '',
        label: organismo?.nombreRegional || '',
        value: organismo?.idRegional || '',
      },
    })
    setModalOrganismo(true)
  }

  const cambiarEstadoOrganismoPeticion = async (
    organismo: UnidadOrganizacionalCRUDType
  ) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/organigrama/${
          organismo.id
        }/organismo/${
          organismo.estado == 'ACTIVO' ? 'inactivacion' : 'activacion'
        }`,
        tipo: 'patch',
      })
      imprimir(`respuesta inactivar organismo: ${respuesta}`)
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      await obtenterUnidadesPeticion()
    } catch (e) {
      imprimir(`Error al inactivar el organismo`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    imprimir('unidades organizacionales..')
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
    if (tabIndex === 1) {
      obtenterUnidadesPeticion().finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pagina,
    limite,
    filtroNombre,
    filtroEstado,
    // eslint-disable-next-line
    JSON.stringify(filtroRegional),
    // eslint-disable-next-line
    JSON.stringify(ordenCriterios),
    tabIndex,
  ])

  useEffect(() => {
    if (!mostrarFiltro) {
      setFiltroNombre('')
      setFiltroEstado('')
      setFiltroRegional([])
    }
  }, [mostrarFiltro])

  useEffect(() => {
    const tab = Number(searchParams.get('vista'))
    if (tab) {
      setTabIndex(tab)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (tabIndex === 0 && !dependencias) {
      obtenerOrganigrama(true).finally()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabIndex])

  /// Acciones para data table
  const accionesJson: AccionItem[] = []
  if (permisos.read) {
    accionesJson.push({
      tipoAccion: 'tooltip',
      name: 'filtrar',
      icono: 'search',
      label: 'Filtrar',
      onClick: () => setMostrarFiltro(!mostrarFiltro),
      disabled: loading,
    })
  }

  const mostrarRegionalOrganigrama = (mostrar: string) => {
    const estado = mostrar === 'TODO' ? 'ACTIVO' : 'TODO'
    setMostrarUnidades(estado)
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
      onClick: async () => {
        if (tabIndex === 0) await obtenerOrganigrama(true)
        if (tabIndex === 1) await obtenterUnidadesPeticion()
      },
      disabled: loading,
    })
  }

  if (permisos.create) {
    accionesJson.push({
      tipoAccion: 'boton',
      name: 'agregar',
      icono: 'add',
      label: 'Agregar',
      onClick: agregarUnidadModal,
      disabled: loading,
    })
  }

  const botonVerOrganismoInactivo = (
    <IconoTooltip
      id={'mostrar-estado-regional'}
      titulo={
        mostrarUnidades === 'ACTIVO'
          ? 'Mostrar todas las unidades'
          : 'Mostrar solo unidades activas'
      }
      color={'inherit'}
      accion={() => {
        mostrarRegionalOrganigrama(mostrarUnidades)
      }}
      desactivado={loading || mostrarUnidades == 'INACTIVO'}
      icono={mostrarUnidades == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
      name={
        mostrarUnidades == 'ACTIVO' ? 'Inactivar Regional' : 'Activar Regional'
      }
    />
  )

  const mensajeMostrarUnidadesInactivas = (
    <>
      <Typography
        sx={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {mostrarUnidades === 'ACTIVO' && (
          <Box mt={-1}>
            Haz click en el botón {botonVerOrganismoInactivo} para mostrar todas
            las unidades organizacionales (activas e inactivas).
          </Box>
        )}
        {mostrarUnidades !== 'ACTIVO' && (
          <Box mt={-1}>
            Haz click en el botón {botonVerOrganismoInactivo} para mostrar solo
            las unidades organizacionales activas.
          </Box>
        )}
      </Typography>
    </>
  )

  return (
    <MainContainer variant="top0" fullwidth>
      <CustomDialog
        isOpen={modalOrganismo}
        handleClose={cerrarModal}
        icon={organismoEdicion ? 'edit' : 'add'}
        title={
          organismoEdicion
            ? 'Editar unidad organizacional'
            : 'Nueva unidad organizacional'
        }
      >
        <VistaModalUnidadOrganizacional
          organismo={organismoEdicion}
          accionCorrecta={() => {
            cerrarModal().finally()
            obtenterUnidadesPeticion().finally()
          }}
          accionCancelar={cerrarModal}
        />
      </CustomDialog>

      <Box py={2}>
        <TabNavegacion
          ocultarIconos
          itemSeleccionado={tabIndex}
          onChange={(newValue) => {
            if (tabIndex === 1) {
              obtenerOrganigrama(true).finally()
            }
            setTabIndex(newValue)
            return Promise.resolve(true)
          }}
          items={[{ label: 'Vista Organigrama' }, { label: 'Vista Tabla' }]}
        />
      </Box>

      <Box>
        {tabIndex === 0 && (
          <>
            <AlertCustomV2
              mensaje={mensajeMostrarUnidadesInactivas}
              variant="info"
            />
            <VistaOrganigrama
              accionActivarInactivar={(organismo) => {
                if (organismo.estado === 'ACTIVO') {
                  return handleInactivarOrganismo(organismo)
                }
                if (organismo.estado === 'INACTIVO') {
                  return handleActivarOrganismo(organismo)
                }
              }}
              mostrarUnidades={mostrarUnidades}
              dependencias={dependencias}
              loading={loading}
              actualizarOrganigrama={(mostrarLoading) => {
                obtenerOrganigrama(mostrarLoading).finally()
              }}
              regionales={regionales}
            />
          </>
        )}
        {tabIndex === 1 && (
          <TablaOrganismos
            loading={loading}
            errorData={errorData}
            ordenCriterios={ordenCriterios}
            setOrdenCriterios={setOrdenCriterios}
            contenidoTabla={contenidoTabla}
            accionesJson={accionesJson}
            mostrarFiltro={mostrarFiltro}
            filtroNombre={filtroNombre}
            filtroEstado={filtroEstado}
            filtroRegional={filtroRegional}
            setFiltroNombre={setFiltroNombre}
            setFiltroEstado={setFiltroEstado}
            setFiltroRegional={setFiltroRegional}
            pagina={pagina}
            limite={limite}
            total={total}
            setPagina={setPagina}
            setLimite={setLimite}
          />
        )}
      </Box>
      <ConfirmDialog ref={confirmRef} />
    </MainContainer>
  )
}
