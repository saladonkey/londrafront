'use client'
import { Constantes } from '@/config/Constantes'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { useEffect, useState } from 'react'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { ItemSeguimientoType } from '@/app/admin/(correspondencia)/(funcionario)/documentos/ui/seguimiento/CardSeguimientoDocumento'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { RenderSeguimientoSolicitudExterno } from './RenderSeguimientoSolicitudExterno'

export default function SeguimientoSolicitudExterno() {
  const theme = useTheme()
  const { cambiarDeRuta } = useProgresoLinealPagina()

  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [loading, setLoading] = useState<boolean>(true)
  const [hojaRuta, setHojaRuta] = useState<any>()
  const [datosSeguimiento, setDatosSeguimiento] = useState<
    ItemSeguimientoType[]
  >([])
  //const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const validarDocumento = async () => {
    setLoading(true)

    const token = sessionStorage.getItem('token') || ''
    const codigo = sessionStorage.getItem('codigo') || ''
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('codigo')
    const url = new URL(`${Constantes.baseUrl}/seguimiento/hojas-ruta`)
    url.searchParams.append('cite', codigo)
    const respuesta = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `${token}`,
      },
    })
    const result = await respuesta.json()
    setDatosSeguimiento(result.datos?.seguimiento)
    setHojaRuta(result.datos?.hojaRuta)
    setLoading(false)
  }

  //#endregion

  useEffect(() => {
    validarDocumento()
  }, [])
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
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <TituloTabla
            mostrarVolverAtras={true}
            tituloPrincipal={
              hojaRuta ? hojaRuta.cite : 'Seguimiento de tu solicitud'
            }
            tituloSecundario="Seguimiento hoja de ruta"
            flexWrap={true}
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
        </Box>
        <RenderSeguimientoSolicitudExterno
          loading={loading}
          hojaRuta={hojaRuta}
          datosSeguimiento={datosSeguimiento}
          cambiarDeRuta={cambiarDeRuta}
        />
      </Box>
    </>
  )
}
