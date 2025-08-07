import React from 'react'
import { Card, CardContent, Typography, Box, Theme, alpha } from '@mui/material'
import { Icono } from '@/components/Icono'

export interface HomeCardProps {
  contador: number
  titulo: string
  icono?: React.ReactNode
  ruta?: string
}

const cardStyles: (theme: Theme) => React.CSSProperties = (theme: Theme) => ({
  position: 'relative',
  borderRadius: 4,
  boxShadow: `0 2px 4px ${
    theme.palette.mode === 'dark'
      ? alpha('#000000', 0.5)
      : alpha('#000000', 0.2)
  }`,
  overflow: 'hidden',
  backgroundColor: theme.palette.background.paper,
})

const counterStyles: React.CSSProperties = {
  fontSize: '2em',
  fontWeight: 'bold',
}

const titleStyles: React.CSSProperties = {
  marginBottom: 1,
}

const iconContainerStyles: React.CSSProperties = {
  marginLeft: 'auto',
  fontSize: '64px',
}

const beforeCircleStyles: (theme: Theme) => React.CSSProperties = (theme) => ({
  content: '""',
  position: 'absolute',
  top: -20,
  right: 120,
  width: 120,
  height: 120,
  borderRadius: '50%',
  background: alpha(theme.palette.primary.main, 0.1),
  transform: 'translate(50%, -50%)',
})

const beforeCircle2Styles: (theme: Theme) => React.CSSProperties = (theme) => ({
  content: '""',
  position: 'absolute',
  top: 0,
  right: 0,
  width: 240,
  height: 240,
  borderRadius: '50%',
  background: alpha(theme.palette.primary.main, 0.2),
  transform: 'translate(50%, -50%)',
})

const HomeCard: React.FC<HomeCardProps> = ({ contador, titulo, icono }) => {
  return (
    <Card sx={cardStyles}>
      <Box sx={beforeCircleStyles} />
      <Box sx={beforeCircle2Styles} />
      <CardContent>
        <Box display={'flex'}>
          <Box px={1}>
            <Typography style={counterStyles}>{contador}</Typography>
            <Typography style={titleStyles}>{titulo}</Typography>
          </Box>
          <Box style={iconContainerStyles}>
            {<Icono fontSize={'inherit'}>{icono}</Icono>}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

export default HomeCard
