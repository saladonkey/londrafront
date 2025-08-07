import { TIPO_DOCUMENTO_LABEL } from '@/app/admin/(administracion)/usuarios/[id]/componentes/FormVerificarUsuario'
import { Icono } from '@/components/Icono'
import {
  FormInputDate,
  FormInputDropdown,
  FormInputText,
} from '@/components/form'
import { Constantes, regexp } from '@/config/Constantes'
import { useAlerts } from '@/hooks'
import { Servicios } from '@/services'
import { InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import { LoadingButton } from '@mui/lab'
import { Grid, InputAdornment, Typography } from '@mui/material'
import { Box } from '@mui/system'
import dayjs from 'dayjs'
import React, { useEffect, useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { ConfigurarEntidadType } from '../page'
import { DatosUsuarioCiudadania } from '@/app/admin/(administracion)/usuarios/types/datosCiudadaniaTypes'

export type DatosPersona = {
  nombres: string
  primerApellido: string
  segundoApellido: string
  nroDocumento: string
  fechaNacimiento: string
  telefono: string
  genero: string
}

type Props = {
  loading: boolean
  handleVerificarIdentidad: (verificado: boolean) => void
  datosVerificados: boolean
  setDatosVerificados: (verificado: boolean) => void
}

const generos = [
  { name: 'Femenino', value: 'F' },
  { name: 'Masculino', value: 'M' },
]

const optionTipoDocumento = [
  { key: 'CI', value: 'CI', label: 'Cédula de identidad' },
  { key: 'CIE', value: 'CIE', label: 'Cédula de identidad de extranjero' },
]

export const VerificaDatosPersonalesCuidadania = ({
  loading,
  handleVerificarIdentidad,
  datosVerificados,
  setDatosVerificados,
}: Props) => {
  const { Alerta } = useAlerts()
  const [verificandoDatos, setVerificandoDatos] = useState<boolean>(false)

  const [documentoExtranjero, setDocumentoExtranjero] = useState<boolean>(false)

  const {
    control,
    setValue,
    getValues,
    watch,
    trigger,
    clearErrors,
    setError,
    formState: { isValidating },
  } = useFormContext<ConfigurarEntidadType>()

  const tipoDocumentoWatch = watch('administrador.persona.tipoDocumento')
  const fechaNacimientoWatch = watch('administrador.persona.fechaNacimiento')
  const nombresWatch = watch('administrador.persona.nombres')
  const primerApellidoWatch = watch('administrador.persona.primerApellido')
  const segundoApellidoWatch = watch('administrador.persona.segundoApellido')

  const verificarCD = async (datos: DatosUsuarioCiudadania) => {
    try {
      setVerificandoDatos(true)
      const respuesta = await Servicios.post({
        url: `${Constantes.baseUrl}/admin/usuarios-internos/verificar`,
        body: {
          ...datos,
          nombres: datos.nombres.toUpperCase(),
          primerApellido: datos.primerApellido.toUpperCase(),
          segundoApellido: datos.segundoApellido?.toUpperCase(),
        },
      })
      setValue('administrador.persona.nombres', datos.nombres || '')
      setValue(
        'administrador.persona.primerApellido',
        datos.primerApellido || ''
      )
      setValue(
        'administrador.persona.segundoApellido',
        datos.segundoApellido || ''
      )

      clearErrors('administrador.correoElectronico')
      clearErrors('administrador.persona.telefono')

      setDatosVerificados(true)
      handleVerificarIdentidad(true)
      Alerta({ mensaje: InterpreteMensajes(respuesta), variant: 'success' })
    } catch (e) {
      imprimir(`Error al verificar usuario: ${JSON.stringify(e)}`)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      setDatosVerificados(false)
    } finally {
      setVerificandoDatos(false)
    }
  }

  const handleVerificar = async () => {
    const formP = await trigger([
      'administrador.persona.nroDocumento',
      'administrador.persona.fechaNacimiento',
      'administrador.persona.tipoDocumento',
      'administrador.persona.nombres',
    ])
    const formIsValid = validarApellidos(
      primerApellidoWatch,
      segundoApellidoWatch
    )

    if (!(formIsValid && formP)) return
    await verificarCD({
      nroDocumento: getValues().administrador.persona.nroDocumento,
      fechaNacimiento: getValues().administrador.persona.fechaNacimiento,
      nombres: getValues().administrador.persona.nombres,
      primerApellido: getValues().administrador.persona.primerApellido,
      segundoApellido: getValues().administrador.persona.segundoApellido,
      tipoDocumento: getValues().administrador.persona.tipoDocumento,
    })
  }

  const handleCambiar = () => {
    setValue('administrador.persona.tipoDocumento', '')
    setValue('administrador.persona.nroDocumento', '')
    setValue('administrador.persona.fechaNacimiento', '')
    setValue('administrador.persona.nombres', '')
    setValue('administrador.persona.primerApellido', '')
    setValue('administrador.persona.segundoApellido', '')
    setValue('administrador.persona.genero', '')
    setValue('administrador.correoElectronico', '')
    setValue('administrador.persona.telefono', '')
    clearErrors('administrador.correoElectronico')
    clearErrors('administrador.persona.telefono')
    setDatosVerificados(false)
    handleVerificarIdentidad(false)
  }

  useEffect(() => {
    setDatosVerificados(!!getValues().administrador.persona.nombres)
    // eslint-disable-next-line
  }, [])

  useEffect(() => {
    isValidating && validarApellidos(primerApellidoWatch, segundoApellidoWatch)
    // eslint-disable-next-line
  }, [primerApellidoWatch, segundoApellidoWatch, setError, clearErrors])

  const onDocumentoExtranjero = (event: {
    target: { value: string | null }
  }) => {
    if (event.target.value) {
      setDocumentoExtranjero(
        event.target.value === optionTipoDocumento[1].value
      )
    }
  }

  const validarApellidos = (
    primerApellido: string,
    segundoApellido: string
  ) => {
    if (!primerApellido && !segundoApellido) {
      setError('administrador.persona.primerApellido', {
        type: 'manual',
        message: 'Este campo es requerido',
      })
      setError('administrador.persona.segundoApellido', {
        type: 'manual',
        message: 'Este campo es requerido',
      })
      return false
    } else {
      clearErrors('administrador.persona.primerApellido')
      clearErrors('administrador.persona.segundoApellido')
      return true
    }
  }
  return (
    <Box id="verificar-con-ciudadania">
      <Box mb={2} mt={2}>
        <Typography variant="h6">Datos personales</Typography>
      </Box>
      <Grid container direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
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
          <Grid item xs={12} sm={6} md={4}>
            <FormInputDropdown
              id={'tipoDocumento'}
              control={control}
              name="administrador.persona.tipoDocumento"
              label="Tipo de documento"
              placeholder="Elija una opción"
              options={optionTipoDocumento}
              disabled={verificandoDatos || loading}
              onChange={onDocumentoExtranjero}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
        )}
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <>
              <Typography color={'primary'}>Nro. documento</Typography>
              <Typography>
                {getValues('administrador.persona.nroDocumento') || ''}
              </Typography>
            </>
          </Grid>
        )}
        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4}>
            <FormInputText
              id={'nroDocumento'}
              control={control}
              name="administrador.persona.nroDocumento"
              label="Nro. Documento"
              placeholder="Ejemplo: 456789"
              disabled={verificandoDatos || datosVerificados}
              upperCase={true}
              InputProps={{
                startAdornment: documentoExtranjero && (
                  <InputAdornment position="start">E-</InputAdornment>
                ),
              }}
              rules={{
                required: 'Este campo es requerido',
                validate: (value) => {
                  if (!regexp.nroDocumento.test(value)) {
                    return 'El numero de documento no es válido.'
                  }
                },
                minLength: { value: 3, message: 'Mínimo 3 caracteres.' },
                maxLength: { value: 15, message: 'Máximo 15 caracteres.' },
              }}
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
          <Grid item xs={12} sm={6} md={4} pr={1}>
            <FormInputDate
              id={'fechaNacimiento'}
              control={control}
              name="administrador.persona.fechaNacimiento"
              label="Fecha de nacimiento"
              disabled={verificandoDatos || datosVerificados}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
        )}
        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4}>
            <FormInputText
              id={'nombres'}
              control={control}
              name="administrador.persona.nombres"
              label="Nombre(s)"
              disabled={verificandoDatos || datosVerificados}
              upperCase={true}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
        )}
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4} lg={4} mb={2}>
            <>
              <Typography color={'primary'}>Nombre(s)</Typography>
              <Typography>{nombresWatch}</Typography>
            </>
          </Grid>
        )}

        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4}>
            <FormInputText
              id={'primerApellido'}
              control={control}
              name="administrador.persona.primerApellido"
              label="Primer apellido"
              disabled={verificandoDatos || datosVerificados}
              upperCase={true}
              rules={{
                validate: (value) => {
                  if (!value && !watch('administrador.persona.segundoApellido'))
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
              <Typography>{primerApellidoWatch}</Typography>
            </>
          </Grid>
        )}

        {!datosVerificados && (
          <Grid item xs={12} sm={6} md={4}>
            <FormInputText
              id={'segundoApellido'}
              control={control}
              name="administrador.persona.segundoApellido"
              label="Segundo apellido"
              disabled={verificandoDatos || datosVerificados}
              upperCase={true}
              rules={{
                validate: (value) => {
                  if (!value && !watch('administrador.persona.primerApellido'))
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
              <Typography>{segundoApellidoWatch}</Typography>
            </>
          </Grid>
        )}
        <Grid
          item
          xs={12}
          sm={12}
          md={12}
          style={{ display: 'grid', placeItems: 'end', paddingTop: '20px' }}
        >
          <LoadingButton
            id="btn-verificar"
            loading={verificandoDatos}
            loadingPosition="start"
            variant={datosVerificados ? 'outlined' : 'contained'}
            disabled={verificandoDatos}
            startIcon={
              datosVerificados ? (
                <Icono color="inherit">clear</Icono>
              ) : (
                <Icono color="inherit">done</Icono>
              )
            }
            onClick={datosVerificados ? handleCambiar : handleVerificar}
          >
            {datosVerificados
              ? 'Cambiar'
              : verificandoDatos
                ? 'Verificando...'
                : 'Verificar'}
          </LoadingButton>
        </Grid>
      </Grid>

      <Grid container direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
        {datosVerificados && (
          <Grid item xs={12} sm={6} md={4}>
            <FormInputDropdown
              id={'genero'}
              name="administrador.persona.genero"
              control={control}
              label="Género"
              placeholder="Elija una opción"
              disabled={loading}
              options={generos.map((tipos) => ({
                key: tipos.value,
                value: tipos.value,
                label: tipos.name,
              }))}
              rules={{ required: 'Este campo es requerido' }}
            />
          </Grid>
        )}
      </Grid>
    </Box>
  )
}
