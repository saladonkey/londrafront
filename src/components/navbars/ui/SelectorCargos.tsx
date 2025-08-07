import { TipoAsignacionCargo } from '@/app/admin/(administracion)/usuarios/types/cargoType'
import { Icono } from '@/components/Icono'
import { Dot } from '@/components/dot/Dot'
import { useAuth } from '@/context/AuthProvider'
import {
  Box,
  CardActionArea,
  Grid,
  Typography,
  alpha,
  useTheme,
} from '@mui/material'

type itemProps = {
  value: TipoAsignacionCargo
  label: String
  seleccionado?: boolean
  activo?: boolean
  ausente?: boolean
  onChange: () => void
}

type Props = {
  accionTipoCargoSeleccionado?: (newMode: TipoAsignacionCargo) => void
}

export const SelectorCargos = ({ accionTipoCargoSeleccionado }: Props) => {
  const { usuario, cargoSeleccionado } = useAuth()

  const theme = useTheme()

  const todasOpciones: itemProps[] = []

  if (usuario?.cargos?.totalTitulares && usuario.cargos.totalTitulares >= 1) {
    todasOpciones.push({
      label: 'Titular',
      value: TipoAsignacionCargo.TITULAR,
      seleccionado: cargoSeleccionado === TipoAsignacionCargo.TITULAR,
      activo: Boolean(
        usuario?.cargos?.titular &&
          usuario?.cargos?.estadoAsignacionTitular === 'ACTIVO'
      ),
      ausente: Boolean(
        usuario?.cargos?.titular &&
          usuario?.cargos?.estadoAsignacionTitular === 'AUSENTE'
      ),
      onChange: () => {
        if (accionTipoCargoSeleccionado) {
          accionTipoCargoSeleccionado(TipoAsignacionCargo.TITULAR)
        }
      },
    })
  }

  if (usuario?.cargos?.totalInterinos && usuario.cargos.totalInterinos >= 1) {
    todasOpciones.push({
      label: 'Interino',
      value: TipoAsignacionCargo.INTERINO,
      seleccionado: cargoSeleccionado === TipoAsignacionCargo.INTERINO,
      activo: Boolean(
        usuario?.cargos?.interino &&
          usuario?.cargos?.estadoAsignacionInterino === 'ACTIVO'
      ),
      ausente: Boolean(
        usuario?.cargos?.interino &&
          usuario?.cargos?.estadoAsignacionInterino === 'AUSENTE'
      ),
      onChange: () => {
        if (accionTipoCargoSeleccionado) {
          accionTipoCargoSeleccionado(TipoAsignacionCargo.INTERINO)
        }
      },
    })
  }

  const renderCard = (singleOption: itemProps) => {
    const seleccionado = singleOption.seleccionado
    const colorBorde = singleOption.seleccionado
      ? theme.palette.primary.main
      : theme.palette.divider

    return (
      <Box>
        <Box borderRadius={2} overflow={'hidden'}>
          <CardActionArea
            id={`cargo-select-${singleOption.value}`}
            onClick={singleOption.onChange}
          >
            <Box
              borderRadius={2}
              sx={{
                backgroundColor: seleccionado
                  ? alpha(theme.palette.primary.main, 0.05)
                  : undefined,
                border: `solid ${colorBorde} 1px`,
                color: seleccionado
                  ? theme.palette.primary.main
                  : theme.palette.text.secondary,
              }}
              p={2}
              minHeight={'126px'}
              minWidth={'100px'}
              display={'flex'}
              flexDirection={'column'}
              alignItems={'center'}
            >
              <Box
                display={'flex'}
                alignItems={'center'}
                justifyContent={'center'}
                sx={{ fontSize: '48px' }}
              >
                <Icono fontSize="inherit" color="inherit">
                  group
                </Icono>
              </Box>

              <Typography align="center" color={'inherit'}>
                {singleOption.label}
              </Typography>

              {singleOption.activo && (
                <Dot label="Activo" color={theme.palette.success.main} />
              )}
              {singleOption.ausente && (
                <Dot label="Ausente" color={theme.palette.warning.main} />
              )}
              {!singleOption.activo && !singleOption.ausente && (
                <Dot label="Finalizado" color={theme.palette.grey[500]} />
              )}
            </Box>
          </CardActionArea>
        </Box>
      </Box>
    )
  }

  return (
    <>
      <Box px={2}>
        <Typography>Realizar acciones con:</Typography>
      </Box>
      <Grid container p={2} columnSpacing={2}>
        {todasOpciones.map((opcion) => {
          return (
            <Grid key={opcion.value} item xs={6}>
              {renderCard(opcion)}
            </Grid>
          )
        })}
      </Grid>
    </>
  )
}
