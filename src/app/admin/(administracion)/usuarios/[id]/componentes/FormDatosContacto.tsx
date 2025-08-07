import { Icono } from '@/components/Icono'
import {
  Box,
  Button,
  Card,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { FormInputText } from '@/components/form'
import { isValidEmail } from '@/utils/validations'
import { regexp } from '@/config/Constantes'
import { useUsuario } from '@/context/UsuarioProvider'
import { LoadingButton } from '@mui/lab'
import { useForm } from 'react-hook-form'
import { useEffect } from 'react'
import { EtiquetaResponsiveGrid } from '@/components/etiquetaContenido/EtiquetaResponsiveGrid'

export type FormModel = {
  idUsuario?: string
  correoElectronico: string
  telefono: string

  // Info para controlar el modo edición
  _modoEdicion: boolean
}

type Props = {
  idUsuario?: string
  paraPerfil?: boolean
  onChange?: () => void
}

export const FormDatosContacto = ({
  idUsuario,
  onChange,
  paraPerfil,
}: Props) => {
  const {
    editando,
    accionModificarContacto,
    copiaDatosContacto,
    activarEdicion,
    desactivarEdicion,
    procesandoAccion,
  } = useUsuario()
  const { setValue, getValues, control, watch, reset, handleSubmit } =
    useForm<FormModel>({
      mode: 'onChange',
    })

  const modoEdicionWatch = watch('_modoEdicion')
  const correoElectronicoWatch = watch('correoElectronico')
  const telefonoWatch = watch('telefono')

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const handleSubmitGuardar = async (datosContacto: FormModel) => {
    if (idUsuario && onChange) {
      const resultado = await accionModificarContacto(datosContacto)
      if (resultado.success) {
        onChange()
      }
    }
  }

  useEffect(() => {
    reset({ ...copiaDatosContacto })
    desactivarEdicion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiaDatosContacto])

  if (!copiaDatosContacto) return <></>

  return (
    <form>
      <Card
        sx={{
          borderRadius: xs ? 2 : 0,
          border: `solid 1px ${theme.palette.divider}`,
          p: xs ? 1 : 2,
          bgcolor: theme.palette.background.paper,
          overflow: 'auto',
        }}
      >
        <Box m={1}>
          <Typography variant="h6">Datos de contacto</Typography>
        </Box>

        <Grid container>
          <EtiquetaResponsiveGrid
            mostrar={!modoEdicionWatch}
            label={'Correo Electrónico'}
            texto={correoElectronicoWatch || '-'}
          />

          {modoEdicionWatch && (
            <Grid item xs={12} sm={6} md={4} p={1}>
              <FormInputText
                id={'correoElectronico'}
                control={control}
                name="correoElectronico"
                variant="standard"
                label="Correo electrónico"
                disabled={procesandoAccion}
                rules={{
                  required: 'Este campo es requerido',
                  minLength: {
                    value: 3,
                    message: 'El campo debe tener mínimo 3 caracteres',
                  },
                  maxLength: {
                    value: 100,
                    message: 'El campo debe tener máximo 100 caracteres',
                  },
                  validate: (value) => {
                    if (
                      value &&
                      !isValidEmail(value || getValues().correoElectronico)
                    )
                      return 'No es un correo válido'
                  },
                }}
              />
            </Grid>
          )}

          <EtiquetaResponsiveGrid
            mostrar={!modoEdicionWatch}
            label={'Teléfono'}
            texto={telefonoWatch || '-'}
          />

          {modoEdicionWatch && (
            <Grid item xs={12} sm={6} md={4} p={1}>
              <FormInputText
                id={'telefono'}
                control={control}
                name="telefono"
                variant="standard"
                disabled={procesandoAccion}
                label="Teléfono"
                rules={{
                  validate: (value) => {
                    if (!regexp.phone.test(value)) {
                      return 'Celular debe empezar con 6 o 7 y debe tener 8 dígitos'
                    }
                    return true
                  },
                }}
              />
            </Grid>
          )}
        </Grid>

        <Box display={'flex'} justifyContent={'right'}>
          <Box p={1}>
            {modoEdicionWatch && idUsuario && (
              <Button
                variant="outlined"
                onClick={() => {
                  reset({ ...copiaDatosContacto })
                  desactivarEdicion()
                }}
                disabled={procesandoAccion}
                startIcon={<Icono color="inherit">close</Icono>}
                sx={{ mr: 1 }}
              >
                Cancelar
              </Button>
            )}
            {modoEdicionWatch && (
              <LoadingButton
                variant="contained"
                disabled={!idUsuario}
                loading={procesandoAccion}
                loadingPosition="start"
                startIcon={<Icono color="inherit">save</Icono>}
                type="button"
                onClick={handleSubmit(handleSubmitGuardar)}
              >
                {procesandoAccion ? 'Guardando...' : 'Guardar'}
              </LoadingButton>
            )}
            {!modoEdicionWatch && !paraPerfil && (
              <Button
                variant="contained"
                onClick={() => {
                  setValue('_modoEdicion', true)
                  activarEdicion()
                }}
                disabled={!idUsuario || editando}
                startIcon={<Icono color="inherit">edit</Icono>}
              >
                Editar
              </Button>
            )}
          </Box>
        </Box>
      </Card>
    </form>
  )
}
