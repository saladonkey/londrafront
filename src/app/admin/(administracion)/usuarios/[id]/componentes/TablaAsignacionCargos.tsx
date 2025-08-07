import React, { ReactNode, RefObject, useEffect, useState } from 'react'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { CriterioOrdenType as TableHeader } from '@/types/ordenTypes'
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { ConfirmRef } from '@/components/modales/ConfirmDialog'
import { v4 as uuid } from 'uuid'
import dayjs from 'dayjs'
import { useFieldArray, useForm } from 'react-hook-form'
import {
  FormInputCheckbox,
  FormInputDate,
  FormInputText,
  optionType,
} from '@/components/form'
import {
  IdRegionalCero,
  IdRolEnum,
  ROLES_DEPENDIENTES_CARGO_TITULAR,
} from '@/config/Constantes'
import { useDebouncedCallback } from 'use-debounce'
import { AccionItem } from '@/types/hojaRutaTypes'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { useAuth } from '@/context/AuthProvider'
import {
  DocInterinoItem,
  optionTypeRegional,
  useUsuario,
} from '@/context/UsuarioProvider'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { Dot } from '@/components/dot/Dot'
import { SelectorEstados } from '@/components/estados/SelectorEstado'

export type TableModel = {
  idUsuarioCargo: string
  regional: optionType | null
  cargo: optionType | null
  organismo: string
  fechaInicio: Date | string
  fechaFin?: Date | string | null
  fechaFinIndefinido: boolean
  paramTipoAsignacion: string | null // TITULAR | INTERINO
  tipoAsignacion: string // Titular | Interino
  estado: string
  docInterino?: DocInterinoItem | null
  docInterinoLabel?: string | null

  // Info para controlar el modo edición
  _rowId: string
  _modoEdicion: boolean
}

type Props = {
  confirmRef?: RefObject<ConfirmRef>
  idUsuario?: string
  paraPerfil?: boolean
  onChange?: () => void
}

