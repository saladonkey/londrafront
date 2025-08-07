import React, { ReactElement } from 'react'
import { Dot } from '../dot/Dot'
import { useEstado } from '@/hooks/useEstado'
import { Box, alpha } from '@mui/material'

type Props = {
  estadoActual: string
  mensajeTooltip?: string
  fontWeight?: string
}

export const SelectorEstados = ({
  estadoActual,
  mensajeTooltip,
  fontWeight,
}: Props): ReactElement => {
  const { getEstadoInfo } = useEstado()
  const estadoActualInfo = getEstadoInfo(estadoActual)

  return (
    <Box display={'flex'} justifyContent={'left'}>
      <Box
        sx={{
          backgroundColor: alpha(estadoActualInfo.color, 0.1),
          border: `solid ${alpha(estadoActualInfo.color, 0.2)} 1px`,
          borderRadius: '8px',
          px: '4px',
          minWidth: '110px',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Dot
          variant="estado"
          color={estadoActualInfo.color}
          label={estadoActualInfo.label}
          mensajeTooltip={mensajeTooltip}
          typographyProps={{
            sx: {
              fontWeight: { fontWeight },
            },
          }}
        />
      </Box>
    </Box>
  )
}
