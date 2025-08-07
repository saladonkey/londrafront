'use client'
import { Box, Typography } from '@mui/material'
import dayjs from 'dayjs'

export const ALTO_PIE_PAGINA = '48px'

export const Footer = () => {
  return (
    <Box
      height={ALTO_PIE_PAGINA}
      overflow={'hidden'}
      width={'100%'}
      display={'flex'}
      alignItems={'center'}
      justifyContent={'center'}
    >
      <Typography variant="caption" color={'text.secondary'} noWrap>
        &copy; AGETIC {dayjs().year()}
      </Typography>
    </Box>
  )
}
