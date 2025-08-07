import React, { ReactElement } from 'react'
import {
  Box,
  Typography,
  TypographyPropsVariantOverrides,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Variant } from '@mui/material/styles/createTypography'
import { OverridableStringUnion } from '@mui/types'
import { TextoTruncado } from './TextoTruncado'
import { paramSolicitante } from '@/types/hojaRutaTypes'

type VariantType = OverridableStringUnion<
  Variant | 'inherit',
  TypographyPropsVariantOverrides
>

type Props = {
  //contenedor
  maxWidth?: string
  minWidth?: string
  margin?: string
  flexDirectionColum?: boolean
  contenidoLineas?: number

  //tipo solicitante
  tipoSolicitante?: string | undefined
  variantTipoSolicitante?: VariantType
  colorTipoSolicitante?: string
  iconoTipoSolicitante?: string

  //persona
  persona?: string | undefined
  variantPersona?: VariantType
  colorPersona?: string
  iconoPersona?: string

  //fecha
  fecha?: string
  variantFecha?: VariantType
  colorFecha?: string
  iconoFecha?: string

  //entidad
  entidad?: string
  variantEntidad?: VariantType
  colorEntidad?: string
  iconoEntidad?: string
}

export const RemitenteCustom = ({
  //contenedor
  maxWidth = '100%',
  minWidth = '100px',
  margin = '0px 0px 0px 0px',
  flexDirectionColum = true,
  contenidoLineas = 1,
  //tipo solicitante
  tipoSolicitante,
  variantTipoSolicitante = 'inherit',
  colorTipoSolicitante,
  iconoTipoSolicitante,
  //persona
  persona,
  variantPersona = 'inherit',
  colorPersona,
  iconoPersona,
  //entidad
  entidad,
  variantEntidad = 'inherit',
  colorEntidad,
  iconoEntidad,
  //fecha
  fecha,
  variantFecha = 'caption',
  colorFecha = 'text.disabled',
  iconoFecha = 'insert_invitation',
}: Props): ReactElement => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const obtenerTipoSolicitante = (
    tipoSolicitante: string | undefined
  ): string => {
    switch (tipoSolicitante) {
      case paramSolicitante.ENTIDAD_PRIVADA:
        return 'Entidad Privada/Otro'
      case paramSolicitante.ENTIDAD_PUBLICA:
        return 'Entidad Pública'
      case paramSolicitante.PERSONA_NATURAL:
        return 'Persona Natural'
      case paramSolicitante.USUARIO_INTERNO:
        return 'Usuario Interno'
      default:
        return ''
    }
  }
  return (
    <Box
      sx={{
        display: 'flex',
        margin: margin,
        maxWidth: maxWidth,
        minWidth: minWidth,
        flexDirection: flexDirectionColum ? 'column' : xs ? 'column' : 'row',
      }}
    >
      {tipoSolicitante && (
        <TextoTruncado
          text={obtenerTipoSolicitante(tipoSolicitante)}
          variant={variantTipoSolicitante}
          color={colorTipoSolicitante}
          icono={iconoTipoSolicitante}
          contenidoLineas={contenidoLineas}
          flexDirectionColum={flexDirectionColum}
          iconoTooltip={'check'}
          label={'Tipo solicitante'}
        />
      )}
      {persona && (
        <TextoTruncado
          text={persona}
          variant={variantPersona}
          color={colorPersona}
          icono={iconoPersona}
          contenidoLineas={contenidoLineas}
          flexDirectionColum={flexDirectionColum}
          iconoTooltip={'person'}
          label={'Usuario'}
        />
      )}
      {fecha && (
        <TextoTruncado
          text={fecha}
          variant={variantFecha}
          color={colorFecha}
          icono={iconoFecha}
          contenidoLineas={contenidoLineas}
          flexDirectionColum={flexDirectionColum}
          iconoTooltip={'insert_invitation'}
          label={'fecha creación'}
        />
      )}

      {entidad && tipoSolicitante !== paramSolicitante.PERSONA_NATURAL && (
        <>
          <Typography variant={'subtitle2'} mt={1}>
            Entidad
          </Typography>
          <TextoTruncado
            text={entidad}
            variant={variantEntidad}
            color={colorEntidad}
            icono={iconoEntidad}
            contenidoLineas={contenidoLineas}
            flexDirectionColum={flexDirectionColum}
            iconoTooltip={'account_balance'}
            label={'Entidad'}
          />
        </>
      )}
    </Box>
  )
}
