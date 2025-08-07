'use client'
import { RefObject } from 'react'
import { Icono } from '../Icono'
import { Box, IconButton } from '@mui/material'

type Props = {
  elementRef: RefObject<HTMLElement>
}

export default function ScrollToElement({ elementRef }: Props) {
  const scrollToTop = () => {
    elementRef.current?.scrollIntoView({ behavior: 'smooth' })
    elementRef.current?.focus({ preventScroll: true })
  }

  return (
    <Box className="slidein">
      <IconButton onClick={scrollToTop} disableTouchRipple>
        <Icono color="secondary" fontSize="large">
          expand_more
        </Icono>
      </IconButton>
    </Box>
  )
}