const TableComponent = ({
  idUsuario,
  onChange,
  confirmRef,
  paraPerfil,
}: Props) => {
  const {
    accionAsignarNuevoCargo,
    accionModificarAsignacionCargo,
    accionFinalizarAsignacionCargo,
    accionEliminarAsignacionCargo,
    consultaVerificarCiteDocumento,
    consultaRegionalesDisponibles,
    consultaCargosDisponiblesParaAsigarFuncionario,
    cargoOptionList,
    regionalOptionList,
    editando,
    activarEdicion,
    desactivarEdicion,
    copiaCargos,
    regional,
    copiaRoles,
    copiaComisiones,
    procesandoAccion,
    copiaDatosCuenta,
  } = useUsuario()

  const {
    reset,
    control,
    setError,
    clearErrors,
    getValues,
    handleSubmit,
    setValue,
    watch,
  } = useForm<{ items: TableModel[] }>({ defaultValues: { items: [] } })
  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'items',
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { regionalSeleccionada, esEntidadTipoRegional } = useAuth()

  const [tableHeaders, setTableHeaders] = useState<Array<TableHeader>>([
    { campo: 'cargo', nombre: 'Cargo' },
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
    { campo: 'tipo', nombre: 'Tipo', width: paraPerfil ? undefined : '280px' },
    {
      campo: 'estado',
      nombre: 'Estado',
      width: paraPerfil ? undefined : '120px',
    },
    {
      campo: '_acciones',
      nombre: 'Acciones',
      width: paraPerfil ? undefined : '150px',
    },
  ])

  const [verificandoCiteMemo, setLoadingMemorandum] = useState(false)
  const [indexItemEdicion, setIndexItemEdicion] = useState(-1)

  const regionalWatch = watch(`items.${indexItemEdicion}.regional`)
  const fechaInicioWatch = watch(`items.${indexItemEdicion}.fechaInicio`)
  const fechaFinIndefinidoWatch = watch(
    `items.${indexItemEdicion}.fechaFinIndefinido`
  )

  useEffect(() => {
    reset({ items: copiaCargos })
    desactivarEdicion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiaCargos])

  const verificaMemoDesignacion = async (
    item: TableModel,
    posicionItem: number,
    docInterinoLabel: string
  ) => {
    if (!docInterinoLabel) {
      return update(posicionItem, { ...item, docInterino: null })
    }

    setLoadingMemorandum(true)
    const { success, docInterino } =
      await consultaVerificarCiteDocumento(docInterinoLabel)
    setLoadingMemorandum(false)
    if (!success) return
    if (!docInterino) {
      setError(`items.${posicionItem}.docInterinoLabel`, {
        type: 'verifica-cite',
        message: 'No se encontró un documento con este CITE',
      })
    } else {
      clearErrors(`items.${posicionItem}.docInterinoLabel`)
    }
    update(posicionItem, { ...item, docInterino })
  }

  const debounce = useDebouncedCallback(verificaMemoDesignacion, 1000)

  const handleSubmitGuardar = async (
    formValue: { items: TableModel[] },
    rowIndex: number
  ) => {
    const row = formValue.items[rowIndex]
    // GUARDA EL ITEM EN LA BASE
    if (row.idUsuarioCargo === '0') {
      if (!idUsuario) return
      const { success, id } = await accionAsignarNuevoCargo(idUsuario, row)
      if (success && id) {
        desactivarEdicion()
        if (onChange) onChange()
      }
    }
    // MODIFICA EL ITEM EN LA BASE
    if (row.idUsuarioCargo !== '0') {
      if (!idUsuario) return
      const { success } = await accionModificarAsignacionCargo(idUsuario, row)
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
    const cargo = formValue.items[rowIndex].cargo
    if (!cargo) return

    const esCargoTitular =
      formValue.items[rowIndex].paramTipoAsignacion === 'TITULAR'

    const rolesEliminar = esCargoTitular
      ? copiaRoles
          .filter(
            (rolAsignado) =>
              rolAsignado.rol &&
              ROLES_DEPENDIENTES_CARGO_TITULAR.includes(
                rolAsignado.rol.value as IdRolEnum
              )
          )
          .map((rolAsignado) => rolAsignado.rol?.label)
      : []

    const comisionesEliminar = esCargoTitular
      ? copiaComisiones.map((comisionAsignada) => {
          return comisionAsignada.organismo?.label
        })
      : []

    confirmRef?.current?.open({
      title: 'Finalizar funciones',
      message: (
        <>
          <Typography gutterBottom>
            ¿Esta seguro de <strong>FINALIZAR</strong> la asignación del cargo{' '}
            <strong>{cargo.label}</strong>?
          </Typography>
          <Box mt={2}>
            {comisionesEliminar.length > 0 && (
              <>
                <Typography>
                  Las siguientes asignaciones de comisión serán FINALIZADAS:
                </Typography>
                <ul>
                  {comisionesEliminar.map((comision, comisionIndex) => {
                    return <li key={comisionIndex}>{comision}</li>
                  })}
                </ul>
              </>
            )}
            {rolesEliminar.length > 0 && (
              <>
                <Typography>
                  Los siguientes roles serán dados de baja:
                </Typography>
                <ul>
                  {rolesEliminar.map((rol, rolIndex) => {
                    return <li key={rolIndex}>{rol}</li>
                  })}
                </ul>
              </>
            )}
          </Box>
        </>
      ),
      onAccept: async () => {
        if (!idUsuario) return
        // FINALIZA EL ITEM DE LA BASE
        const row = formValue.items[rowIndex]
        const { success } = await accionFinalizarAsignacionCargo(idUsuario, row)
        if (success) {
          if (onChange) onChange()
        }
      },
    })
  }

  const renderColumnCargo = (row: TableModel, rowIndex: number) => {
    const edit = row._modoEdicion && row.idUsuarioCargo === '0' ? true : false
    return (
      <Box
        key={row._rowId}
        width={edit && xs ? '100%' : 'auto'}
        mb={edit && xs ? 1 : 0}
      >
        {edit && (
          <Box minWidth={'220px'}>
            {esEntidadTipoRegional && (
              <FormInputAutocomplete
                id={`items.${rowIndex}.regional`}
                name={`items.${rowIndex}.regional`}
                control={control}
                label="Regional"
                placeholder="Seleccione la regional"
                disabled={!!regional || !!regionalSeleccionada}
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
                    setValue(`items.${rowIndex}.cargo`, null)
                    return
                  }

                  const todosCargos =
                    idUsuario && row.paramTipoAsignacion
                      ? await consultaCargosDisponiblesParaAsigarFuncionario(
                          idUsuario,
                          idRegional,
                          row.paramTipoAsignacion as 'TITULAR' | 'INTERINO'
                        )
                      : []
                  const cargo =
                    todosCargos.length === 1 && !todosCargos[0].disabled
                      ? todosCargos[0]
                      : null
                  const cargoActual = getValues(`items.${rowIndex}.cargo`)
                  const cargoExisteEnLista = todosCargos.some(
                    (cargo) => cargo.value === cargoActual?.value
                  )
                  if (!cargoExisteEnLista) {
                    setValue(`items.${rowIndex}.cargo`, cargo)
                  }
                }}
              />
            )}
            <FormInputAutocomplete
              id={`items.${rowIndex}.cargo`}
              name={`items.${rowIndex}.cargo`}
              control={control}
              label="Cargo"
              placeholder="Elija un cargo"
              disabled={!regionalWatch}
              options={cargoOptionList}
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
          </Box>
        )}
        {!(row._modoEdicion && row.idUsuarioCargo === '0') && (
          <Box minWidth={'250px'}>
            <Typography color={'primary'}>{row.cargo?.label || ''}</Typography>
            <Typography color={'text.secondary'}>{row.organismo}</Typography>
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
        {edit && (
          <>
            <FormInputDate
              id={`items.${rowIndex}.fechaInicio`}
              name={`items.${rowIndex}.fechaInicio`}
              control={control}
              label="Fecha de inicio"
              variant="standard"
              minDate={dayjs()}
              disabled={!regionalWatch}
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
        {edit && (
          <>
            <FormInputDate
              id={`items.${rowIndex}.fechaFin`}
              name={`items.${rowIndex}.fechaFin`}
              control={control}
              label="Fecha fin"
              variant="standard"
              disabled={!regionalWatch || fechaFinIndefinidoWatch}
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
              disabled={!regionalWatch}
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

  const renderColumnTipoAsignacion = (row: TableModel, rowIndex: number) => {
    const tipoAsignacionWatch = row.paramTipoAsignacion
    const edit = row._modoEdicion
    return (
      <Box
        key={row._rowId}
        width={edit && xs ? '100%' : 'auto'}
        mb={edit && xs ? 1 : 0}
      >
        <Box my={edit ? (xs ? 0 : 2) : 0}>
          <Typography>{row.tipoAsignacion}</Typography>
        </Box>
        {row.docInterino && (
          <Box mt={edit && xs ? 2 : 0}>
            <Typography variant="caption" color={'text.disabled'}>
              Memorándum de designación
            </Typography>
            <Box display={'flex'} alignItems={'center'}>
              <TooltipCustom
                title={row.docInterino.asunto}
                placement="top"
                closeDelayDispositivoTactil={3000}
              >
                <Typography>{row.docInterino.cite}</Typography>
              </TooltipCustom>
              {row._modoEdicion && (
                <IconoTooltip
                  id={`btn-cambiar-${rowIndex}`}
                  name={`btn-cambiar-${rowIndex}`}
                  titulo={'Cambiar'}
                  color={'primary'}
                  desactivado={verificandoCiteMemo}
                  accion={() => {
                    update(rowIndex, { ...row, docInterino: null })
                  }}
                  icono={'edit'}
                />
              )}
            </Box>
          </Box>
        )}
        {row._modoEdicion && !row.docInterino && (
          <>
            {tipoAsignacionWatch === 'INTERINO' && (
              <FormInputText
                id={`items.${rowIndex}.docInterinoLabel`}
                name={`items.${rowIndex}.docInterinoLabel`}
                control={control}
                label="Memorándum de designación"
                variant="standard"
                disabled={verificandoCiteMemo}
                clearable={row._modoEdicion}
                placeholder="Ingrese el CITE del documento"
                onChange={(event) => {
                  debounce(
                    getValues(`items.${rowIndex}`),
                    rowIndex,
                    event.target.value
                  )
                }}
                loading={verificandoCiteMemo}
              />
            )}
          </>
        )}
      </Box>
    )
  }

  const renderColumnEstado = (row: TableModel) => {
    return <SelectorEstados estadoActual={row.estado} />
  }

  const armarAccionesCargo = (row: TableModel, rowIndex: number) => {
    const acciones: AccionItem[] = []

    const tieneCargoInterino = fields.some(
      (field, fieldIndex) =>
        field.paramTipoAsignacion === 'INTERINO' && fieldIndex !== rowIndex
    )

    if (!row._modoEdicion && row.estado === 'PENDIENTE') {
      acciones.push({
        name: `accionEditar-${row.idUsuarioCargo}`,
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
        name: `accionCancelar-${row.idUsuarioCargo}`,
        label: 'Cancelar edición',
        icono: 'close',
        disabled: verificandoCiteMemo,
        onClick: () => {
          // ELIMINA EL ITEM DE LA VISTA
          if (row.idUsuarioCargo === '0') {
            remove(rowIndex)
            desactivarEdicion()
          }

          // RESTAURA EL ITEM DESDE LA COPIA
          if (row.idUsuarioCargo !== '0') {
            const rowCopia = copiaCargos.find((x) => x._rowId === row._rowId)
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
        name: `accionGuardar-${row.idUsuarioCargo}`,
        label: 'Guardar',
        icono: 'save',
        seleccionado: row._modoEdicion,
        disabled: !regionalWatch || verificandoCiteMemo,
        onClick: async () => {
          return await handleSubmit((data) =>
            handleSubmitGuardar(data, rowIndex)
          )()
        },
      })
    }

    if (
      !row._modoEdicion &&
      row.idUsuarioCargo !== '0' &&
      !tieneCargoInterino &&
      row.estado === 'ACTIVO'
    ) {
      acciones.push({
        name: `accionFinalizarFunciones-${row.idUsuarioCargo}`,
        label: `Finalizar funciones del cargo ${row.tipoAsignacion}`,
        icono: 'person_remove',
        disabled: fields.some((row) => row._modoEdicion),
        onClick: async () => {
          return await handleSubmit((data) =>
            handleSubmitFinalizar(data, rowIndex)
          )()
        },
      })
    }

    if (!tieneCargoInterino && row.estado === 'PENDIENTE') {
      acciones.push({
        name: `accionEliminar-${row.idUsuarioCargo}`,
        label: 'Eliminar asignación',
        icono: 'delete',
        disabled: fields.some((row) => row._modoEdicion),
        onClick: () => {
          // ELIMINA EL ITEM DE LA VISTA
          if (row.idUsuarioCargo === '0') {
            remove(rowIndex)
          }
          // ELIMINA EL ITEM DE LA BASE
          if (row.idUsuarioCargo !== '0') {
            if (!row.cargo) return

            const esCargoTitular = row.paramTipoAsignacion === 'TITULAR'

            const rolesEliminar = esCargoTitular
              ? copiaRoles
                  .filter(
                    (rolAsignado) =>
                      rolAsignado.rol &&
                      ROLES_DEPENDIENTES_CARGO_TITULAR.includes(
                        rolAsignado.rol.value as IdRolEnum
                      )
                  )
                  .map((rolAsignado) => rolAsignado.rol?.label)
              : []

            const comisionesEliminar = esCargoTitular
              ? copiaComisiones.map((comisionAsignada) => {
                  return comisionAsignada.organismo?.label
                })
              : []

            confirmRef?.current?.open({
              title: 'Eliminar cargo',
              message: (
                <>
                  <Typography gutterBottom>
                    ¿Esta seguro de <strong>ELIMINAR</strong> la asignación del
                    cargo <strong>{row.cargo.label}</strong>?
                  </Typography>
                  <Box mt={2}>
                    {comisionesEliminar.length > 0 && (
                      <>
                        <Typography>
                          Las siguientes asignaciones de comisión serán
                          ELIMINADAS:
                        </Typography>
                        <ul>
                          {comisionesEliminar.map((comision, comisionIndex) => {
                            return <li key={comisionIndex}>{comision}</li>
                          })}
                        </ul>
                      </>
                    )}
                    {rolesEliminar.length > 0 && (
                      <>
                        <Typography>
                          Los siguientes roles serán dados de baja:
                        </Typography>
                        <ul>
                          {rolesEliminar.map((rol, rolIndex) => {
                            return <li key={rolIndex}>{rol}</li>
                          })}
                        </ul>
                      </>
                    )}
                  </Box>
                </>
              ),
              onAccept: async () => {
                if (!idUsuario) return
                const { success } = await accionEliminarAsignacionCargo(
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
    }

    return acciones
  }

  const renderColumnAcciones = (row: TableModel, rowIndex: number) => {
    return (
      <GrupoAcciones
        name={`cargos-${rowIndex}`}
        acciones={armarAccionesCargo(row, rowIndex)}
        loading={procesandoAccion}
      />
    )
  }

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    const tieneCargoTitular = fields.some(
      (field) => field.paramTipoAsignacion === 'TITULAR'
    )

    if (idUsuario && copiaCargos.length < 2 && fields.length < 2) {
      acciones.push({
        tipoAccion: 'boton',
        name: 'agregar',
        icono: 'add',
        label: !tieneCargoTitular
          ? 'Agregar Cargo Titular'
          : 'Agregar Cargo Interino',
        disabled:
          editando ||
          fields.some((row) => row.idUsuarioCargo === '0' || row._modoEdicion),
        onClick: async () => {
          const rowIndex = fields.length
          setIndexItemEdicion(rowIndex)

          const paramTipoAsignacion = !tieneCargoTitular
            ? 'TITULAR'
            : 'INTERINO'
          const tipoAsignacion = !tieneCargoTitular ? 'Titular' : 'Interino'

          const nuevaRegional: optionTypeRegional | null = esEntidadTipoRegional
            ? regional || regionalSeleccionada
            : {
                key: IdRegionalCero,
                value: IdRegionalCero,
                label: '',
                metadata: { color: 'transparent' },
              }

          if (regionalOptionList.length === 0 && idUsuario) {
            await consultaRegionalesDisponibles(
              nuevaRegional ? [nuevaRegional] : undefined
            )
          }

          append({
            idUsuarioCargo: '0',
            regional: nuevaRegional,
            cargo: null,
            organismo: '',
            fechaInicio: '',
            fechaFin: '',
            fechaFinIndefinido: false,
            paramTipoAsignacion,
            tipoAsignacion,
            estado: 'NUEVO',
            _rowId: uuid(),
            _modoEdicion: true,
          })
          activarEdicion()

          // AL FINAL
          if (nuevaRegional) {
            const todosCargos = idUsuario
              ? await consultaCargosDisponiblesParaAsigarFuncionario(
                  idUsuario,
                  nuevaRegional.value,
                  paramTipoAsignacion
                )
              : []
            const cargo =
              todosCargos.length === 1 && !todosCargos[0].disabled
                ? todosCargos[0]
                : null
            const cargoActual = getValues(`items.${rowIndex}.cargo`)
            const cargoExisteEnLista = todosCargos.some(
              (cargo) => cargo.value === cargoActual?.value
            )
            if (!cargoExisteEnLista) {
              setValue(`items.${rowIndex}.cargo`, cargo)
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
        renderColumnCargo(row, rowIndex),
        renderColumnFechaInicio(row, rowIndex),
        renderColumnFechaFin(row, rowIndex),
        renderColumnTipoAsignacion(row, rowIndex),
        renderColumnEstado(row),
        renderColumnAcciones(row, rowIndex),
      ]) || []

    return (
      <>
        <CustomDataTable
          titulo={'Cargos'}
          descripcion="Asignación de cargos"
          tituloVariant={
            copiaDatosCuenta?.estado === 'INACTIVO' ? 'disabled' : undefined
          }
          accionesJson={armarAccionesTabla()}
          columnas={tableHeaders}
          cambioOrdenCriterios={setTableHeaders}
          contenidoTabla={contenidoTabla}
          mensajeSinRegistros="No se encontraron cargos activos"
          flexWrap
        />
      </>
    )
  }

  if (paraPerfil) {
    if (copiaCargos.length === 0) return <></>

    const contenidoTabla: Array<Array<ReactNode>> =
      copiaCargos.map((cargo, cargoIndex: number) => [
        renderColumnCargo(cargo, cargoIndex),
        renderColumnFechaInicio(cargo, cargoIndex),
        renderColumnFechaFin(cargo, cargoIndex),
        renderColumnTipoAsignacion(cargo, cargoIndex),
        renderColumnEstado(cargo),
      ]) || []
    const tableHeadersSinAcciones = tableHeaders.slice(0, -1)
    return (
      <CustomDataTable
        titulo={'Cargos'}
        columnas={tableHeadersSinAcciones}
        contenidoTabla={contenidoTabla}
        mensajeSinRegistros="No se encontraron cargos activos"
        paddingBottom={0}
      />
    )
  }

  return <form>{renderModoTabla()}</form>
}

export const TablaAsignacionCargos = TableComponent
