'use client'
import { Button, Grid, Typography } from '@mui/material'
import { useEffect } from 'react'

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {}, [error])

  return (
    <>
      <Grid container display={'flex'} height={'80vh'}>
        <Grid
          sx={{
            margin: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
          item
        >
          <Typography component={'h1'} variant="h4" padding={3}>
            ¡Vaya! Parece que algo salió mal. Por favor, inténtalo de nuevo más
            tarde.
          </Typography>
          <Button
            onClick={() => reset()}
            sx={{ margin: 'auto' }}
            variant="contained"
          >
            Vuelva a intentarlo
          </Button>
        </Grid>
      </Grid>
    </>
  )
}
