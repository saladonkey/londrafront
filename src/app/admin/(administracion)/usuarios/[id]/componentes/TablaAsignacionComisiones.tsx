import React, { ReactNode, RefObject, useEffect, useState } from 'react'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { CriterioOrdenType as TableHeader } from '@/types/ordenTypes'
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material'
import { ConfirmRef } from '@/components/modales/ConfirmDialog'
import { v4 as uuid } from 'uuid'
import dayjs from 'dayjs'
import { AccionItem } from '@/types/hojaRutaTypes'
import { optionTypeRegional, useUsuario } from '@/context/UsuarioProvider'
import { useFieldArray, useForm } from 'react-hook-form'
import { useAuth } from '@/context/AuthProvider'
import { FormInputCheckbox, FormInputDate, optionType } from '@/components/form'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { IdRegionalCero } from '@/config/Constantes'
import { Dot } from '@/components/dot/Dot'
import { SelectorEstados } from '@/components/estados/SelectorEstado'

export type TableModel = {
  idUsuarioComision: string
  regional: optionType | null
  organismo: optionType | null
  fechaInicio: Date | string
  fechaFin?: Date | string | null
  fechaFinIndefinido: boolean
  estado: string

  // Info para controlar el modo edición
  _rowId: string
  _modoEdicion: boolean
}

type Props = {
  confirmRef?: RefObject<ConfirmRef>
  paraPerfil?: boolean
  idUsuario?: string
  onChange?: () => void
}

