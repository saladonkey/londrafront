import {
  alpha,
  Box,
  Button,
  Collapse,
  Typography,
  useTheme,
} from '@mui/material'
import { FormInputCheckbox, FormInputDate, optionType } from '@/components/form'
import { useFieldArray, useForm } from 'react-hook-form'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import { useDebouncedCallback } from 'use-debounce'
import { UsuariosCompartirType } from '@/types/compartirTypes'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
import { usuariosParaCompartirType } from '@/context/CompartirProvider'
import { Icono } from '@/components/Icono'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { TableModelUsuarioCompartir } from '../usuarios-compartidos/FormUsuariosCompartidos'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import dayjs from 'dayjs'
import { useState } from 'react'
import TituloCompartir from '../titulo-compartir/TituloCompartir'

const fechaActual = dayjs().startOf('day')

const RenderOptionUsuario = ({ option }: { option: optionType }) => {
  const cargo = String(option.metadata?.cargo || '')
  const genero = String(option.metadata?.genero || '')
  const tipo = String(option.metadata?.tipo || '')
  const theme = useTheme()

  // const srcFoto = String(option.metadata?.srcFoto || '')

  return (
    <UsuarioCustomV2
      genero={genero}
      id={option.value}
      titulo2={cargo}
      titulo={option.label}
      //srcFotoPerfil={srcFoto}
      tituloReact={
        tipo &&
        option.disabled && (
          <Box
            ml={'auto'}
            sx={{
              border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              borderRadius: 2,
              alignItems: 'center',
              display: 'flex',
            }}
          >
            <Icono sx={{ fontSize: '18px', ml: 0.5 }} color={'inherit'}>
              how_to_reg
            </Icono>
            <Typography variant={'subtitle2'} mr={0.5} ml={0.3} my={0}>
              {tipo}
            </Typography>
          </Box>
        )
      }
    />
  )
}

type Props = {
  loading?: boolean
  setLoading: (value: boolean) => void
  usuarios: usuariosParaCompartirType
  filtro: (nombre?: string) => void
  accionAgregarUsuarios: (
    usuarios: TableModelUsuarioCompartir[]
  ) => Promise<boolean>
}

