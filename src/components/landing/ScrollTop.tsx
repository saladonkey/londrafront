'use client'
import { useEffect, useState } from 'react'
import { Icono } from '../Icono'
import { Box, IconButton } from '@mui/material'

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false)

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 500) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener('scroll', toggleVisibility)

    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [])

  return (
    <>
      {isVisible && (
        <>
          <Box className="scroll-to-top">
            <IconButton onClick={scrollToTop} disableTouchRipple>
              <Icono color="secondary" fontSize="large">
                expand_less
              </Icono>
            </IconButton>
          </Box>
        </>
      )}
    </>
  )
}