const TableComponent = ({
  idUsuario,
  onChange,
  confirmRef,
  paraPerfil,
}: Props) => {
  const { regionalSeleccionada, esEntidadTipoRegional } = useAuth()
  const {
    accionAsignarNuevaComision,
    accionModificarAsignacionComision,
    accionFinalizarAsignacionComision,
    accionEliminarAsignacionComision,
    consultaRegionalesDisponibles,
    consultaOrganismosDisponiblesParaAsignarComision,
    organismoOptionList,
    regionalOptionList,
    editando,
    activarEdicion,
    desactivarEdicion,
    copiaComisiones,
    regional,
    procesandoAccion,
    copiaDatosCuenta,
  } = useUsuario()
  const {
    reset,
    control,
    getValues,
    handleSubmit,
    setValue,
    watch,
    clearErrors,
  } = useForm<{
    items: TableModel[]
  }>({ defaultValues: { items: [] } })

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'items',
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [tableHeaders, setTableHeaders] = useState<Array<TableHeader>>([
    { campo: 'organismo', nombre: 'Organismo', ordenar: true },
    {
      campo: 'fechaInicio',
      nombre: 'Fecha Inicio',
      width: paraPerfil ? undefined : '180px',
    },
    {
      campo: 'fechaFin',
      nombre: 'Fecha Fin',
      width: paraPerfil ? undefined : '160px',
    },
    {
      campo: 'estado',
      nombre: 'Estado',
      ordenar: true,
      width: paraPerfil ? undefined : '120px',
    },
    { campo: '_acciones', nombre: 'Acciones', width: '150px' },
  ])

  const [indexItemEdicion, setIndexItemEdicion] = useState(-1)

  const fechaInicioWatch = watch(`items.${indexItemEdicion}.fechaInicio`)
  const fechaFinIndefinidoWatch = watch(
    `items.${indexItemEdicion}.fechaFinIndefinido`
  )

  useEffect(() => {
    reset({ items: copiaComisiones })
    desactivarEdicion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiaComisiones])

  const handleSubmitGuardar = async (
    formValue: { items: TableModel[] },
    rowIndex: number
  ) => {
    const row = formValue.items[rowIndex]
    // GUARDA EL ITEM EN LA BASE
    if (row.idUsuarioComision === '0') {
      if (!idUsuario) return
      const { success, id } = await accionAsignarNuevaComision(idUsuario, row)
      if (success && id) {
        desactivarEdicion()
        if (onChange) onChange()
      }
    }
    // MODIFICA EL ITEM EN LA BASE
    if (row.idUsuarioComision !== '0') {
      if (!idUsuario) return
      const { success } = await accionModificarAsignacionComision(
        idUsuario,
        row
      )
      if (success) {
        desactivarEdicion()
        if (onChange) onChange()
      }
    }
  }

  const handleSubmitFinalizar = (
    formValue: { items: TableModel[] },
    rowIndex: number
  ) => {
    const organismo = formValue.items[rowIndex].organismo
    if (!organismo) return
    confirmRef?.current?.open({
      title: 'Finalizar funciones',
      message: `¿Está seguro de finalizar la asignación de la comisión con el organismo "${organismo.label}"? Esta acción no se podrá deshacer.`,
      onAccept: async () => {
        if (!idUsuario) return
        // FINALIZA EL ITEM DE LA BASE
        const row = formValue.items[rowIndex]
        const { success } = await accionFinalizarAsignacionComision(
          idUsuario,
          row
        )
        if (success) {
          if (onChange) onChange()
        }
      },
    })
  }

  const renderColumnOrganismo = (row: TableModel, rowIndex: number) => {
    const edit = row._modoEdicion && row.idUsuarioComision === '0'
    return (
      <Box
        key={row._rowId}
        width={edit && xs ? '100%' : 'auto'}
        mb={edit && xs ? 1 : 0}
      >
        {edit && (
          <>
            {esEntidadTipoRegional && (
              <FormInputAutocomplete
                id={`items.${rowIndex}.regional`}
                name={`items.${rowIndex}.regional`}
                control={control}
                label="Regional"
                placeholder="Elija una opción"
                disabled={!!regionalSeleccionada}
                options={regionalOptionList}
                getOptionLabel={(option) => option.label}
                getOptionDisabled={(option) => Boolean(option.disabled)}
                isOptionEqualToValue={(option, value) => {
                  return option.value === value.value
                }}
                renderOption={(option) => (
                  <Dot
                    color={option.metadata.color}
                    variant="regional"
                    label={option.label}
                  />
                )}
                rules={{
                  required: 'Este campo es requerido',
                }}
                onChange={async (opt: any) => {
                  const idRegional: string | null = opt?.value || null
                  if (!idRegional) {
                    setValue(`items.${rowIndex}.organismo`, null)
                    return
                  }

                  const todosOrganismos = idUsuario
                    ? await consultaOrganismosDisponiblesParaAsignarComision(
                        idUsuario,
                        idRegional
                      )
                    : []
                  const organismo =
                    todosOrganismos.length === 1 && !todosOrganismos[0].disabled
                      ? todosOrganismos[0]
                      : null
                  const organismoActual = getValues(
                    `items.${rowIndex}.organismo`
                  )
                  const organismoExisteEnLista = todosOrganismos.some(
                    (organismo) => organismo.value === organismoActual?.value
                  )
                  if (!organismoExisteEnLista) {
                    setValue(`items.${rowIndex}.organismo`, organismo)
                  }
                }}
              />
            )}
            <FormInputAutocomplete
              id={`items.${rowIndex}.organismo`}
              name={`items.${rowIndex}.organismo`}
              control={control}
              label="Organismo"
              placeholder="Elija un organismo"
              disabled={!getValues(`items.${rowIndex}.regional`)}
              options={organismoOptionList}
              getOptionLabel={(option) => option.label}
              isOptionEqualToValue={(option, value) => {
                return option.value === value.value
              }}
              renderOption={(option) => (
                <Typography noWrap>{option.label}</Typography>
              )}
              rules={{
                required: 'Este campo es requerido',
              }}
              getOptionDisabled={(option) => Boolean(option.disabled)}
            />
          </>
        )}
        {!(row._modoEdicion && row.idUsuarioComision === '0') && (
          <Box minWidth={'250px'}>
            <Typography color={'primary'}>
              {row.organismo?.label || ''}
            </Typography>
            <Typography color={'text.secondary'}>
              {row.regional?.label}
            </Typography>
          </Box>
        )}
      </Box>
    )
  }

  const renderColumnFechaInicio = (row: TableModel, rowIndex: number) => {
    const edit = row._modoEdicion
    return (
      <Box
        key={row._rowId}
        width={edit && xs ? '100%' : 'auto'}
        mb={edit && xs ? 1 : 0}
      >
        {row._modoEdicion && (
          <>
            <FormInputDate
              id={`items.${rowIndex}.fechaInicio`}
              name={`items.${rowIndex}.fechaInicio`}
              control={control}
              label="Fecha de inicio"
              variant="standard"
              minDate={dayjs()}
              rules={{ required: 'Este campo es requerido' }}
              onChange={(value) => {
                const fechaFinStr = getValues(`items.${rowIndex}.fechaFin`)
                if (!fechaFinStr) return
                if (!value) return

                const fechaInicio = value
                const fechaFin = dayjs(fechaFinStr)
                if (fechaFin.isBefore(fechaInicio)) {
                  setValue(`items.${rowIndex}.fechaFin`, null)
                }
              }}
            />
          </>
        )}
        {!row._modoEdicion && (
          <>
            <Typography>
              {dayjs(row.fechaInicio).format('DD/MM/YYYY')}
            </Typography>
          </>
        )}
      </Box>
    )
  }

  const renderColumnFechaFin = (row: TableModel, rowIndex: number) => {
    const edit = row._modoEdicion
    return (
      <Box
        key={row._rowId}
        width={edit && xs ? '100%' : 'auto'}
        mb={edit && xs ? 1 : 0}
      >
        {row._modoEdicion && (
          <>
            <FormInputDate
              id={`items.${rowIndex}.fechaFin`}
              name={`items.${rowIndex}.fechaFin`}
              control={control}
              label="Fecha fin"
              variant="standard"
              disabled={fechaFinIndefinidoWatch}
              minDate={fechaInicioWatch ? dayjs(fechaInicioWatch) : undefined}
              rules={{
                required: !fechaFinIndefinidoWatch
                  ? 'Este campo es requerido'
                  : false,
              }}
            />
            <FormInputCheckbox
              id={`items.${rowIndex}.fechaFinIndefinido`}
              name={`items.${rowIndex}.fechaFinIndefinido`}
              control={control}
              label="Indefinido"
              onChange={(checked) => {
                if (checked) {
                  setValue(`items.${rowIndex}.fechaFin`, null)
                  clearErrors(`items.${rowIndex}.fechaFin`)
                }
              }}
            />
          </>
        )}
        {!row._modoEdicion && (
          <>
            <Typography>
              {row.fechaFin
                ? dayjs(row.fechaFin).format('DD/MM/YYYY')
                : 'Indefinido'}
            </Typography>
          </>
        )}
      </Box>
    )
  }

  const renderColumnEstado = (row: TableModel) => {
    return <SelectorEstados estadoActual={row.estado} />
  }

  const armarAccionesOrganismo = (row: TableModel, rowIndex: number) => {
    const acciones: AccionItem[] = []

    if (!row._modoEdicion) {
      acciones.push({
        name: `accionEditar-${row.idUsuarioComision}`,
        label: 'Editar',
        icono: 'edit',
        disabled: fields.some((row) => row._modoEdicion),
        onClick: () => {
          const newValue = { ...fields[rowIndex], _modoEdicion: true }
          setIndexItemEdicion(rowIndex)
          update(rowIndex, newValue)
          activarEdicion()
        },
      })
    }

    if (row._modoEdicion) {
      acciones.push({
        name: `accionCancelar-${row.idUsuarioComision}`,
        label: 'Cancelar edición',
        icono: 'close',
        onClick: () => {
          // ELIMINA EL ITEM DE LA VISTA
          if (row.idUsuarioComision === '0') {
            remove(rowIndex)
            desactivarEdicion()
          }

          // RESTAURA EL ITEM DESDE LA COPIA
          if (row.idUsuarioComision !== '0') {
            const rowCopia = copiaComisiones.find(
              (x) => x._rowId === row._rowId
            )
            if (rowCopia) {
              const newValue = {
                ...rowCopia,
                _modoEdicion: false,
              }
              update(rowIndex, newValue)
              desactivarEdicion()
            }
          }
        },
      })
    }

    if (row._modoEdicion) {
      acciones.push({
        name: `accionGuardar-${row.idUsuarioComision}`,
        label: 'Guardar',
        icono: 'save',
        seleccionado: row._modoEdicion,
        onClick: async () => {
          return await handleSubmit((data) =>
            handleSubmitGuardar(data, rowIndex)
          )()
        },
      })
    }

    if (!row._modoEdicion && row.idUsuarioComision !== '0') {
      acciones.push({
        name: `accionFinalizarComision-${row.idUsuarioComision}`,
        label: 'Finalizar comisión',
        icono: 'person_remove',
        disabled: fields.some((row) => row._modoEdicion),
        onClick: async () => {
          return await handleSubmit((data) =>
            handleSubmitFinalizar(data, rowIndex)
          )()
        },
      })
    }

    acciones.push({
      name: `accionEliminar-${row.idUsuarioComision}`,
      label: 'Eliminar asignación',
      icono: 'delete',
      disabled: fields.some((row) => row._modoEdicion),
      onClick: () => {
        // ELIMINA EL ITEM DE LA VISTA
        if (row.idUsuarioComision === '0') {
          remove(rowIndex)
        }
        // ELIMINA EL ITEM DE LA BASE
        if (row.idUsuarioComision !== '0') {
          const organismo = row.organismo
          if (!organismo) return
          if (!idUsuario) return
          confirmRef?.current?.open({
            title: 'Eliminar comisión',
            message: `¿Está seguro de eliminar la comisión con el organismo "${organismo.label}"? Esta acción no se podrá deshacer`,
            onAccept: async () => {
              const { success } = await accionEliminarAsignacionComision(
                idUsuario,
                row
              )
              if (success) {
                if (onChange) onChange()
              }
            },
          })
        }
      },
    })

    return acciones
  }

  const renderColumnAcciones = (row: TableModel, rowIndex: number) => {
    return (
      <GrupoAcciones
        name={`comisiones-${rowIndex}`}
        acciones={armarAccionesOrganismo(row, rowIndex)}
        loading={procesandoAccion}
      />
    )
  }

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    if (
      idUsuario &&
      regional &&
      copiaComisiones.length < 1 &&
      fields.length < 1
    ) {
      acciones.push({
        tipoAccion: 'boton',
        name: 'agregar',
        icono: 'add',
        label: 'Agregar',
        disabled:
          editando ||
          fields.some(
            (row) => row.idUsuarioComision === '0' || row._modoEdicion
          ),
        onClick: async () => {
          const rowIndex = fields.length
          setIndexItemEdicion(rowIndex)

          const nuevaRegional: optionTypeRegional | null = esEntidadTipoRegional
            ? regionalSeleccionada
            : {
                key: IdRegionalCero,
                value: IdRegionalCero,
                label: '',
                metadata: { color: 'transparent' },
              }

          if (regionalOptionList.length === 0 && idUsuario) {
            await consultaRegionalesDisponibles()
          }

          append({
            idUsuarioComision: '0',
            regional: nuevaRegional,
            organismo: null,
            fechaInicio: '',
            fechaFin: '',
            fechaFinIndefinido: false,
            estado: 'NUEVO',
            _rowId: uuid(),
            _modoEdicion: true,
          })
          activarEdicion()

          // AL FINAL
          if (nuevaRegional) {
            const todosOrganismos = idUsuario
              ? await consultaOrganismosDisponiblesParaAsignarComision(
                  idUsuario,
                  nuevaRegional.value
                )
              : []
            const organismo =
              todosOrganismos.length === 1 && !todosOrganismos[0].disabled
                ? todosOrganismos[0]
                : null
            const organismoActual = getValues(`items.${rowIndex}.organismo`)
            const organismoExisteEnLista = todosOrganismos.some(
              (organismo) => organismo.value === organismoActual?.value
            )
            if (!organismoExisteEnLista) {
              setValue(`items.${rowIndex}.organismo`, organismo)
            }
          }
        },
      })
    }

    return acciones
  }

  const renderModoTabla = () => {
    const contenidoTabla: Array<Array<ReactNode>> =
      fields.map((row, rowIndex: number) => [
        renderColumnOrganismo(row, rowIndex),
        renderColumnFechaInicio(row, rowIndex),
        renderColumnFechaFin(row, rowIndex),
        renderColumnEstado(row),
        renderColumnAcciones(row, rowIndex),
      ]) || []

    return (
      <CustomDataTable
        titulo={'Comisiones'}
        tituloVariant={
          copiaDatosCuenta?.estado === 'INACTIVO' ? 'disabled' : undefined
        }
        descripcion="Asignación de comisiones"
        accionesJson={armarAccionesTabla()}
        columnas={tableHeaders}
        cambioOrdenCriterios={setTableHeaders}
        contenidoTabla={contenidoTabla}
        mensajeSinRegistros="No se encontraron comisiones activas"
      />
    )
  }

  if (paraPerfil) {
    if (copiaComisiones.length === 0) return <></>

    const contenidoTablaPerfil: Array<Array<ReactNode>> =
      copiaComisiones.map((comision, comisionIndex: number) => [
        renderColumnOrganismo(comision, comisionIndex),
        renderColumnFechaInicio(comision, comisionIndex),
        renderColumnFechaFin(comision, comisionIndex),
        renderColumnEstado(comision),
      ]) || []
    const tableHeadersSinAcciones = tableHeaders.slice(0, -1)

    return (
      <CustomDataTable
        titulo={'Comisiones'}
        columnas={tableHeadersSinAcciones}
        contenidoTabla={contenidoTablaPerfil}
        mensajeSinRegistros="No se encontraron cargos activos"
        paddingBottom={0}
      />
    )
  }
  return <form>{renderModoTabla()}</form>
}

export const TablaAsignacionComisiones = TableComponent
