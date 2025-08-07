import { Button } from '@mui/material'
import { FC, MouseEventHandler, PropsWithChildren } from 'react'

export interface BotonCiudadaniaType {
  altText: string
  disabled?: boolean | undefined
  accion: MouseEventHandler<any> | undefined
  fullWidth?: boolean
}

export const BotonCiudadania: FC<PropsWithChildren<BotonCiudadaniaType>> = ({
  disabled,
  accion,
  children,
  fullWidth,
}) => {
  return (
    <Button
      type="button"
      sx={{ borderRadius: 5 }}
      variant="contained"
      fullWidth={fullWidth}
      disabled={disabled}
      onClick={accion}
      color={'secondary'}
    >
      {children}
    </Button>
  )
}
