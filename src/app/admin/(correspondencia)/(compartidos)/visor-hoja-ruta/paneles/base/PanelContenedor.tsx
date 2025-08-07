import { Box } from '@mui/material'
import React, { ReactNode } from 'react'
import { PanelTitulo } from './PanelTitulo'
import { PanelContenido } from './PanelContenido'

export const PanelContenedor = ({
  children,
  margenSuperior,
}: {
  children: ReactNode
  margenSuperior?: string
}) => {
  const comp1 = React.Children.toArray(children).find(
    (hijo: any) => hijo.type.name === PanelTitulo.name
  )
  const comp2 = React.Children.toArray(children).find(
    (hijo: any) => hijo.type.name === PanelContenido.name
  )

  return (
    <Box>
      {comp1 && <Box height={`38px`}>{comp1}</Box>}
      <Box
        height={`calc(100vh - 67px ${comp1 ? '- 38px' : ' - 0px'} ${margenSuperior ? ` - ${margenSuperior}` : '  - 0px'})`}
      >
        {comp2}
      </Box>
    </Box>
  )
}
