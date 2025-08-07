'use client'
import {
  Box,
  Card,
  Grid,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useForm } from 'react-hook-form'
import { useEffect } from 'react'
import { useUsuario } from '@/context/UsuarioProvider'
import { EtiquetaResponsiveGrid } from '@/components/etiquetaContenido/EtiquetaResponsiveGrid'

export type FormModel = {
  idUsuario?: string
  usuario: string
  estado: string
  estadoJustificacion: string

  // Info para controlar el modo edición
  _modoEdicion: boolean
}

type Props = {
  paraPerfil?: boolean
  idUsuario?: string
  onChange?: () => void
}

export const FormDatosCuenta = ({ idUsuario }: Props) => {
  const { desactivarEdicion, copiaDatosCuenta } = useUsuario()
  const { reset } = useForm<FormModel>({
    defaultValues: {},
  })

  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  useEffect(() => {
    reset({ ...copiaDatosCuenta })
    desactivarEdicion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [copiaDatosCuenta])

  if (!copiaDatosCuenta) return <></>

  return (
    <form>
      {idUsuario && copiaDatosCuenta && (
        <Card
          sx={{
            borderRadius: xs ? 2 : 0,
            border: `solid 1px ${theme.palette.divider}`,
            p: xs ? 1 : 2,
            bgcolor: theme.palette.background.paper,
            overflow: 'auto',
          }}
        >
          <Box p={1}>
            <Typography variant="h6">Datos de la cuenta</Typography>
          </Box>
          <Grid container>
            <EtiquetaResponsiveGrid
              mostrar={copiaDatosCuenta.usuario}
              label={'Usuario'}
              texto={copiaDatosCuenta.usuario}
            />

            <EtiquetaResponsiveGrid
              mostrar={copiaDatosCuenta.estado}
              label={'Estado'}
              texto={copiaDatosCuenta.estado}
              textoSecundario={copiaDatosCuenta.estadoJustificacion}
            />
          </Grid>
        </Card>
      )}
    </form>
  )
}
