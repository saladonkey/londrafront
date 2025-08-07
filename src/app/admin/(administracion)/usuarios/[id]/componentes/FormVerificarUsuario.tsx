import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
} from '@/components/form'

import { Constantes, regexp } from '@/config/Constantes'
import { useAlerts, useSession } from '@/hooks'
import { Box, Grid, InputAdornment, Typography } from '@mui/material'
import dayjs from 'dayjs'
import { useForm } from 'react-hook-form'
import { DatosUsuarioCiudadania } from '../../types/datosCiudadaniaTypes'
import { InterpreteMensajes } from '@/utils'
import { useEffect, useState } from 'react'
import { LoadingButton } from '@mui/lab'
import { Icono } from '@/components/Icono'
import { useUsuario } from '@/context/UsuarioProvider'

export const TIPO_DOCUMENTO_LABEL: { [key: string]: string } = {
  CI: 'Cédula de identidad',
  CIE: 'Cédula de identidad de extranjero',
}

const optionTipoDocumento = [
  {
    value: 'CI',
    label: TIPO_DOCUMENTO_LABEL['CI'],
    key: 'CI',
  },
  {
    value: 'CIE',
    label: TIPO_DOCUMENTO_LABEL['CIE'],
    key: 'CIE',
  },
]

type EnviarDatos = {
  enviarDatos: (datos: DatosUsuarioCiudadania) => void
}

