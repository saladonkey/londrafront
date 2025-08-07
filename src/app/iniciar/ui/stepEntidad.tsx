import { FormInputRadioIcon, FormInputText } from '@/components/form'
import { Constantes } from '@/config/Constantes'
import { useAlerts } from '@/hooks'
import { Servicios } from '@/services'
import { InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'
import {
  Box,
  Grid,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
  styled,
  CardActionArea,
  alpha,
  InputLabel,
} from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { EntidadOptionType } from '../types/entidadesTypes'
import { FormInputAutocomplete } from '@/components/form/FormInputAutocomplete'
import ProfileBanner from '@/components/profile-banner/ProfileBanner'
import { ConfigurarEntidadType } from '../page'
import ThemeSwitcherButton from '@/components/botones/ThemeSwitcherButton'
import { AlertCustom } from '@/components/alerts/AlertCustom'
import { customColors } from '@/themes/custom-colors'
import { useThemeContext } from '@/themes/ThemeRegistry'

export function VistaConfigurarEntidad() {
  const theme = useTheme()
  const lg = useMediaQuery(theme.breakpoints.down('lg'))

  const [entidadesData, setEntidadesData] = useState<EntidadOptionType[]>([])

  const { customColor, themeMode, themeColor } = useThemeContext()
  const isDarkMode = theme.palette.mode === 'dark'
  const paperColor = theme.palette.background.paper
  const defaultColor = theme.palette.background.default

  //alertas
  const { Alerta } = useAlerts()

  const { control, setValue, clearErrors, watch } =
    useFormContext<ConfigurarEntidadType>()

  const nombreEntidadWatch = watch('entidad.idEntidad.metadata.nombre')
  const siglaEntidadWatch = watch('entidad.idEntidad.metadata.sigla')

  // autocompletes
  const [loadingAutoComplete, setLoadingAutoComplete] = useState<boolean>(false)

  const obtenerEntidades = async () => {
    try {
      setLoadingAutoComplete(true)
      const respuesta = await Servicios.get({
        url: `${Constantes.baseUrl}/admin/configuracion-inicial/entidades-publicas`,
      })
      setEntidadesData(respuesta?.datos)
    } catch (e) {
      imprimir(`Error al obtener entidades: ${e}`)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingAutoComplete(false)
    }
  }

  const BoxStyle = styled(CardActionArea)(({ theme }) => ({
    height: 48,
    width: 48,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: theme.palette.text.disabled,
    border: isDarkMode
      ? `solid 1px ${paperColor}`
      : `solid 1px ${defaultColor}`,
    borderRadius: Number(theme.shape.borderRadius) * 1.25,
  }))

  useEffect(() => {
    obtenerEntidades().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <Box>
        <ProfileBanner
          tituloPrincipal={siglaEntidadWatch || ''}
          tituloSecundario={nombreEntidadWatch || ''}
          icono="apartment"
        />
      </Box>

      <Box p={2} />

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <FormInputAutocomplete
            id={'entidad.idEntidad'}
            control={control}
            name="entidad.idEntidad"
            label="Entidad Gob.bo"
            placeholder="Elija una opción"
            loading={loadingAutoComplete}
            searchIcon
            selectOnFocus
            newValues
            forcePopupIcon
            options={entidadesData.map((entidad) => ({
              key: `${entidad.id}`,
              value: `${entidad.id}`,
              label: `${entidad.nombre} - ${entidad.sigla}`,
              metadata: {
                nombre: entidad.nombre,
                sigla: entidad.sigla,
              },
            }))}
            isOptionEqualToValue={(option, value) =>
              option.value === value.value
            }
            getOptionLabel={(option) => option.label}
            renderOption={(option) => (
              <Typography noWrap>{option.label}</Typography>
            )}
            onChange={(keys: any) => {
              if (keys) {
                const current = entidadesData.find(
                  (entidad) => `${entidad.id}` === keys.key
                )
                if (!current) return
                setValue('entidad.sigla', current.sigla ?? '')
                clearErrors('entidad.sigla')
              } else {
                setValue('entidad.sigla', '')
              }
            }}
            rules={{
              required: 'Este campo es requerido',
            }}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <FormInputText
            id={'entidad.sigla'}
            control={control}
            name="entidad.sigla"
            label="Sigla de la entidad"
            disabled
            upperCase={true}
            rules={{
              required: 'Este campo es requerido',
              maxLength: {
                value: 15,
                message: 'Máximo 15 caracteres',
              },
            }}
          />
        </Grid>
      </Grid>

      <Box p={2} />
      <Stack spacing={1.5} pt={2}>
        <InputLabel>Color de contraste</InputLabel>
        <Grid container>
          {customColors.map((color: any) => {
            const colorValue = themeMode === 'dark' ? color.dark : color.light
            const isSelected = themeColor === color.name
            return (
              <Grid key={colorValue} item p={'2px'}>
                <BoxStyle
                  sx={{
                    ...(isSelected && {
                      bgcolor: alpha(colorValue, 0.1),
                      borderColor: alpha(colorValue, 0.2),
                    }),
                  }}
                  onClick={() => {
                    customColor(color.name)
                  }}
                >
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      bgcolor: colorValue,
                      transition: (theme) =>
                        theme.transitions.create('all', {
                          easing: theme.transitions.easing.easeInOut,
                          duration: theme.transitions.duration.shorter,
                        }),
                      ...(isSelected && { transform: 'none' }),
                    }}
                  />
                </BoxStyle>
              </Grid>
            )
          })}
        </Grid>
      </Stack>

      <Box p={2} />

      <AlertCustom
        mensaje={
          <Typography>
            Haz clic en el botón <ThemeSwitcherButton /> para activar el modo{' '}
            {theme.palette.mode === 'dark' ? 'claro' : 'oscuro'}.
          </Typography>
        }
      />

      <Box p={2} />

      <Grid container>
        <Grid item xs={12} sm={12} md={12} lg={8}>
          <FormInputRadioIcon
            id={'entidad.tipo'}
            name="entidad.tipo"
            control={control}
            label="Tipo de entidad"
            options={[
              {
                value: 'NACIONAL',
                label: 'Nacional',
                descripcion:
                  'La entidad no cuenta con regionales y solo existe una administración en el país.',
                srcImage:
                  theme.palette.mode === 'dark'
                    ? `${Constantes.sitePath}/tipo-entidad/bolivia_nacional_dark.svg`
                    : `${Constantes.sitePath}/tipo-entidad/bolivia_nacional.svg`,
              },
              {
                value: 'REGIONAL',
                label: 'Regional',
                descripcion:
                  'La entidad tiene más de una regional en el país y cada regional se organiza de forma independiente.',
                srcImage:
                  theme.palette.mode === 'dark'
                    ? `${Constantes.sitePath}/tipo-entidad/bolivia_regional_dark.svg`
                    : `${Constantes.sitePath}/tipo-entidad/bolivia_regional.svg`,
              },
            ]}
            rules={{ required: 'Este campo es requerido' }}
          />
        </Grid>

        {!lg && (
          <Grid item lg={4}>
            <div
              style={{
                backgroundImage: `url(${Constantes.sitePath}/img/londra-inicio.png)`,
                backgroundRepeat: 'no-repeat',
                backgroundSize: 'contain',
                height: '244px',
                width: '244px',
                bottom: 0,
                right: 0,
              }}
            ></div>
          </Grid>
        )}
      </Grid>
    </>
  )
}
