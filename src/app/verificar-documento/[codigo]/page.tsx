'use client'

import { useParams } from 'next/navigation'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { FormMosparo } from '@/components/mosparo/FormMosparo'
import {
  Card,
  CardActions,
  Button,
  Grid,
  CardContent,
  Box,
  CircularProgress,
  Typography,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { FormInputText } from '@/components/form'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import { Suspense, useEffect, useRef, useState } from 'react'
import { delay, siteName } from '@/utils'

export default function Page() {
  const { codigo } = useParams<{ codigo: string }>()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [isFormMosparoRendered, setIsFormMosparoRendered] = useState(0)

  const { control, handleSubmit } = useForm({
    defaultValues: {
      codigo: codigo,
    },
  })

  const { cambiarDeRuta } = useProgresoLinealPagina()

  const handleVerificarDocumentoQR = (datos: any, event: any) => {
    event.preventDefault()
    const formData = new FormData(event.target)
    const token = Object.fromEntries(formData.entries())
    sessionStorage.setItem('token', JSON.stringify(token))
    sessionStorage.setItem('codigoVerificacion', datos.codigo)
    cambiarDeRuta('/verificar-documento/validar-documento')
  }
  const handleMosparoVerifyComplete = () => {
    setIsFormMosparoRendered(isFormMosparoRendered + 1)
  }
  useEffect(() => {
    // Simulate button click
    if (isFormMosparoRendered === 1)
      delay(300).then(() => {
        if (buttonRef.current) {
          buttonRef.current.click()
        }
      })
  }, [isFormMosparoRendered])

  return (
    <>
      <br />
      <Suspense fallback={<FullScreenLoading mensaje={'Cargando...'} />}>
        <title>{`Verificar documento - ${siteName()}`}</title>

        <Grid height={{ xs: '56px', md: '40px' }} />
        <TituloTabla
          tituloPrincipal="Verifica tu documento"
          tituloSecundario="Gestor de verificación"
          acciones={[
            {
              name: 'volver_inicio',
              icono: 'home_icon',
              label: 'Volver a inicio',
              onClick: () => {
                cambiarDeRuta('/')
              },
            },
          ]}
        />
        <Grid
          container
          rowGap={2}
          mt={{ xs: 2, sm: 2, md: 2 }}
          flexDirection={'column'}
          alignItems={'center'}
        >
          <Grid item xs={12} sm={12}>
            <Card
              sx={{
                maxWidth: 500,
                borderRadius: 4,
                padding: 2,
                display: 'none',
              }}
            >
              <form onSubmit={handleSubmit(handleVerificarDocumentoQR)}>
                <FormMosparo onVerifyComplete={handleMosparoVerifyComplete} />
                <FormInputText
                  control={control}
                  id="codigo"
                  label="Código de verificación"
                  name="codigo"
                  variant="outlined"
                  placeholder="Ej.: Abc123"
                  InputProps={{
                    readOnly: true,
                    style: { pointerEvents: 'none', color: '#9e9e9e' },
                  }}
                />
                <CardActions
                  sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}
                >
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    ref={buttonRef}
                  >
                    VERIFICANDO...
                  </Button>
                </CardActions>
              </form>
            </Card>
            <Card
              sx={{
                maxWidth: 500,
                borderRadius: 4,
                padding: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <CardContent>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <CircularProgress />
                  <Typography variant="h6" sx={{ marginTop: 2 }}>
                    Verificando...
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Suspense>
    </>
  )
}
