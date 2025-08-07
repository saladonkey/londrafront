import React, { ReactNode, RefObject, useEffect, useState } from 'react'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { CriterioOrdenType as TableHeader } from '@/types/ordenTypes'
import {
  Box,
  Button,
  Card,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { ConfirmRef } from '@/components/modales/ConfirmDialog'
import { v4 as uuid } from 'uuid'
import {
  IdRegionalCero,
  IdRolEnum,
  ROLES_HABILITADOS_PARA_ASIGNACION,
} from '@/config/Constantes'
import { AccionItem } from '@/types/hojaRutaTypes'
import { optionType } from '@/components/form'
import { optionTypeRegional, useUsuario } from '@/context/UsuarioProvider'
import { useFieldArray, useForm } from 'react-hook-form'
import { useAuth } from '@/context/AuthProvider'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { TipoAsignacionCargo } from '../../types/cargoType'
import { Icono } from '@/components/Icono'
import { AlertCustom } from '@/components/alerts/AlertCustom'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

export type TableModel = {
  idUsuarioRol: string
  rol: optionType | null
  regional: optionType | null
  ventanilla: optionType | null
  gestor: optionType | null
  cargo: optionType | null
  estado: string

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
    accionAsignarNuevoRol,
    accionEliminarAsignacionRol,
    consultaVentanillasDisponibles,
    consultaGestoresDisponibles,
    consultaRolesDisponibles,
    consultaCargosDisponiblesParaAsignarSecretario,
    rolOptionList,
    cargoOptionList,
    ventanillaOptionList,
    gestorOptionList,
    editando,
    activarEdicion,
    desactivarEdicion,
    copiaRoles,
    regional,
    procesandoAccion,
    copiaDatosCuenta,
    copiaCargos,
    infoUsuario,
    accionHabilitarRolCiudadano,
    consultaDatosUsuario,
  } = useUsuario()

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { reset, control, handleSubmit, setValue, watch, getValues } = useForm<{
    items: TableModel[]
  }>({ defaultValues: { items: [] } })

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'items',
  })

  const { esEntidadTipoRegional, entidad } = useAuth()

  const [tableHeaders, setTableHeaders] = useState<Array<TableHeader>>([
    { campo: 'rol', nombre: 'Rol', ordenar: true },
    { campo: 'estado', nombre: 'Estado', ordenar: true, width: '120px' },
    { campo: '_acciones', nombre: 'Acciones', width: '150px' },
  ])

  const [indexItemEdicion, setIndexItemEdicion] = useState(-1)
  const rolWatch = watch(`items.${indexItemEdicion}.rol`)
  // const regionalWatch = watch(`items.${indexItemEdicion}.regional`)

  useEffect(() => {
    reset({ items: copiaRoles })
    desactivarEdicion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiaRoles])

  const handleSubmitGuardar = async (
    formValue: { items: TableModel[] },
    rowIndex: number
  ) => {
    const row = formValue.items[rowIndex]
    // GUARDA EL ITEM EN LA BASE
    if (row.idUsuarioRol === '0') {
      if (!idUsuario) return
      const { success } = await accionAsignarNuevoRol(idUsuario, row)
      if (success) {
        desactivarEdicion()
        if (onChange) {
          onChange()
        }
      }
    }
  }

  const renderColumnRol = (row: TableModel, rowIndex: number) => {
    const edit = row._modoEdicion && row.idUsuarioRol === '0'
    return (
      <Box
        key={row._rowId}
        width={edit && xs ? '100%' : 'auto'}
        mb={edit && xs ? 1 : 0}
      >
        {edit && (
          <>
            <FormInputAutocomplete
              id={`items.${rowIndex}.rol`}
              name={`items.${rowIndex}.rol`}
              control={control}
              label="Rol"
              placeholder="Seleccione un rol"
              options={rolOptionList}
              getOptionLabel={(option) => option.label}
              getOptionDisabled={(option) => Boolean(option.disabled)}
              isOptionEqualToValue={(option, value) => {
                return option.value === value.value
              }}
              renderOption={(option) => <>{option.label}</>}
              rules={{
                required: 'Este campo es requerido',
              }}
              onChange={async (opt: any) => {
                const idRol: string | null = opt?.value || null
                if (!idRol) {
                  setValue(`items.${rowIndex}.regional`, null)
                  setValue(`items.${rowIndex}.cargo`, null)
                  setValue(`items.${rowIndex}.ventanilla`, null)
                  setValue(`items.${rowIndex}.gestor`, null)
                  return
                }

                // FILTRO REGIONAL
                let nuevaRegional: optionTypeRegional | null = null
                if (
                  idRol === IdRolEnum.SECRETARIO ||
                  idRol === IdRolEnum.VENTANILLA ||
                  idRol === IdRolEnum.GESTOR_CORRESPONDENCIA ||
                  idRol === IdRolEnum.GESTOR_SALIDA
                ) {
                  nuevaRegional = esEntidadTipoRegional
                    ? regional || null
                    : {
                        key: IdRegionalCero,
                        value: IdRegionalCero,
                        label: '',
                        metadata: { color: 'transparent' },
                      }
                }
                setValue(`items.${rowIndex}.regional`, nuevaRegional)

                // FILTRO CARGO
                if (idRol === IdRolEnum.SECRETARIO) {
                  const todosCargos = idUsuario
                    ? await consultaCargosDisponiblesParaAsignarSecretario(
                        idUsuario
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

                // FILTRO VENTANILLA
                if (idRol === IdRolEnum.VENTANILLA) {
                  const todasVentanillas = idUsuario
                    ? await consultaVentanillasDisponibles(idUsuario)
                    : []
                  const ventanilla =
                    todasVentanillas.length === 1 &&
                    !todasVentanillas[0].disabled
                      ? todasVentanillas[0]
                      : null
                  const ventanillaActual = getValues(
                    `items.${rowIndex}.ventanilla`
                  )
                  const ventanillaExisteEnLista = todasVentanillas.some(
                    (ventanilla) => ventanilla.value === ventanillaActual?.value
                  )
                  if (!ventanillaExisteEnLista) {
                    setValue(`items.${rowIndex}.ventanilla`, ventanilla)
                  }
                }

                // FILTRO GESTOR
                if (
                  idRol === IdRolEnum.GESTOR_CORRESPONDENCIA ||
                  idRol === IdRolEnum.GESTOR_SALIDA
                ) {
                  const todosGestores = idUsuario
                    ? await consultaGestoresDisponibles(
                        idUsuario,
                        idRol === IdRolEnum.GESTOR_SALIDA
                      )
                    : []
                  const gestor =
                    todosGestores.length === 1 && !todosGestores[0].disabled
                      ? todosGestores[0]
                      : null
                  const gestorActual = getValues(`items.${rowIndex}.gestor`)
                  const gestorExisteEnLista = todosGestores.some(
                    (gestor) => gestor.value === gestorActual?.value
                  )
                  if (!gestorExisteEnLista) {
                    setValue(`items.${rowIndex}.gestor`, gestor)
                  }
                }
              }}
            />

            {rolWatch &&
              rolWatch.value === IdRolEnum.SECRETARIO &&
              copiaCargos.length === 0 && (
                <Box py={2}>
                  <AlertCustomV2
                    mensaje={
                      'Para asignar el rol Secretario, primero debes asignar un cargo al usuario.'
                    }
                    variant="warning"
                  />
                </Box>
              )}

            {rolWatch && rolWatch.value === IdRolEnum.SECRETARIO && (
              <FormInputAutocomplete
                id={`items.${rowIndex}.cargo`}
                name={`items.${rowIndex}.cargo`}
                control={control}
                label="Cargo"
                placeholder="Elija un cargo"
                disabled={!regional}
                options={cargoOptionList}
                getOptionLabel={(option) => option.label}
                isOptionEqualToValue={(option, value) => {
                  return option.value === value.value
                }}
                renderOption={(option) => <>{option.label}</>}
                rules={{
                  required: 'Este campo es requerido',
                }}
                getOptionDisabled={(option) => Boolean(option.disabled)}
              />
            )}

            {rolWatch &&
              rolWatch.value === IdRolEnum.VENTANILLA &&
              copiaCargos.length === 0 && (
                <Box py={2}>
                  <AlertCustomV2
                    mensaje={
                      'Para asignar el rol Ventanilla, primero debes asignar un cargo al usuario.'
                    }
                    variant="warning"
                  />
                </Box>
              )}

            {rolWatch && rolWatch.value === IdRolEnum.VENTANILLA && (
              <FormInputAutocomplete
                id={`items.${rowIndex}.ventanilla`}
                name={`items.${rowIndex}.ventanilla`}
                control={control}
                label="Ventanilla"
                placeholder="Elija una ventanilla"
                disabled={!regional}
                options={ventanillaOptionList}
                getOptionLabel={(option) => option.label}
                isOptionEqualToValue={(option, value) => {
                  return option.value === value.value
                }}
                renderOption={(option) => <>{option.label}</>}
                rules={{
                  required: 'Este campo es requerido',
                }}
                getOptionDisabled={(option) => Boolean(option.disabled)}
              />
            )}

            {rolWatch &&
              (rolWatch.value === IdRolEnum.GESTOR_CORRESPONDENCIA ||
                rolWatch.value === IdRolEnum.GESTOR_SALIDA) &&
              copiaCargos.length === 0 && (
                <Box py={2}>
                  <AlertCustomV2
                    mensaje={
                      'Para asignar el rol Gestor de correspondencia, primero debes asignar un cargo al usuario.'
                    }
                    variant="warning"
                  />
                </Box>
              )}

            {rolWatch &&
              (rolWatch.value === IdRolEnum.GESTOR_CORRESPONDENCIA ||
                rolWatch.value === IdRolEnum.GESTOR_SALIDA) &&
              esEntidadTipoRegional && (
                <FormInputAutocomplete
                  id={`items.${rowIndex}.gestor`}
                  name={`items.${rowIndex}.gestor`}
                  control={control}
                  label="Gestor"
                  placeholder="Elija un gestor"
                  disabled={!regional}
                  options={gestorOptionList}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) => {
                    return option.value === value.value
                  }}
                  renderOption={(option) => <>{option.label}</>}
                  rules={{
                    required: 'Este campo es requerido',
                  }}
                  getOptionDisabled={(option) => Boolean(option.disabled)}
                />
              )}
          </>
        )}

        {!(row._modoEdicion && row.idUsuarioRol === '0') && (
          <>
            {row.rol && (
              <Typography color={'primary'}>{row.rol.label}</Typography>
            )}
            {row.rol?.value === IdRolEnum.ADMINISTRADOR_ENTIDAD && (
              <Typography color={'text.secondary'}>{entidad.sigla}</Typography>
            )}
            {row.rol?.value === IdRolEnum.ADMINISTRADOR_CONTACTOS && (
              <Typography color={'text.secondary'}>{entidad.sigla}</Typography>
            )}
            {row.rol?.value === IdRolEnum.FUNCIONARIO && (
              <Typography color={'text.secondary'}>
                {
                  copiaCargos.find(
                    (cargo) =>
                      cargo.paramTipoAsignacion === TipoAsignacionCargo.TITULAR
                  )?.cargo?.label
                }
              </Typography>
            )}
            {row.rol?.value === IdRolEnum.CIUDADANO && infoUsuario && (
              <Typography color={'text.secondary'}>
                {infoUsuario.datosPersonales.nroDocumento}
              </Typography>
            )}
            {row.rol?.value === IdRolEnum.ENTIDAD_PUBLICA &&
              infoUsuario?.ciudadanoEntidad && (
                <Typography color={'text.secondary'}>
                  {`${infoUsuario.ciudadanoEntidad.nombre} - ${infoUsuario.ciudadanoEntidad.sigla}`}
                </Typography>
              )}
            {row.ventanilla && (
              <Typography color={'text.secondary'}>
                {row.ventanilla.label}
              </Typography>
            )}
            {row.cargo && (
              <Typography color={'text.secondary'}>
                {row.cargo.label}
              </Typography>
            )}
            {row.gestor && (
              <Typography color={'text.secondary'}>
                {esEntidadTipoRegional ? row.gestor.label : entidad.sigla}
              </Typography>
            )}
          </>
        )}
      </Box>
    )
  }

  const renderColumnEstado = (row: TableModel) => {
    return <SelectorEstados estadoActual={row.estado} />
  }

  const armarAccionesAsignacion = (row: TableModel, rowIndex: number) => {
    const acciones: AccionItem[] = []

    if (row._modoEdicion) {
      acciones.push({
        name: `accionCancelar-${row.idUsuarioRol}`,
        label: 'Cancelar edición',
        icono: 'close',
        onClick: () => {
          // ELIMINA EL ITEM DE LA VISTA
          if (row.idUsuarioRol === '0') {
            remove(rowIndex)
            desactivarEdicion()
          }

          // RESTAURA EL ITEM DESDE LA COPIA
          if (row.idUsuarioRol !== '0') {
            const rowCopia = copiaRoles.find((x) => x._rowId === row._rowId)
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
      const guardarDesactivado = Boolean(
        rolWatch &&
          rolWatch.value === IdRolEnum.GESTOR_CORRESPONDENCIA &&
          copiaCargos.length === 0
      )

      acciones.push({
        name: `accionGuardar-${row.idUsuarioRol}`,
        label: 'Guardar',
        icono: 'save',
        disabled: guardarDesactivado,
        seleccionado: row._modoEdicion,
        onClick: async () => {
          return await handleSubmit((data) =>
            handleSubmitGuardar(data, rowIndex)
          )()
        },
      })
    }

    if (
      row.rol &&
      (row.rol.value === IdRolEnum.ADMINISTRADOR_ENTIDAD ||
        row.rol.value === IdRolEnum.GESTOR_CORRESPONDENCIA ||
        row.rol.value === IdRolEnum.SECRETARIO ||
        row.rol.value === IdRolEnum.ADMINISTRADOR_CONTACTOS ||
        row.rol.value === IdRolEnum.VENTANILLA ||
        row.rol.value === IdRolEnum.GESTOR_SALIDA)
    ) {
      acciones.push({
        name: `accionEliminar-${row.idUsuarioRol}`,
        label: 'Eliminar asignación',
        icono: 'delete',
        disabled: fields.some((row) => row._modoEdicion),
        onClick: () => {
          // ELIMINA EL ITEM DE LA VISTA
          if (row.idUsuarioRol === '0') {
            remove(rowIndex)
          }
          // ELIMINA EL ITEM DE LA BASE
          if (row.idUsuarioRol !== '0') {
            confirmRef?.current?.open({
              title: 'Eliminar asignación de rol',
              message: `Si se le quita el rol a este usuario, se impedirá la visualización y el acceso a las opciones de menú asociadas al mismo. ¿Desea continuar?`,
              onAccept: async () => {
                if (!idUsuario) return
                const { success } = await accionEliminarAsignacionRol(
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
        name={`roles-${rowIndex}`}
        acciones={armarAccionesAsignacion(row, rowIndex)}
        loading={procesandoAccion}
      />
    )
  }

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    const todosRolesPosiblesAsignados = ROLES_HABILITADOS_PARA_ASIGNACION.every(
      (idRol) => copiaRoles.some((rol) => rol.rol?.value === idRol)
    )

    if (idUsuario && !todosRolesPosiblesAsignados) {
      acciones.push({
        tipoAccion: 'boton',
        name: 'agregar',
        icono: 'add',
        label: 'Agregar',
        disabled: editando,
        onClick: async () => {
          if (idUsuario) {
            await consultaRolesDisponibles(idUsuario)
          }
          setIndexItemEdicion(fields.length)
          append({
            idUsuarioRol: '0',
            rol: null,
            regional: null,
            cargo: null,
            ventanilla: null,
            gestor: null,
            estado: 'NUEVO',
            _rowId: uuid(),
            _modoEdicion: true,
          })
          activarEdicion()
        },
      })
    }

    return acciones
  }

  const renderModoTabla = () => {
    const contenidoTabla: Array<Array<ReactNode>> = fields.map(
      (row, rowIndex) => [
        renderColumnRol(row, rowIndex),
        renderColumnEstado(row),
        renderColumnAcciones(row, rowIndex),
      ]
    )

    return (
      <CustomDataTable
        titulo={'Roles'}
        tituloVariant={
          copiaDatosCuenta?.estado === 'INACTIVO' ? 'disabled' : undefined
        }
        descripcion="Asignación de roles"
        accionesJson={armarAccionesTabla()}
        columnas={tableHeaders}
        cambioOrdenCriterios={setTableHeaders}
        contenidoTabla={contenidoTabla}
        mensajeSinRegistros="No se encontraron roles activos"
        flexWrap
      />
    )
  }

  if (paraPerfil) {
    if (copiaRoles.length === 0) return <></>
    const contenidoTablPerfil: Array<Array<ReactNode>> = copiaRoles.map(
      (rol, rolIndex) => [
        renderColumnRol(rol, rolIndex),
        renderColumnEstado(rol),
      ]
    )

    const tableHeadersSinAcciones = tableHeaders.slice(0, -1)
    return (
      <>
        <CustomDataTable
          titulo={'Roles'}
          columnas={tableHeadersSinAcciones}
          contenidoTabla={contenidoTablPerfil}
          mensajeSinRegistros="No se encontraron roles activos"
          paddingBottom={0}
        />

        {!copiaRoles.some(
          (rolItem) => rolItem.rol?.value === IdRolEnum.CIUDADANO
        ) && (
          <Card
            sx={{
              borderRadius: xs ? 2 : 0,
              border: `solid 1px ${theme.palette.divider}`,
              p: xs ? 1 : 2,
              bgcolor: theme.palette.background.paper,
              overflow: 'auto',
            }}
          >
            <Box>
              <AlertCustom
                mensaje={
                  'Puede activar su rol de Ciudadano para ingresar correspondencia por ventanilla digital'
                }
              />
            </Box>
            <Box mt={1}>
              <Button
                variant="contained"
                startIcon={<Icono color="inherit">person</Icono>}
                onClick={async () => {
                  const { success } = await accionHabilitarRolCiudadano()
                  if (success) {
                    consultaDatosUsuario({ idUsuario })
                  }
                }}
              >
                Activar rol Ciudadano
              </Button>
            </Box>
          </Card>
        )}
      </>
    )
  }

  return (
    <>
      <form>{renderModoTabla()}</form>
    </>
  )
}

export const TablaAsignacionRoles = TableComponent
