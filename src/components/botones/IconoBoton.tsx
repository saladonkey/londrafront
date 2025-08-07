import { Button, Typography } from '@mui/material'
import { IconoTooltip, Props as IconoTooltipProps } from './IconoTooltip'
import { OverridableStringUnion } from '@mui/types'
import {
  ButtonOwnProps,
  ButtonPropsVariantOverrides,
} from '@mui/material/Button/Button'

interface IconoBotonParams {
  id: string
  variante?: 'icono' | 'boton'
  variant?: OverridableStringUnion<
    'text' | 'outlined' | 'contained',
    ButtonPropsVariantOverrides
  >
  texto: string
  icono: string
  descripcion: string
  accion: () => void
  disabled?: boolean
  iconoTooltipProps?: Partial<IconoTooltipProps>
  buttonProps?: ButtonOwnProps
}

export const IconoBoton = ({
  id,
  texto,
  icono,
  variante = 'boton',
  variant = 'contained',
  descripcion,
  accion,
  disabled = false,
  iconoTooltipProps,
  buttonProps,
}: IconoBotonParams) => {
  return variante == 'boton' ? (
    <Button
      id={id}
      variant={variant}
      disabled={disabled}
      sx={{ ml: 1, mr: 1 }}
      size={'small'}
      onClick={() => {
        accion()
      }}
      {...(buttonProps || {})}
    >
      <Typography noWrap>{texto}</Typography>
    </Button>
  ) : (
    <IconoTooltip
      id={id}
      titulo={descripcion}
      accion={() => {
        accion()
      }}
      desactivado={disabled}
      icono={icono}
      name={texto}
      {...(iconoTooltipProps || {})}
    />
  )
}
