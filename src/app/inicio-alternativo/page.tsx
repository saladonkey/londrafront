'use client'
import { Box } from '@mui/material'
import Grid from '@mui/material/Grid'
import LoginNormalContainer from '../inicio/ui/LoginNormalContainer'
import { Constantes } from '@/config/Constantes'
import { useEffect } from 'react'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'

const InicioAlternativo = () => {
  const accesoPermitido = Constantes.defaultLogin

  const { cambiarDeRuta } = useProgresoLinealPagina()

  useEffect(() => {
    if (!accesoPermitido) {
      cambiarDeRuta('/pagina-no-permitida')
    }
  })

  return (
    <Grid container justifyContent="center" alignItems={'center'}>
      <Grid item>
        <Box display="flex" justifyContent="center" alignItems="center">
          <Box
            display={'flex'}
            justifyContent={'space-around'}
            alignItems={'center'}
            color={'primary'}
          >
            <LoginNormalContainer />
          </Box>
        </Box>
      </Grid>
    </Grid>
  )
}

export default InicioAlternativo