export type FormUsuarioCompartirCRUDType = {
  usuario: optionType | null
}
export const FormAgregarUsuarioCompartir = ({
  loading,
  setLoading,
  usuarios,
  filtro,
  accionAgregarUsuarios,
}: Props) => {
  const theme = useTheme()
  const [error, setError] = useState<string>('')
  const [updateKey, setUpdateKey] = useState(0)
  const { control: controlUsuario, reset: resetUsuario } =
    useForm<FormUsuarioCompartirCRUDType>({
      defaultValues: {
        usuario: null,
      },
      mode: 'onChange',
    })

  const accionCorrecta = (usuario: optionType) => {
    setLoading(true)
    if (usuario.value) {
      setError(usuario.label)
      resetUsuario({
        usuario: null,
      })
      const user: UsuariosCompartirType = {
        idUsuario: usuario.value,
        nombre: usuario.label,
        cargo: String(usuario.metadata?.cargo || ''),
        fechaExpiracion: null,
        genero: String(usuario.metadata?.genero || ''),
        srcFoto: String(usuario.metadata?.srcFoto || ''),
      }

      const nuevoUsuario: TableModelUsuarioCompartir = {
        ...user,
        idUsuario: user.idUsuario,
        _modoEdicion: true,
        fechaExpiracionIndefinido: true,
        fechaExpiracion: null,
      }

      const existe = fields.some(
        (user) => user.idUsuario === nuevoUsuario.idUsuario
      )
      if (!existe) {
        append(nuevoUsuario)
      }
      filtro()
    }
    setLoading(false)
    setUpdateKey((prev) => prev + 1)
  }

  const accionCancelar = () => {
    reset({ usuariosAgregar: [] })
  }

  const debouncedUsuarios = useDebouncedCallback((nombre?: string) => {
    if (nombre && error !== nombre) filtro(nombre)
  }, 1000)

  const { handleSubmit, control, setValue, watch, clearErrors, reset } =
    useForm<{
      usuariosAgregar: TableModelUsuarioCompartir[]
    }>({ defaultValues: { usuariosAgregar: [] } })

  const { fields, remove, append } = useFieldArray({
    control,
    name: 'usuariosAgregar',
  })

  const accionEliminarUsuario = (req: {
    idUsuario: string
    rowIndex: number
  }) => {
    remove(req.rowIndex)
  }

  const accionCompartir = async (data: {
    usuariosAgregar: TableModelUsuarioCompartir[]
  }) => {
    const { usuariosAgregar } = data
    const esCorrecto = await accionAgregarUsuarios(usuariosAgregar)
    if (esCorrecto) {
      reset({ usuariosAgregar: [] })
    }
  }

  const loadingGeneral = fields.some((_, index) => {
    const fechaExpiracionIndefinidoWatch = watch(
      `usuariosAgregar.${index}.fechaExpiracionIndefinido`
    )
    const fechaExpiracionWatch = watch(
      `usuariosAgregar.${index}.fechaExpiracion`
    )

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
    return loading || esRequerido || fechaEsInvalida
  })

  return (
    <Box>
      <TituloCompartir titulo="Agregar usuario" theme={theme} ocultarBorde />
      <Box
        sx={{
          width: '100%',
          px: 2,
        }}
      >
        <Box key={updateKey}>
          <FormInputAutocomplete
            id={`usuario`}
            name={`usuario`}
            control={controlUsuario}
            label=""
            placeholder="Elija un usuario para compartir"
            disabled={loading}
            options={usuarios.data}
            getOptionLabel={(option) => option.label}
            totalDatos={usuarios.total}
            isOptionEqualToValue={(option, value) => {
              return option.value === value.value
            }}
            onChange={(option: any) => {
              if (option) {
                accionCorrecta(option)
              }
            }}
            onInputChange={(event, value) => {
              debouncedUsuarios(value)
            }}
            renderOption={(option: optionType) => (
              <RenderOptionUsuario option={option} />
            )}
            getOptionDisabled={(option) => Boolean(option.disabled)}
          />
        </Box>
      </Box>
      <form onSubmit={handleSubmit(accionCompartir)}>
        {fields.map((user, rowIndex: number) => {
          const fechaExpiracionIndefinidoWatch = watch(
            `usuariosAgregar.${rowIndex}.fechaExpiracionIndefinido`
          )
          const fechaExpiracionWatch = watch(
            `usuariosAgregar.${rowIndex}.fechaExpiracion`
          )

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

          return (
            <Box
              key={`add-usuarios-${rowIndex}-${user.idUsuario}`}
              sx={{
                px: 2,
                py: 0.5,
                display: 'flex',
                alignItems: 'center',
                bgcolor: user._modoEdicion
                  ? alpha(theme.palette.primary.main, 0.01)
                  : {},
                gap: 1,
                '&:hover': {
                  bgcolor: alpha(theme.palette.grey[500], 0.1),
                },
              }}
            >
              <UsuarioCustomV2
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
                        id={`usuariosAgregar.${rowIndex}.fechaExpiracion`}
                        name={`usuariosAgregar.${rowIndex}.fechaExpiracion`}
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
                          id={`usuariosAgregar.${rowIndex}.fechaExpiracionIndefinido`}
                          name={`usuariosAgregar.${rowIndex}.fechaExpiracionIndefinido`}
                          control={control}
                          label="Indefinido"
                          onChange={(checked) => {
                            if (checked) {
                              setValue(
                                `usuariosAgregar.${rowIndex}.fechaExpiracion`,
                                null
                              )
                              clearErrors(
                                `usuariosAgregar.${rowIndex}.fechaExpiracion`
                              )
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
                        titulo={'Eliminar'}
                        color={'secondary'}
                        sx={{
                          color: loading
                            ? theme.palette.divider
                            : theme.palette.error.main,
                        }}
                        desactivado={loading}
                        fontSize={'small'}
                        icono={'delete'}
                        padingIconButon="3px"
                        border={`1px solid ${alpha(
                          loading
                            ? theme.palette.divider
                            : theme.palette.error.main,
                          0.4
                        )}`}
                        accion={() => {
                          const { idUsuario } = user
                          accionEliminarUsuario({ idUsuario, rowIndex })
                        }}
                      />
                    </Box>
                  </Box>
                </Collapse>
              </Box>
            </Box>
          )
        })}

        {fields.length > 0 && (
          <Box sx={{ display: 'flex', px: 1 }}>
            <Box ml="auto">
              <Button
                id={`cancelar-compartir`}
                variant={'outlined'}
                disabled={loading}
                sx={{ mr: 1, my: 1 }}
                size={'small'}
                onClick={accionCancelar}
                startIcon={<Icono color="inherit">close</Icono>}
              >
                <Typography noWrap>CANCELAR</Typography>
              </Button>

              <Button
                type={'submit'}
                id={`accion-compartir-usuarios`}
                variant={'contained'}
                disabled={loadingGeneral}
                sx={{ mr: 1 }}
                size={'small'}
                startIcon={<Icono color="inherit">share</Icono>}
              >
                <Typography noWrap>COMPARTIR</Typography>
              </Button>
            </Box>
          </Box>
        )}
      </form>
    </Box>
  )
}