export default function FormVerificarUsuario({ enviarDatos }: EnviarDatos) {
  const {
    control,
    formState: { isValid, isValidating },
    handleSubmit,
    getValues,
    watch,
    setError,
    clearErrors,
    reset,
    trigger,
  } = useForm({
    defaultValues: {
      tipoDocumento: '',
      nroDocumento: '',
      fechaNacimiento: null,
      nombres: '',
      primerApellido: '',
      segundoApellido: '',
    },
    mode: 'all',
  })
  const datosIniciales = {
    nroDocumento: '',
    tipoDocumento: '',
    fechaNacimiento: '',
    nombres: '',
    primerApellido: '',
    segundoSpellido: '',
    genero: '',
  }
  const { procesandoAccion } = useUsuario()
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const [datosVerificados, setDatosVerificados] = useState<boolean>(false)
  const [verificandoDatos, setVerificandoDatos] = useState<boolean>(false)
  const [limpiarDatos] = useState<DatosUsuarioCiudadania>(datosIniciales)
  const [loadingBoton, setLoadingBoton] = useState<boolean>(false)
  const [documentoExtranjero, setDocumentoExtranjero] = useState<boolean>(false)

  const limpiarformulario = () => {
    reset()
    enviarDatos(limpiarDatos)
    setLoadingBoton(true)
  }
  useEffect(() => {
    setLoadingBoton(false)
  }, [isValid])

  const tipoDocumentoWatch = watch('tipoDocumento')
  const fechaNacimientoWatch = watch('fechaNacimiento')
  const primerApellidoWatch = watch('primerApellido')
  const segundoApellidoWatch = watch('segundoApellido')

  const verificarDatosCiudadania = async (datos: DatosUsuarioCiudadania) => {
    try {
      setVerificandoDatos(true)

      if (datosVerificados) {
        limpiarformulario()
        setDatosVerificados(false)
        return
      }

      const { fechaNacimiento } = datos
      datos.fechaNacimiento = dayjs(fechaNacimiento, 'DD/MM/YYYY').format(
        'YYYY-MM-DD'
      )
      const resultado = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/usuarios-internos/verificar/usuario`,
        tipo: 'POST',
        body: {
          ...datos,
          nombres: datos.nombres.toUpperCase(),
          primerApellido: datos.primerApellido.toUpperCase(),
          segundoApellido: datos.segundoApellido?.toUpperCase(),
        },
      })

      enviarDatos(datos)
      Alerta({ mensaje: InterpreteMensajes(resultado), variant: 'success' })
      setDatosVerificados(true)
    } catch (error) {
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setVerificandoDatos(false)
    }
  }

  const onDocumentoExtranjero = (event: {
    target: { value: string | null }
  }) => {
    if (event.target.value) {
      setDocumentoExtranjero(
        event.target.value === optionTipoDocumento[1].value
      )
    }
  }
  useEffect(() => {
    isValidating && validarApellidos(primerApellidoWatch, segundoApellidoWatch)
    // eslint-disable-next-line
  }, [primerApellidoWatch, segundoApellidoWatch, setError, clearErrors])

  const validarApellidos = (
    primerApellido: string,
    segundoApellido: string
  ) => {
    if (!primerApellido && !segundoApellido) {
      setError('primerApellido', {
        type: 'manual',
        message: 'Este campo es requerido',
      })
      setError('segundoApellido', {
        type: 'manual',
        message: 'Este campo es requerido',
      })
      return false
    } else {
      clearErrors('primerApellido')
      clearErrors('segundoApellido')
      return true
    }
  }

  const handleFormSubmit = async () => {
    const validPrincipal = await trigger([
      'tipoDocumento',
      'nroDocumento',
      'fechaNacimiento',
      'nombres',
    ])

    const validApellidos = validarApellidos(
      primerApellidoWatch,
      segundoApellidoWatch
    )

    if (validPrincipal && validApellidos) {
      await handleSubmit(verificarDatosCiudadania)()
    }
  }

  return (
    <>
      <Grid container spacing={4}>
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <>
              <Typography color={'primary'}>Tipo de documento</Typography>
              <Typography>
                {tipoDocumentoWatch
                  ? TIPO_DOCUMENTO_LABEL[tipoDocumentoWatch]
                  : ''}
              </Typography>
            </>
          </Grid>
        )}
        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <FormInputDropdown
              control={control}
              id="tipoDocumento"
              label={'Tipo de documento'}
              placeholder="Elija una opción"
              name="tipoDocumento"
              options={optionTipoDocumento}
              disabled={datosVerificados || verificandoDatos}
              onChange={onDocumentoExtranjero}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
        )}
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <>
              <Typography color={'primary'}>Nro. documento</Typography>
              <Typography>{getValues('nroDocumento') || ''}</Typography>
            </>
          </Grid>
        )}
        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <FormInputText
              id={'nroDocumento'}
              control={control}
              name="nroDocumento"
              variant="standard"
              label="Nro. documento"
              placeholder="Ejemplo: 456789"
              disabled={datosVerificados || verificandoDatos}
              InputProps={{
                startAdornment: documentoExtranjero && (
                  <InputAdornment position="start">E-</InputAdornment>
                ),
              }}
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  if (!regexp.nroDocumento.test(value)) {
                    return 'El numero de documento no es válido'
                  }
                },
                minLength: {
                  value: 3,
                  message: 'Mínimo 3 caracteres.',
                },
                maxLength: {
                  value: 15,
                  message: 'Máximo 15 caracteres.',
                },
              }}
              upperCase={true}
            />
          </Grid>
        )}
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <>
              <Typography color={'primary'}>Fecha de nacimiento</Typography>
              <Typography>
                {fechaNacimientoWatch
                  ? dayjs(fechaNacimientoWatch).format('DD/MM/YYYY')
                  : ''}
              </Typography>
            </>
          </Grid>
        )}
        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <FormInputDate
              id={'fechaNacimiento'}
              control={control}
              name="fechaNacimiento"
              label="Fecha de nacimiento"
              variant="standard"
              disabled={datosVerificados || verificandoDatos}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
        )}
        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <FormInputText
              id={'nombres'}
              control={control}
              name="nombres"
              label="Nombre(s)"
              disabled={verificandoDatos || datosVerificados}
              upperCase={true}
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
        )}
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <>
              <Typography color={'primary'}>Nombre(s)</Typography>
              <Typography sx={{ textTransform: 'capitalize' }}>
                {getValues('nombres') || ''}
              </Typography>
            </>
          </Grid>
        )}

        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <FormInputText
              id={'primerApellido'}
              control={control}
              name="primerApellido"
              label="Primer apellido"
              disabled={verificandoDatos || datosVerificados}
              upperCase={true}
              rules={{
                validate: (value) => {
                  if (!value && !watch('segundoApellido'))
                    return 'Este campo es requerido'
                },
              }}
            />
          </Grid>
        )}
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <>
              <Typography color={'primary'}>Primer apellido</Typography>
              <Typography sx={{ textTransform: 'capitalize' }}>
                {getValues('primerApellido') || ''}
              </Typography>
            </>
          </Grid>
        )}

        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <FormInputText
              id={'segundoApellido'}
              control={control}
              name="segundoApellido"
              label="Segundo apellido"
              disabled={verificandoDatos || datosVerificados}
              upperCase={true}
              rules={{
                validate: (value) => {
                  if (!value && !watch('primerApellido'))
                    return 'Este campo es requerido'
                },
              }}
            />
          </Grid>
        )}
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <>
              <Typography color={'primary'}>Segundo apellido</Typography>
              <Typography sx={{ textTransform: 'capitalize' }}>
                {getValues('segundoApellido') || ''}
              </Typography>
            </>
          </Grid>
        )}
      </Grid>
      <Box display={'flex'} justifyContent={'end'}>
        <LoadingButton
          loading={verificandoDatos}
          loadingPosition="start"
          variant={datosVerificados ? 'outlined' : 'contained'}
          disabled={loadingBoton || procesandoAccion}
          startIcon={
            datosVerificados ? (
              <Icono color="inherit">clear</Icono>
            ) : (
              <Icono color="inherit">done</Icono>
            )
          }
          onClick={handleFormSubmit}
        >
          {datosVerificados
            ? 'Cambiar'
            : verificandoDatos
              ? 'Verificando...'
              : 'Verificar'}
        </LoadingButton>
      </Box>
    </>
  )
}
