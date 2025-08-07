import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { FormInputText } from '@/components/form'
import {
  Box,
  Button,
  Card,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { Suspense, useState } from 'react'
import { useForm } from 'react-hook-form'
import { FullScreenLoading } from '@/components/progreso/FullScreenLoading'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { FormMosparo } from '@/components/mosparo/FormMosparo'
import { delay, validarCite } from '@/utils'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import dayjs from 'dayjs'
import { usePerfilEntidad } from '@/context/PerfilEntidadContext'

export default function SeguimientoTramiteExterno() {
  const { control, handleSubmit, formState } = useForm({
    mode: 'onChange',
  })
  const perfilEntidad = usePerfilEntidad()
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const [loading, setLoading] = useState(false)
  const anioActual = dayjs().year()

  const handleSeguimientoHojaRuta = async (datos: any, event: any) => {
    setLoading(true)
    await delay(500)
    sessionStorage.setItem('codigo', datos.codigo)
    event.preventDefault()
    const formData = new FormData(event.target)
    const token = Object.fromEntries(formData.entries())
    sessionStorage.setItem('token', JSON.stringify(token))
    cambiarDeRuta('/seguimiento-hoja-ruta/seguimiento')
  }

  return (
    <>
      <Box height={'65px'} />
      <Box
        sx={{
          mx: xs ? 0 : 1,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: '5px',
          display: 'flex',
          flexDirection: 'column',
          height: `calc(100vh - 115px)`,
        }}
      >
        <Suspense fallback={<FullScreenLoading mensaje={'Cargando...'} />}>
          <TituloTabla
            flexWrap={true}
            tituloPrincipal="Seguimiento de tu solicitud"
            tituloSecundario={!xs ? 'Seguimiento hoja de ruta' : ''}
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
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              height: '100%',
              width: '100%',
            }}
          >
            <Card
              sx={{
                maxWidth: '800px',
                width: '100%',
                borderRadius: 2,
                p: 2,
                m: 1,
                mb: {
                  xs: 0,
                  sm: 0,
                  md: '50px',
                },
              }}
              elevation={2}
            >
              <form onSubmit={handleSubmit(handleSeguimientoHojaRuta)}>
                <FormMosparo />
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                  <AlertCustomV2
                    variant={'info'}
                    titulo={<Typography fontWeight={650}>Info</Typography>}
                    mensaje={
                      <Typography
                        variant={'subtitle1'}
                        sx={{ lineHeight: 1.5, textAlign: xs ? 'justify' : {} }}
                      >
                        El cite se encuentra en la esquina superior izquierda de
                        tu documento, debajo del campo &quot;HOJA DE RUTA&quot;.
                      </Typography>
                    }
                  />

                  <Box
                    sx={{ display: 'flex', flexDirection: 'column', mt: 1.5 }}
                  >
                    <Box sx={{ minHeight: '110px' }}>
                      <FormInputText
                        control={control}
                        id="codigo"
                        label="CITE de hoja de ruta"
                        name="codigo"
                        variant="outlined"
                        placeholder={`Ej.: HRF/${perfilEntidad?.sigla || ''}/0002/${anioActual}`}
                        upperCase={true}
                        rules={{
                          required: 'Este campo es requerido',
                          validate: {
                            format: (value) => validarCite(value),
                          },
                        }}
                      />
                    </Box>

                    <Box sx={{ ml: 'auto' }}>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        disabled={!formState.isValid || loading}
                        sx={{ width: '110px' }}
                      >
                        {loading ? 'Buscando...' : 'BUSCAR'}
                      </Button>
                    </Box>
                  </Box>
                </Box>
              </form>
            </Card>
          </Box>
        </Suspense>
      </Box>
    </>
  )
}
