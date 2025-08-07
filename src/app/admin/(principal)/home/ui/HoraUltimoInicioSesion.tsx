import { leerCookie } from '@/utils'
import { Typography } from '@mui/material'
import dayjs from 'dayjs'
import 'dayjs/locale/es'

export const HoraUltimoInicioSesion = () => {
  const accesTime = leerCookie('access_time')
  const fecha = accesTime
    ? dayjs(Number(accesTime))
        .locale('es')
        .format('dddd, D [de] MMMM [de] YYYY HH:mm:ss')
    : ''

  return (
    <>
      <Typography variant={'body1'} fontWeight={'medium'} align="right">
        Último inicio de sesión
      </Typography>
      <Typography variant={'body1'} align="right">
        {fecha}
      </Typography>
    </>
  )
}
