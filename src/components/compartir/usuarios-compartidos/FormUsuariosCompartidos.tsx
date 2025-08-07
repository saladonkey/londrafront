import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { FormInputCheckbox, FormInputDate } from '@/components/form'
import { MenuCustom } from '@/components/menu/MenuCustom'
import { useAuth } from '@/context/AuthProvider'
import {
  CompartirType,
  optionMenuCompartir,
  ParamTipoCompartir,
  UsuariosCompartirType,
} from '@/types/compartirTypes'
import { formatearFecha } from '@/utils/fechas'
import { alpha, Box, Collapse, Theme, Typography } from '@mui/material'
import dayjs from 'dayjs'
import {
  forwardRef,
  Ref,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import TituloCompartir, {
  FiltroUserCompartidoType,
  TituloCompartirRef,
} from '../titulo-compartir/TituloCompartir'
import {
  useCompartir,
  usuariosParaCompartirType,
} from '@/context/CompartirProvider'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { optionType } from '@/components/form'
import { DatosDialogoType } from '../DetalleCompartir'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
import { DetalleUsuarioCompartido } from './DetalleUsuarioCompartido'
import { FormAgregarUsuarioCompartir } from '../agregar-usuario-compartir/AgregarUsuarioCompartir'

const fechaActual = dayjs().startOf('day')

export type TableModelUsuarioCompartir = UsuariosCompartirType & {
  fechaExpiracionIndefinido: boolean
  _modoEdicion: boolean
}

export type AddEditUserCompartir = {
  idUsuario: string
  idDocHR: string
  fechaExpiracion?: string | null
  tipo: ParamTipoCompartir
}

type Props = {
  idDocHR: string
  theme: Theme
  loading?: boolean
  data: CompartirType
  tipo: ParamTipoCompartir
  setLoading: (value: boolean) => void
  setDataDialogo: (value: DatosDialogoType) => void
  actualizarDetalleCompartido: () => Promise<void>
}

export type FormUsuariosCompartidosRef = {
  accionCorrectaDejarDeCompartir: () => Promise<boolean>
  accionEliminarUsuarioCompartir: (
    data: AddEditUserCompartir
  ) => Promise<boolean>
}

const FormUsuariosCompartidosComponente = (
  props: Props,
  ref: Ref<FormUsuariosCompartidosRef>
) => {
  const {
    idDocHR,
    loading,
    theme,
    data,
    tipo,
    setLoading,
    setDataDialogo,
    actualizarDetalleCompartido,
  } = props

  const { usuario, cargoSeleccionado } = useAuth()
  const {
    accionAgregarUsuariosCompartidos,
    accionRemoverUsuarioCompartido,
    accionActualizarUsuarioCompartido,
    accionPeticionUsuariosParaCompartir,
    accionDejarDeCompartirDocHR,
  } = useCompartir()

  const { reset, control, getValues, setValue, watch, clearErrors } = useForm<{
    users: TableModelUsuarioCompartir[]
  }>({ defaultValues: { users: [] } })

  const { fields, update } = useFieldArray({
    control,
    name: 'users',
  })

  const [usuarios, setUsuarios] = useState<usuariosParaCompartirType>({
    data: [],
    total: 0,
  })
  const [originalData, setOriginalData] = useState<
    TableModelUsuarioCompartir[]
  >([])

  useEffect(() => {
    const init = async () => {
      reset({
        users: [],
      })
      setOriginalData([])
      const users = data.usuariosCompartidos
      let transformedData: TableModelUsuarioCompartir[] = []
      if (users && users.length > 0) {
        transformedData = users.map((item) => ({
          ...item,
          _modoEdicion: false,
          fechaExpiracionIndefinido: item.fechaExpiracion ? false : true,
        }))
        reset({ users: transformedData })
        setOriginalData(transformedData)
      }
      const usuariosDisable = armarUsuariosDisable(transformedData)
      const listaUsuarios = await accionPeticionUsuariosParaCompartir({
        usuariosDisable,
      })
      setUsuarios(listaUsuarios)
    }

    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  const refHandler: () => FormUsuariosCompartidosRef = () => ({
    accionCorrectaDejarDeCompartir,
    accionEliminarUsuarioCompartir,
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, refHandler, [])

  const modalRef = useRef<TituloCompartirRef>(null)

  const modoEdicionUsuarioCompartido = (rowIndex: number, editar: boolean) => {
    update(rowIndex, {
      ...fields[rowIndex],
      _modoEdicion: editar,
    })
  }

  const peticionActualizarUsuarioCompartir = async (
    data: AddEditUserCompartir
  ) => {
    setLoading(true)
    const esCorrecto = await accionActualizarUsuarioCompartido(
      data,
      cargoSeleccionado
    )
    if (esCorrecto) {
      await actualizarDetalleCompartido()
    }
    setLoading(false)
  }

  const accionEliminarUsuarioCompartir = async (
    data: AddEditUserCompartir
  ): Promise<boolean> => {
    setLoading(true)
    const esCorrecto = await accionRemoverUsuarioCompartido(
      data,
      cargoSeleccionado
    )
    if (esCorrecto) {
      await actualizarDetalleCompartido()
    }
    setLoading(false)
    return esCorrecto
  }

  const accionCorrectaDejarDeCompartir = async (): Promise<boolean> => {
    setLoading(true)
    const esCorrecto = await accionDejarDeCompartirDocHR(
      { tipo, idDocHR },
      cargoSeleccionado
    )
    if (esCorrecto) {
      await actualizarDetalleCompartido()
    }
    return esCorrecto
  }

  const accionAgregarUsuarios = async (
    usuarios: TableModelUsuarioCompartir[]
  ) => {
    setLoading(true)
    const usuariosFormateado = usuarios.map((usuario) => ({
      id: usuario.idUsuario,
      fechaExpiracion: usuario.fechaExpiracion ? usuario.fechaExpiracion : null,
    }))

    const esCorrecto = await accionAgregarUsuariosCompartidos(
      {
        usuarios: usuariosFormateado,
        idDocHR,
        tipo,
      },
      cargoSeleccionado
    )
    if (esCorrecto) {
      await actualizarDetalleCompartido()
    }
    setLoading(false)
    return esCorrecto
  }

  const armarUsuariosDisable = (
    fields: TableModelUsuarioCompartir[]
  ): optionType[] => {
    const todosUsuariosCompartidos: optionType[] = [
      ...fields.map((user) => ({
        key: user.idUsuario,
        value: user.idUsuario,
        label: user.nombre,
        metadata: {
          genero: user.genero,
          cargo: user.cargo,
          srcFoto: user.srcFoto,
          tipo: 'Compartido',
        },
      })),
      ...(data.participantes ?? []).map((user) => ({
        key: user.idUsuario,
        value: user.idUsuario,
        label: user.nombre,
        metadata: {
          genero: user.genero,
          cargo: user.cargo,
          srcFoto: user.srcFoto,
          tipo: user.tipoParticipante === 'Cargo' ? 'Cargo' : `Participante`,
          // tipo: `Participante ${user.tipoParticipante}`,
        },
      })),
    ]
    return todosUsuariosCompartidos
  }

  const filtroAgregarUsuario = async (nombre?: string) => {
    const usuariosDisable = armarUsuariosDisable(originalData)
    const listaUsuarios = await accionPeticionUsuariosParaCompartir({
      filtro: nombre,
      usuariosDisable,
    })
    setUsuarios(listaUsuarios)
  }

  const filtroUsuarios = (value: FiltroUserCompartidoType) => {
    const { filtro } = value
    if (!filtro) {
      reset({ users: originalData })
      return
    }

    const normalizeText = (text: string) =>
      text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()

    const filteredData = originalData.filter((user) => {
      const matchFiltro =
        normalizeText(user.nombre).includes(normalizeText(filtro)) ||
        normalizeText(user.cargo).includes(normalizeText(filtro))
      return matchFiltro
    })

    reset({ users: filteredData })
  }

  const obtenerTextoFechaExpiracion = (
    fechaExpiracion?: string | null
  ): { fecha: string; esExpirado: boolean } => {
    if (!fechaExpiracion) return { fecha: '', esExpirado: false }
    const fechaExpiracionFormateada = dayjs(
      fechaExpiracion,
      'YYYY-MM-DD'
    ).endOf('day')

    return fechaExpiracionFormateada.isBefore(fechaActual)
      ? { fecha: 'Expirado', esExpirado: true }
      : {
          fecha: fechaExpiracionFormateada.format('DD/MM/YYYY'),
          esExpirado: false,
        }
  }

  const renderFormFuncionario = () => (
    <>
      {fields.map((user, rowIndex: number) => {
        const fechaExpiracionIndefinidoWatch = watch(
          `users.${rowIndex}.fechaExpiracionIndefinido`
        )
        const fechaExpiracionWatch = watch(`users.${rowIndex}.fechaExpiracion`)

        const esRequerido = !(
          fechaExpiracionIndefinidoWatch || fechaExpiracionWatch
        )
        const fechaEsInvalida =
          !fechaExpiracionIndefinidoWatch && !esRequerido
            ? JSON.stringify(fechaExpiracionWatch) &&
              JSON.stringify(fechaExpiracionWatch) != 'null'
              ? dayjs(fechaExpiracionWatch, 'YYYY-MM-DD')
                  .endOf('day')
                  .isBefore(fechaActual)
              : true
            : false

        const loadinGuardar = loading || esRequerido || fechaEsInvalida

        const date = obtenerTextoFechaExpiracion(user.fechaExpiracion)

        return (
          <Box
            key={`participante-${rowIndex}-${user.idUsuario}`}
            sx={{
              px: 2,
              py: 0.5,
              display: 'flex',
              alignItems: 'center',
              bgcolor: user._modoEdicion
                ? alpha(theme.palette.primary.main, 0.07)
                : date.esExpirado
                  ? alpha(theme.palette.error.main, 0.07)
                  : {},
              gap: 1,
              '&:hover': {
                bgcolor: user._modoEdicion
                  ? alpha(theme.palette.grey[500], 0.1)
                  : date.esExpirado
                    ? alpha(theme.palette.error.main, 0.12)
                    : {},
              },
            }}
          >
            <UsuarioCustomV2
              eresTu={user.idUsuario === usuario?.id}
              srcFotoPerfil={user.srcFoto}
              titulo2={user.cargo}
              genero={user.genero}
              titulo={user.nombre}
              id={user.idUsuario}
              tituloReact={
                <Box ml={'auto'}>
                  <TextoTruncado
                    text={user.tipoParticipante || ''}
                    variant={'caption'}
                    color={'text.secondary'}
                    contenidoLineas={1}
                  />
                </Box>
              }
            />

            {(data.puedeCompartir || data.esPropietario) && (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignContent: 'end',
                }}
              >
                <Collapse in={user._modoEdicion} unmountOnExit>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Box maxWidth={'130px'}>
                      <FormInputDate
                        id={`users.${rowIndex}.fechaExpiracion`}
                        name={`users.${rowIndex}.fechaExpiracion`}
                        control={control}
                        label="Fecha expiración"
                        variant="standard"
                        disabled={fechaExpiracionIndefinidoWatch}
                        minDate={dayjs()}
                        rules={{
                          required: !fechaExpiracionIndefinidoWatch
                            ? 'Este campo es requerido'
                            : false,
                        }}
                      />
                      {esRequerido && (
                        <Typography variant={'caption'} color={'error'} mt={-2}>
                          Campo requerido
                        </Typography>
                      )}
                      {fechaEsInvalida && (
                        <Typography variant={'caption'} color={'error'} mt={-2}>
                          fecha es invalida
                        </Typography>
                      )}
                      <Box mt={-1}>
                        <FormInputCheckbox
                          id={`users.${rowIndex}.fechaExpiracionIndefinido`}
                          name={`users.${rowIndex}.fechaExpiracionIndefinido`}
                          control={control}
                          label="Indefinido"
                          onChange={(checked) => {
                            if (checked) {
                              setValue(
                                `users.${rowIndex}.fechaExpiracion`,
                                null
                              )
                              clearErrors(`users.${rowIndex}.fechaExpiracion`)
                            }
                          }}
                        />
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.5,
                      }}
                    >
                      <IconoTooltip
                        id={`guardarEdicion-${rowIndex}`}
                        name={'guardarEdicionUsuario'}
                        titulo={'Guardar'}
                        color={'secondary'}
                        sx={{
                          color: loadinGuardar
                            ? theme.palette.divider
                            : theme.palette.success.main,
                        }}
                        desactivado={loadinGuardar}
                        fontSize={'small'}
                        icono={'save'}
                        padingIconButon="3px"
                        border={`1px solid ${alpha(
                          loadinGuardar
                            ? theme.palette.grey[500]
                            : theme.palette.success.main,
                          0.4
                        )}`}
                        accion={() =>
                          peticionActualizarUsuarioCompartir({
                            idDocHR,
                            idUsuario: user.idUsuario,
                            fechaExpiracion: getValues(
                              `users.${rowIndex}.fechaExpiracion`
                            ),
                            tipo,
                          })
                        }
                      />

                      <IconoTooltip
                        id={`cancelarEdicion-${rowIndex}`}
                        name={'cancelarEdicionUsuario'}
                        titulo={'Cancelar'}
                        color={'secondary'}
                        desactivado={loading}
                        fontSize={'small'}
                        icono={'close'}
                        border={`1px solid ${alpha(
                          loading
                            ? theme.palette.divider
                            : theme.palette.error.main,
                          0.4
                        )}`}
                        sx={{
                          color: loading
                            ? theme.palette.divider
                            : theme.palette.error.main,
                        }}
                        padingIconButon="3px"
                        accion={() =>
                          modoEdicionUsuarioCompartido(rowIndex, false)
                        }
                      />
                    </Box>
                  </Box>
                </Collapse>

                <Collapse in={!user._modoEdicion} unmountOnExit>
                  <Box sx={{ display: 'flex' }}>
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        color: 'text.secondary',
                        ml: 'auto',
                      }}
                    >
                      <TextoTruncado
                        text={date.fecha}
                        variant={'caption'}
                        color={
                          date.esExpirado
                            ? theme.palette.error.main
                            : theme.palette.text.secondary
                        }
                        contenidoLineas={1}
                        iconoTooltip={'event'}
                        label={'Fecha expiracion'}
                        textoTooltip={
                          user.fechaExpiracion
                            ? formatearFecha(user.fechaExpiracion)
                            : 'Indefinido'
                        }
                        mostrarSiempreTooltip={true}
                        enterDelayTooltip={1000}
                        tieneBorder={date.esExpirado ? true : false}
                      />

                      <Box mr={-1}>
                        <MenuCustom
                          color={date.esExpirado ? 'error' : 'inherit'}
                          id={`menu-${rowIndex}`}
                          loading={loading}
                          items={optionMenuCompartir}
                          accionCorrecta={(tipoAccion: string) => {
                            if (tipoAccion === 'editar') {
                              modoEdicionUsuarioCompartido(rowIndex, true)
                            }
                            if (tipoAccion === 'eliminar') {
                              setDataDialogo({
                                titulo: 'Confirmar dejar de compartir',
                                mensaje: (
                                  <Typography variant={'body1'} p={2}>
                                    <span style={{ fontWeight: 500 }}>
                                      {user.nombre}
                                    </span>{' '}
                                    ya no tendra acceso al documento. ¿Desea
                                    continuar?
                                  </Typography>
                                ),
                                tipoDialogo: 'remover-usuario',
                                idUsuario: user.idUsuario,
                                mostrar: true,
                                rowIndex,
                                idDocHR,
                                tipo,
                              })
                            }

                            if (tipoAccion === 'detalle') {
                              setDataDialogo({
                                titulo: 'Detalle del usuario compartido',
                                mensaje: (
                                  <DetalleUsuarioCompartido
                                    user={user}
                                    idUsuario={usuario?.id}
                                    theme={theme}
                                  />
                                ),
                                tipoDialogo: 'detalle',
                                idUsuario: user.idUsuario,
                                mostrar: true,
                                idDocHR,
                                tipo,
                              })
                            }
                          }}
                        />
                      </Box>
                    </Box>
                  </Box>
                </Collapse>
              </Box>
            )}
          </Box>
        )
      })}
    </>
  )

  return (
    <>
      {(data.puedeCompartir || data.esPropietario) && (
        <FormAgregarUsuarioCompartir
          loading={loading}
          usuarios={usuarios}
          setLoading={setLoading}
          filtro={filtroAgregarUsuario}
          accionAgregarUsuarios={accionAgregarUsuarios}
        />
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <TituloCompartir
          ref={modalRef}
          titulo="Usuarios compartidos"
          theme={theme}
          loading={loading}
          tipo={tipo}
          idDocHR={idDocHR}
          filtroUsuarios={filtroUsuarios}
          mostrarBoton={
            originalData.length > 1 &&
            (data.puedeCompartir || data.esPropietario)
          }
          setDataDialogo={setDataDialogo}
        />

        {renderFormFuncionario()}

        {fields.length === 0 && originalData.length === 0 && (
          <Box p={1} px={2}>
            <AlertCustomV2 mensaje={'No existen usuarios compartidos'} />
          </Box>
        )}

        {fields.length === 0 && originalData.length > 0 && (
          <Box p={1}>
            <Typography
              variant="body2"
              color={'text.secondary'}
              sx={{
                py: 2,
                width: '100%',
                display: 'flex',
                textAlign: '100%',
                justifyContent: 'center',
                borderTop: `1px solid ${theme.palette.divider}`,
                borderBottom: `1px solid ${theme.palette.divider}`,
              }}
            >
              No se encontraron coincidencias, intenta nuevamente.
            </Typography>
          </Box>
        )}
      </Box>
    </>
  )
}

export const FormUsuariosCompartidos = forwardRef(
  FormUsuariosCompartidosComponente
)
