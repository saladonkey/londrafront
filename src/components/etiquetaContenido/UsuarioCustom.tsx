import React, { ReactElement } from 'react'
import {
  Box,
  TypographyPropsVariantOverrides,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Variant } from '@mui/material/styles/createTypography'
import { OverridableStringUnion } from '@mui/types'
import { TextoTruncado } from './TextoTruncado'
import {
  ValorPrioridadDto,
  ValorTiempoAtencionDto,
} from '@/types/hojaRutaTypes'
import { PrioridadCustom } from './PrioridadCustom'
import { formatearFecha } from '@/utils/fechas'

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

  //persona
  persona?: string | undefined
  variantPersona?: VariantType
  colorPersona?: string
  iconoPersona?: string

  //participante
  participante?: string
  variantParticipante?: VariantType
  colorParticipante?: string
  iconoParticipante?: string

  //participante
  proveido?: string
  variantProveido?: VariantType
  colorProveido?: string
  iconoProveido?: string

  //prioridad
  prioridad?: {
    prioridad?: ValorPrioridadDto | null
    tiempoAtencion?: ValorTiempoAtencionDto | null | undefined
  }
  mostrarPrioridad?: boolean
  variantPrioridad?: VariantType
  colorPrioridad?: string
  iconoPrioridad?: string

  //fecha
  fecha?: string
  labelFecha?: string
  variantFecha?: VariantType
  colorFecha?: string
  iconoFecha?: string
}

export const UsuarioCustom = ({
  //contenedor
  maxWidth = '100%',
  minWidth = '100px',
  margin = '0px 0px 0px 0px',
  flexDirectionColum = true,
  contenidoLineas = 1,
  //persona
  persona,
  variantPersona = 'inherit',
  colorPersona,
  iconoPersona,
  //participante
  participante,
  variantParticipante = 'body1',
  colorParticipante = 'text.secondary',
  iconoParticipante,
  //proveido
  proveido,
  variantProveido = 'body1',
  colorProveido,
  iconoProveido,
  fecha,
  variantFecha = 'body1',
  colorFecha = 'text.secondary',
  iconoFecha = 'insert_invitation',
  labelFecha,
  //prioridad
  prioridad,
  mostrarPrioridad = false,
  variantPrioridad = 'body1',
  iconoPrioridad = 'schedule',
}: Props): ReactElement => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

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
      {participante && (
        <TextoTruncado
          text={participante}
          variant={variantParticipante}
          color={colorParticipante}
          icono={iconoParticipante}
          contenidoLineas={contenidoLineas}
          flexDirectionColum={flexDirectionColum}
          iconoTooltip={'person'}
          label={'Participante'}
        />
      )}
      {proveido && (
        <TextoTruncado
          text={proveido}
          variant={variantProveido}
          color={colorProveido}
          icono={iconoProveido}
          contenidoLineas={contenidoLineas}
          flexDirectionColum={flexDirectionColum}
          iconoTooltip={'assignment'}
          label={'Proveído'}
        />
      )}

      {mostrarPrioridad && (
        <PrioridadCustom
          prioridad={prioridad}
          variant={variantPrioridad}
          icono={iconoPrioridad}
          flexDirectionColum={flexDirectionColum}
          contenidoLineas={contenidoLineas}
          iconoTooltip={iconoPrioridad}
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
          iconoTooltip={iconoFecha}
          label={labelFecha}
          textoTooltip={formatearFecha(fecha)}
          mostrarSiempreTooltip={true}
        />
      )}
    </Box>
  )
}
