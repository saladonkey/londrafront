import { Icono } from '@/components/Icono'
import { ToggleButton } from '@mui/material'

interface BotonFiltroParams {
  id: string
  seleccionado: boolean
  cambiar: (mostrar: boolean) => void
  disabled?: boolean
}

export const BotonBuscar = ({
  id,
  seleccionado,
  cambiar,
  disabled,
}: BotonFiltroParams) => {
  return (
    <ToggleButton
      id={id}
      value="check"
      sx={{
        '&.MuiToggleButton-root': {
          borderRadius: '4px !important',
          border: '0px solid lightgrey !important',
        },
      }}
      size={'small'}
      selected={seleccionado}
      onChange={() => {
        cambiar(!seleccionado)
      }}
      disabled={disabled}
      aria-label="search"
    >
      <Icono color={disabled ? 'disabled' : 'primary'}>search</Icono>
    </ToggleButton>
  )
}
