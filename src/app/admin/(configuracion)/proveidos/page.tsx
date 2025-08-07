'use client'

import { MainContainer } from '@/components/containers'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { Paginacion } from '@/components/datatable/Paginacion'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { InterpreteMensajes, siteName } from '@/utils'
import { Grid, Typography } from '@mui/material'
import { ReactNode, useEffect, useState } from 'react'
import { ProveidoCRUDType } from './types/proveidoCRUDTypes'
import { useAlerts, usePermisos, useSession } from '@/hooks'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { AlertDialog } from '@/components/modales/AlertDialog'
import ModalProveidos from './ui/ModalProveidos'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { IconoBoton } from '@/components/botones/IconoBoton'
import FiltroProveido from './ui/filtroProveido'
import { ordenFiltrado } from '@/utils/orden'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { AccionItem } from '@/types/hojaRutaTypes'
import { SelectorEstados } from '@/components/estados/SelectorEstado'

export default function Page() {
  const [loading, setLoading] = useState<boolean>(true)

  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [mostrarModal, setMostrarModal] = useState<boolean>(false)
  const [proveidoEdicion, setProveidoEdicion] = useState<
    ProveidoCRUDType | undefined | null
  >()

  const obtenerProveidos = async () => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        tipo: 'get',
        url: `${Constantes.baseUrl}/parametricas/proveido`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(filtroProveido.length == 0 ? {} : { proveido: filtroProveido }),
          ...(filtroEstado.length == 0 ? {} : { estado: filtroEstado }),
          ...(ordenFiltrado(ordenCriterios).length == 0
            ? {}
            : { orden: ordenFiltrado(ordenCriterios).join(',') }),
        },
      })
      setProveidoData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
    } catch (error) {
      imprimir(`Error al obtener los datos`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  //#region filtrar
  const [mostrarFiltro, setMostrarFiltro] = useState<boolean>(false)

  //#endregion

  const { permisos } = usePermisos()

  const accionesJson: AccionItem[] = []

  if (permisos.read) {
    accionesJson.push({
      tipoAccion: 'tooltip',
      name: 'filtrar',
      icono: 'search',
      label: 'Filtrar',
      onClick: () => {
        setMostrarFiltro(!mostrarFiltro)
      },
    })
  }
  if (permisos.read) {
    accionesJson.push({
      tipoAccion: 'tooltip',
      name: 'actualizar',
      icono: 'refresh',
      label: 'Actualizar',
      onClick: () => {
        obtenerProveidos()
      },
    })
  }
  if (permisos.create) {
    accionesJson.push({
      tipoAccion: 'boton',
      name: 'agregar',
      icono: 'add',
      label: 'Agregar',
      onClick: () => {
        setProveidoEdicion(null)
        setMostrarModal(true)
      },
    })
  }
  //#endregion

  //#region PAGINACION
  const [pagina, setPagina] = useState<number>(1)
  const [limite, setLimite] = useState<number>(10)
  const [total, setTotal] = useState<number>(0)

  const [filtroProveido, setFiltroProveido] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')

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

  //#region COLUMNAS
  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    {
      campo: 'proveido',
      nombre: 'Nombre del proveído',
      ordenar: true,
    },
    {
      campo: 'estado',
      nombre: 'Estado',
      ordenar: true,
      width: '200px',
    },
    {
      campo: 'acciones',
      nombre: 'Acciones',
      width: '150px',
    },
  ])
  //#endregion

  //#region TABLA CONTENIDO

  const [mostrarAlerta, setMostrarAlerta] = useState<boolean>(false)

  const [proveidoData, setProveidoData] = useState<ProveidoCRUDType[]>([])

  //#region Icono Eliminar
  const eliminarProveido = async (idProveido: string) => {
    try {
      const respuesta = await sesionPeticion({
        tipo: 'delete',
        url: `${Constantes.baseUrl}/parametricas/proveido/${idProveido}`,
      })
      Alerta({ mensaje: InterpreteMensajes(respuesta), variant: 'success' })
      obtenerProveidos()
    } catch (error) {
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    }
  }
  const continuarEliminar = () => {
    if (proveidoEdicion) {
      eliminarProveido(proveidoEdicion.id)
    }
    setMostrarAlerta(false)
  }
  //#endregion

  //#region Icono Editar
  const mostrarModalEditar = (item: ProveidoCRUDType) => {
    setProveidoEdicion(item)
    setMostrarModal(true)
  }
  //#endregion

  //#region Icono toggle
  const [activarInactivarAlerta, setActivarInactivarAlerta] =
    useState<boolean>(false)

  const mostrarAlertaActivarInactivar = (data: ProveidoCRUDType) => {
    setProveidoEdicion(data)
    setActivarInactivarAlerta(true)
  }
  const aceptarAlertaActivarInactivar = async () => {
    if (proveidoEdicion) {
      await activarInactivarProveido(proveidoEdicion)
    }
    setActivarInactivarAlerta(false)
  }

  const activarInactivarProveido = async (data: ProveidoCRUDType) => {
    try {
      const respuesta = await sesionPeticion({
        tipo: 'patch',
        url: `${Constantes.baseUrl}/parametricas/proveido/${data.id}/${data.estado == 'ACTIVO' ? 'desactivar' : 'activar'}`,
      })
      Alerta({ mensaje: InterpreteMensajes(respuesta), variant: 'success' })
      obtenerProveidos()
    } catch (error) {
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    }
  }

  //#endregion

  const contenidoTabla: Array<Array<ReactNode>> = proveidoData.map(
    (items, index) => [
      <Typography key={`${items.id}-${index}-proveido`} variant="body2">
        {items.proveido}
      </Typography>,
      <SelectorEstados
        key={`${items.id}-${index}-estado`}
        estadoActual={items.estado}
      />,
      <Grid key={`${items.id}-${index}-acciones`}>
        {permisos.update && (
          <IconoTooltip
            id={`cambiarEstado-${items.id}`}
            icono={items.estado == 'ACTIVO' ? 'toggle_on' : 'toggle_off'}
            name={items.estado == 'ACTIVO' ? 'activo' : 'inactivo'}
            titulo={items.estado == 'ACTIVO' ? 'Activar' : 'Inactivar'}
            accion={() => {
              mostrarAlertaActivarInactivar(items)
            }}
            color={items.estado == 'ACTIVO' ? 'success' : 'error'}
          />
        )}

        {permisos.update && items.proveido != 'Otro' ? (
          <IconoTooltip
            id={`editar-${items.id}`}
            icono={'edit'}
            name={'editar'}
            titulo={'Editar'}
            accion={() => {
              mostrarModalEditar(items)
            }}
            color={'secondary'}
          />
        ) : (
          ''
        )}
        {permisos.delete && items.proveido != 'Otro' ? (
          <IconoTooltip
            id={`eliminar-${items.id}`}
            icono={'delete'}
            name={'eliminar'}
            titulo={'Eliminar'}
            accion={() => {
              setMostrarAlerta(true)
              setProveidoEdicion(items)
            }}
            color={'error'}
          />
        ) : (
          ''
        )}
      </Grid>,
    ]
  )
  //#endregion

  useEffect(() => {
    obtenerProveidos().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pagina,
    limite,
    filtroProveido,
    filtroEstado,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(ordenCriterios),
  ])

  return (
    <MainContainer>
      <title>{`Proveídos - ${siteName()}`}</title>

      <AlertDialog
        isOpen={mostrarAlerta}
        titulo={<TooltipOverflow textVariant="h6" text={'Eliminar'} />}
        texto={`¿Eliminar el proveído "${proveidoEdicion?.proveido}"?`}
      >
        <IconoBoton
          id={'cancelar'}
          texto={'CANCELAR'}
          icono={''}
          descripcion={'cancelar la accion eliminar'}
          variant="text"
          accion={() => {
            setMostrarAlerta(false)
          }}
        />
        <IconoBoton
          id={'continuar'}
          texto={'SI, CONTINUAR'}
          icono={''}
          descripcion={'continuar la accion eliminar'}
          accion={continuarEliminar}
          variant="text"
        />
      </AlertDialog>
      <AlertDialog
        isOpen={activarInactivarAlerta}
        titulo={
          <TooltipOverflow
            textVariant="h6"
            text={proveidoEdicion?.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}
          />
        }
        texto={`¿${proveidoEdicion?.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'} el proveido "${proveidoEdicion?.proveido}"?`}
      >
        <IconoBoton
          id={'cancelar'}
          texto={'CANCELAR'}
          icono={''}
          descripcion={`cancelar la accion ${proveidoEdicion?.estado == 'ACTIVO' ? 'Inactivar' : 'Activar'}`}
          variant="text"
          accion={() => {
            setActivarInactivarAlerta(false)
          }}
        />
        <IconoBoton
          id={'cancelar'}
          texto={'SI, CONTINUAR'}
          icono={''}
          descripcion={'continuar la accion eliminar'}
          accion={aceptarAlertaActivarInactivar}
          variant="text"
        />
      </AlertDialog>
      <CustomDialog
        isOpen={mostrarModal}
        handleClose={() => {
          setMostrarModal(false)
        }}
        title={proveidoEdicion ? 'Editar Proveído' : 'Nuevo Proveído'}
      >
        <ModalProveidos
          actualizarProveido={proveidoEdicion}
          accionCorrecta={() => {
            setMostrarModal(false)
            obtenerProveidos()
          }}
          accionCancelar={() => {
            setMostrarModal(false)
          }}
        />
      </CustomDialog>

      <CustomDataTable
        titulo="Proveídos"
        descripcion="Gestor de proveídos"
        flexWrap={true}
        accionesJson={accionesJson}
        columnas={ordenCriterios}
        cambioOrdenCriterios={setOrdenCriterios}
        paginacion={paginacion}
        contenidoTabla={contenidoTabla}
        cargando={loading}
        filtros={
          mostrarFiltro && (
            <FiltroProveido
              filtroEstado={filtroEstado}
              filtroProveido={filtroProveido}
              accionCorrecta={(filtro) => {
                setPagina(1)
                setLimite(10)
                setFiltroProveido(filtro.proveido)
                setFiltroEstado(filtro.estado)
              }}
            />
          )
        }
      />
    </MainContainer>
  )
}
