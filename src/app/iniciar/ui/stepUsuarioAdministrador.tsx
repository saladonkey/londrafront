import { FormInputText } from '@/components/form'
import { regexp } from '@/config/Constantes'
import { isValidEmail } from '@/utils/validations'
import { Box, Grid, Typography } from '@mui/material'
import { useFormContext } from 'react-hook-form'
import { VerificaDatosPersonalesCuidadania } from './verificarDatosUsuario'
import React, { useState } from 'react'
import { AlertCustom } from '@/components/alerts/AlertCustom'
import { ConfigurarEntidadType } from '../page'

type Props = { loading: boolean }

export function VistaConfigurarUsuarioAdministrador({ loading }: Props) {
  const { control, getValues } = useFormContext<ConfigurarEntidadType>()
  const [verificado, setVerificado] = useState<boolean>(false)

  return (
    <Grid container direction={'row'} spacing={1}>
      <Box height={'5px'} />
      <Grid item xs={12}>
        <AlertCustom
          mensaje={
            <Typography>
              Ingrese los datos solicitados y presione verificar.
              <br />
              Si el <strong>Nro. documento</strong> tiene complemento entonces
              añada el mismo precedido por un guión.{' '}
              <strong>Ej. 6177879-1K</strong>.
              <br />
              El usuario a registrar sera el{' '}
              <strong>USUARIO ADMINISTRADOR</strong> que tendrá acceso a la
              configuración de la entidad.
            </Typography>
          }
        />
      </Grid>
      <Box height={'20px'} />
      <Grid item xs={12} sm={12} md={12}>
        <Box>
          <VerificaDatosPersonalesCuidadania
            loading={loading}
            handleVerificarIdentidad={(isVerified: boolean) =>
              setVerificado(isVerified)
            }
            datosVerificados={verificado}
            setDatosVerificados={setVerificado}
          />
        </Box>
      </Grid>

      <Grid item xs={12} sm={12} md={12}>
        <Box height={'20px'} />
        <Box mb={2} mt={2}>
          <Typography variant="h6">Datos de contacto</Typography>
        </Box>
        <Box height={'10px'} />
        <Grid container spacing={{ xs: 2, sm: 2, md: 2 }} direction="row">
          <Grid item xs={12} sm={6} md={6}>
            <FormInputText
              id={'telefono'}
              control={control}
              name="administrador.persona.telefono"
              label="Teléfono"
              placeholder="Ejemplo: 78901234"
              disabled={loading || !verificado}
              inputProps={{ maxLength: 8 }}
              rules={{
                pattern: {
                  value: regexp.phone,
                  message:
                    '(Formato incorrecto) este campo solo admite números de teléfono y/o celulares (8 dígitos)',
                },
                required: 'Este campo es requerido',
                maxLength: {
                  value: 8,
                  message: 'Número no puede ser MAYOR a 8 dígitos',
                },
                minLength: {
                  value: 8,
                  message: 'Número no puede ser MENOR a 8 dígitos',
                },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={6}>
            <FormInputText
              id={'correoElectronico'}
              control={control}
              name="administrador.correoElectronico"
              label="Correo electrónico"
              placeholder="Ejemplo: usuario@gmail.com"
              disabled={loading || !verificado}
              rules={{
                required: 'Este campo es requerido',
                minLength: {
                  value: 3,
                  message: 'El campo debe tener mínimo 3 caracteres.',
                },
                maxLength: {
                  value: 100,
                  message: 'El campo debe tener máximo 100 caracteres',
                },
                validate: (value) => {
                  if (
                    value &&
                    !isValidEmail(
                      value || getValues('administrador.correoElectronico')
                    )
                  )
                    return 'No es un correo válido'
                },
              }}
            />
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  )
}
