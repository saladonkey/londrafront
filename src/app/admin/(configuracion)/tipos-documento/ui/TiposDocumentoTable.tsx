import React, {
  ReactNode,
  RefObject,
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { CriterioOrdenType as TableHeader } from '@/types/ordenTypes'
import { TipoDocumentoCRUDType as TableModel } from '@/app/admin/(configuracion)/tipos-documento/types/TipoDocumentoCRUDType'
import {
  Box,
  Button,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { Paginacion } from '@/components/datatable/Paginacion'
import { TiposDocumentoFiltro } from '@/app/admin/(configuracion)/tipos-documento/ui/TiposDocumentoFiltro'
import { useAlerts, usePermisos, useSession } from '@/hooks'
import { FormRef } from './TipoDocumentoForm'
import { Constantes } from '@/config/Constantes'
import { ordenFiltrado } from '@/utils/orden'
import { InterpreteMensajes, delay } from '@/utils'
import { EstadoTipoDocumento, ValidezLegal } from '../constants'
import { AccionItem } from '@/types/hojaRutaTypes'
import { AlertDialog } from '@/components/modales/AlertDialog'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { imprimir } from '@/utils/imprimir'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { Icono } from '@/components/Icono'
import LogoCiudadniaSvg from '@/components/LogoCiudadniaSvg'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { ConfirmRef } from '@/components/modales/ConfirmVistaPDF'

export type TableRefProps = {
  refresh: () => void
}

type Props = {
  formRef: RefObject<FormRef>
  confirmRef: RefObject<ConfirmRef>
}

const TableComponent = (props: Props, ref: React.Ref<TableRefProps>) => {
  const { confirmRef } = props
  const { Alerta } = useAlerts()
  const { sesionPeticionDatos, sesionPeticion } = useSession()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const [rows, setRows] = useState<TableModel[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [filtroBuscar, setFiltroBuscar] = useState<string>('')
  const [filtroEstado, setFiltroEstado] = useState<string>('')
  const [filtroMultiple, setFiltroMultiple] = useState<string>('')
  const [filtroValidez, setFiltroValidez] = useState<string>('')
  const [filtroSigla, setFiltroSigla] = useState<string>('')
  const [filtroNombre, setFiltroNombre] = useState<string>('')

  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)
  const [errorPeticionListar, setErrorPeticionListar] = useState<boolean>(false)
  const [mostrarFiltro, setMostrarFiltro] = useState(false)
  const [mostrarAlertaEliminar, setMostrarAlertaEliminar] =
    useState<boolean>(false)
  const [obtenerNombre, setObtenerNombre] = useState<string>('')
  const [documentoEliminado, setDocumentoEliminado] = useState<TableModel>()

  const { permisos } = usePermisos()

  const [tableHeaders, setTableHeaders] = useState<Array<TableHeader>>([
    { campo: 'nombre', nombre: 'Nombre', ordenar: true },
    { campo: 'tipo', nombre: 'Tipo', ordenar: true },
    { campo: 'sigla', nombre: 'Sigla', ordenar: true },
    { campo: 'validezLegal', nombre: 'Validez legal', ordenar: true },
    {
      campo: 'multiplesPara',
      nombre: 'Múltiples usuarios para',
      ordenar: true,
    },
    { campo: 'estado', nombre: 'Estado', ordenar: true },
    { campo: '_acciones', nombre: 'Acciones', width: '150px' },
  ])

  const renderColumn = (
    prop: keyof TableModel,
    row: TableModel,
    rowIndex: number
  ) => {
    return <Box key={`${row.id}-${rowIndex}-${prop}`}>{row[prop]}</Box>
  }

  const renderColumnSigla = (row: TableModel, rowIndex: number) => {
    return <Box key={`${row.id}-${rowIndex}-sigla`}>{row.sigla}</Box>
  }

  const renderColumnValidezLegal = (row: TableModel, rowIndex: number) => {
    return (
      <Box
        key={`${row.id}-${rowIndex}-validezLegal`}
        display={'flex'}
        flexDirection={'row'}
        justifyItems={'center'}
        alignItems={'center'}
        gap={1}
      >
        {row.validezLegalCodigo === ValidezLegal.FIRMA_DIGITAL ? (
          <Icono fontSize="medium">verified_user</Icono>
        ) : row.validezLegalCodigo === ValidezLegal.CIUDADANIA_DIGITAL ? (
          <LogoCiudadniaSvg />
        ) : (
          ''
        )}
        <Box>{row.validezLegal}</Box>
      </Box>
    )
  }

  const renderColumnMultiplesPara = (row: TableModel, rowIndex: number) => {
    return (
      <Box key={`${row.id}-${rowIndex}-multiplesPara`}>
        {row.multiplesPara ? 'Si' : 'No'}
      </Box>
    )
  }

  const renderColumnEstado = (row: TableModel, rowIndex: number) => {
    return (
      <SelectorEstados
        key={`${row.id}-${rowIndex}-estado`}
        estadoActual={row.estado}
      />
    )
  }

  const aceptarAlertaEliminar = async () => {
    await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas/${documentoEliminado?.id}`,
      tipo: 'DELETE',
    })
    setMostrarAlertaEliminar(false)
    refrescar()
  }
  const cancelarAlertaEliminar = () => {
    setMostrarAlertaEliminar(false)
  }

  const renderColumnAcciones = (row: TableModel, rowIndex: number) => {
    return (
      <Grid key={`${row.id}-${rowIndex}-acciones`}>
        {permisos.update && (
          <IconoTooltip
            id={`accionCambiarEstado-${row.id}`}
            titulo={
              row.estado == EstadoTipoDocumento.PUBLICADO
                ? 'Despublicar'
                : 'Publicar'
            }
            color={'inherit'}
            accion={() => {
              confirmRef.current?.open({
                options: {
                  title:
                    row.estado == EstadoTipoDocumento.PUBLICADO
                      ? 'Despublicar plantilla'
                      : 'Publicar plantilla',
                  message: (
                    <>
                      {row.estado === EstadoTipoDocumento.PUBLICADO ? (
                        <Typography gutterBottom>
                          Al despublicar la plantilla &quot;
                          <strong>{row.nombre}</strong>&quot; los usuarios
                          internos ya no podrán crear este tipo de documentos.
                        </Typography>
                      ) : (
                        <Typography gutterBottom>
                          Al publicar la plantilla &quot;
                          <strong>{row.nombre}</strong>&quot; los usuarios
                          internos ya podrán crear este tipo de documentos.
                        </Typography>
                      )}
                      <Typography>¿Desea continuar?</Typography>
                    </>
                  ),
                  onAccept: async () => {
                    try {
                      const { finalizado, mensaje } = await sesionPeticion({
                        url: `${Constantes.baseUrl}/admin/documentos/plantillas/${
                          row.id
                        }/${row.estado === EstadoTipoDocumento.PUBLICADO ? `despublicar` : `publicar`}`,
                        tipo: 'PATCH',
                      })
                      if (!finalizado)
                        return Alerta({ mensaje, variant: 'error' })

                      Alerta({
                        mensaje: mensaje,
                        variant: 'success',
                      })
                      refrescar()
                    } catch (e) {
                      imprimir(`Error del tipo de documento`, e)
                      return Alerta({
                        mensaje: `${InterpreteMensajes(e)}`,
                        variant: 'error',
                      })
                    }
                  },
                },
                idPlantilla: row.id,
                typeAlert:
                  row.estado == EstadoTipoDocumento.PUBLICADO
                    ? 'alerta'
                    : 'vistaPDF',
              })
            }}
            desactivado={loading}
            icono={
              row.estado === EstadoTipoDocumento.PUBLICADO ? 'reply' : 'send'
            }
            name={
              row.estado === EstadoTipoDocumento.PUBLICADO
                ? 'Despublicar plantilla'
                : 'Publicar plantilla'
            }
          />
        )}
        {permisos.update && (
          <IconoTooltip
            id={`accionEditar-${row.id}`}
            titulo={
              row.estado === EstadoTipoDocumento.PUBLICADO ? 'Ver' : ' Editar'
            }
            color={'inherit'}
            accion={() => {
              localStorage.setItem('_vista', 'FORM')
              delay(500)
              cambiarDeRuta(`/admin/tipos-documento/${row.id}`)
            }}
            desactivado={loading}
            icono={
              row.estado === EstadoTipoDocumento.PUBLICADO
                ? 'visibility'
                : 'edit'
            }
            name={
              row.estado === EstadoTipoDocumento.PUBLICADO ? 'Ver' : ' Editar'
            }
          />
        )}
        {permisos.delete && row.estado === EstadoTipoDocumento.BORRADOR && (
          <IconoTooltip
            id={`accionEiminar-${row.id}`}
            titulo={'Eiminar'}
            color={'error'}
            accion={() => {
              setObtenerNombre(row.nombre)
              setMostrarAlertaEliminar(true)
              setDocumentoEliminado(row)
            }}
            desactivado={loading}
            icono={'delete'}
            name={'Eiminar registro'}
          />
        )}
      </Grid>
    )
  }

  const refrescar = () => {
    if (loading) return
    peticionListar()
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const refrescarCallback = useCallback(refrescar, [])

  const contenidoTabla: Array<Array<ReactNode>> = rows.map((row, rowIndex) => [
    renderColumn('nombre', row, rowIndex),
    renderColumn('tipo', row, rowIndex),
    renderColumnSigla(row, rowIndex),
    renderColumnValidezLegal(row, rowIndex),
    renderColumnMultiplesPara(row, rowIndex),
    renderColumnEstado(row, rowIndex),
    renderColumnAcciones(row, rowIndex),
  ])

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

  const peticionListar = async () => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      filas: TableModel[]
      total: number
    }>({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas`,
      params: {
        pagina: pagina,
        limite: limite,
        ...(filtroBuscar && { filtro: filtroBuscar }),
        ...(filtroNombre.length == 0 ? {} : { nombre: filtroNombre }),
        ...(filtroSigla.length == 0 ? {} : { sigla: filtroSigla }),
        ...(filtroValidez.length == 0 ? {} : { validez: filtroValidez }),
        ...(filtroMultiple.length == 0 ? {} : { multiple: filtroMultiple }),
        ...(filtroEstado.length == 0 ? {} : { estado: filtroEstado }),

        ...(ordenFiltrado(tableHeaders).length == 0
          ? {}
          : {
              orden: ordenFiltrado(tableHeaders).join(','),
            }),
        seccion: true,
      },
    })
    await delay(500)
    setLoading(false)
    if (!esCorrecto || !datos) {
      setErrorPeticionListar(true)
      return
    }
    setRows(datos.filas)
    setTotal(datos.total)
  }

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

  if (xs && permisos.read) {
    accionesJson.push({
      tipoAccion: 'ordenacion',
      name: 'ordenar',
      icono: 'sort',
      label: 'Ordenar',
      itemsOrdenacion: tableHeaders,
      onSelectItemOrdenacion: setTableHeaders,
      disabled: loading,
    })
  }

  if (permisos.read) {
    accionesJson.push({
      tipoAccion: 'tooltip',
      name: 'actualizar',
      icono: 'refresh',
      label: 'Actualizar',
      onClick: refrescar,
      disabled: loading,
    })
  }

  if (permisos.create) {
    accionesJson.push({
      tipoAccion: 'boton',
      name: 'agregar',
      icono: 'add',
      label: 'Agregar',
      onClick: () => cambiarDeRuta(`/admin/tipos-documento/nuevo`),
      disabled: loading,
    })
  }

  useEffect(() => {
    peticionListar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    pagina,
    limite,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    JSON.stringify(tableHeaders),
    filtroBuscar,
    filtroEstado,
    filtroMultiple,
    filtroValidez,
    filtroSigla,
    filtroNombre,
  ])

  useEffect(() => {
    if (!mostrarFiltro) {
      setFiltroBuscar('')
      setFiltroEstado('')
      setFiltroMultiple('')
      setFiltroValidez('')
      setFiltroSigla('')
      setFiltroNombre('')
    }
  }, [mostrarFiltro])

  const tableHandler = () => ({ refresh: () => refrescarCallback() })
  useImperativeHandle(ref, tableHandler, [refrescarCallback])

  return (
    <>
      <AlertDialog
        isOpen={mostrarAlertaEliminar}
        titulo={<TooltipOverflow text="Eliminar plantilla" textVariant="h6" />}
        texto={`¿Estás seguro de eliminar la plantilla "${obtenerNombre}"?`}
      >
        <Button onClick={cancelarAlertaEliminar}>NO</Button>
        <Button variant="contained" onClick={aceptarAlertaEliminar}>
          SÍ, CONTINUAR
        </Button>
      </AlertDialog>
      <CustomDataTable
        titulo={'Plantillas'}
        descripcion="Tipos de documentos"
        flexWrap={true}
        accionesJson={accionesJson}
        error={errorPeticionListar}
        cargando={loading}
        columnas={tableHeaders}
        cambioOrdenCriterios={setTableHeaders}
        paginacion={paginacion}
        contenidoTabla={contenidoTabla}
        filtros={
          mostrarFiltro && (
            <TiposDocumentoFiltro
              cargando={loading}
              filtroEstado={filtroEstado}
              filtroMultiple={filtroMultiple}
              filtroValidez={filtroValidez}
              filtroSigla={filtroSigla}
              filtroNombre={filtroNombre}
              filtroModulo={filtroBuscar}
              accionCorrecta={(filtros) => {
                setPagina(1)
                setLimite(10)
                setFiltroBuscar(filtros.buscar)
                setFiltroEstado(filtros.estado)
                setFiltroMultiple(filtros.multiple)
                setFiltroValidez(filtros.validez)
                setFiltroSigla(filtros.sigla)
                setFiltroNombre(filtros.nombre)
              }}
              accionCerrar={() => {}}
            />
          )
        }
      />
    </>
  )
}

export const TiposDocumentoTable = forwardRef(TableComponent)
