import { alpha, Card, Grid, useTheme } from '@mui/material'
import { CambiarValidezLegal } from './CambiarValidezLegal'
import {
  BotonCardConEstilo,
  boxShadowCustom,
} from '@/components/botones/BotonCardConEstilo'

type ConfiguracionProps = {
  loading?: boolean
  restablecer: () => void
  setModalEntidad: (value: boolean) => void
}

export const ConfiguracionEntidad = ({
  loading,
  setModalEntidad,
  restablecer,
}: ConfiguracionProps) => {
  const theme = useTheme()
  const esDark = theme.palette.mode === 'dark'
  const bgMain = theme.palette.primary.main
  const colorCard1 = esDark ? alpha(bgMain, 0.4) : theme.palette.primary.main
  const colorCard2 = esDark
    ? alpha(bgMain, 0.2)
    : alpha(theme.palette.primary.dark, 0.8)

  return (
    <Grid container mt={-1}>
      <Grid item xs={12} sm={5} p={1}>
        <BotonCardConEstilo
          bgColor={colorCard1}
          accionBoton={restablecer}
          color={'#fff'}
          label={'Permisos de derivación'}
          texto={'Crear y/o restablecer permisos'}
          icono={'key'}
        />

        <BotonCardConEstilo
          margin={'15px 0px 0px 0px'}
          loading={loading}
          bgColor={colorCard2}
          color={'#fff'}
          accionBoton={() => setModalEntidad(true)}
          label={'Tipo de Organización'}
          texto={'Cambiar tipo de organización'}
          icono={'apartment'}
        />
      </Grid>

      <Grid item xs={12} sm={7}>
        <Card
          sx={{
            border: `1px solid ${theme.palette.divider}`,
            boxShadow: boxShadowCustom(theme),
            p: 2,
            m: 1,
            borderRadius: 1.5,
          }}
        >
          <CambiarValidezLegal />
        </Card>
      </Grid>
    </Grid>
  )
}
