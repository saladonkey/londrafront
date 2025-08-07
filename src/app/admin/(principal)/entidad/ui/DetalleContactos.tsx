import {
  FormPortalContactosRef,
  PortalContacto,
} from '@/app/inicio/ui/portal/PortalContacto'
import { PortalContactosType } from '@/app/inicio/utils/DatosPaginaInicio'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { useRef, useState } from 'react'

type Props = {
  edicion?: boolean
  data?: PortalContactosType
  urlLogo?: string
  setEdicion: (value: boolean) => void
  accionCorrectaEditar: (data: PortalContactosType) => Promise<boolean>
}

export const DetalleContactos = ({
  data,
  urlLogo,
  accionCorrectaEditar,
  edicion,
  setEdicion,
}: Props) => {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const [loading, setLoading] = useState(false)
  const formRef = useRef<FormPortalContactosRef>(null)

  const accionGuardar = async (data: PortalContactosType) => {
    setLoading(true)
    await accionCorrectaEditar(data)
    await actualizarForm()
    setEdicion(false)
    setLoading(false)
  }

  const actualizarForm = async () => {
    if (formRef.current) await formRef.current.accionCancelarEdicion()
  }

  if (!data)
    return (
      <Box
        sx={{
          border: `solid ${theme.palette.divider} 1px`,
          bgcolor: theme.palette.background.paper,
          borderRadius: 3,
          width: '100%',
          height: '300px',
        }}
      >
        <RecursoNoDisponible
          mensaje={`No existe datos de contactos`}
          rutaImagen="/img/intercambio.png"
        />
      </Box>
    )

  return (
    <PortalContacto
      ref={formRef}
      esEdicion={edicion}
      loading={loading}
      bgPrimary={theme.palette.primary.main}
      data={data}
      urlLogo={urlLogo}
      theme={theme}
      xs={xs}
      setEdicion={setEdicion}
      esTabEntidad
      accionGuardar={accionGuardar}
    />
  )
}
