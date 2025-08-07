import { Box, Button, Theme, Typography } from '@mui/material'
import ProgresoLineal from '../progreso/ProgresoLineal'
import { Icono } from '../Icono'
type Props = {
  theme: Theme
  loading?: boolean
  mensaje: React.ReactNode
  ocultarAccionCorrecta?: boolean
  accionCancelar: () => void
  accionCorrecta: () => void
}
export const ConfirmDialogV3 = ({
  theme,
  loading,
  mensaje,
  accionCancelar,
  accionCorrecta,
  ocultarAccionCorrecta,
}: Props) => {
  return (
    <Box
      sx={{
        background: theme.palette.background.paper,
        flexDirection: 'column',
        position: 'relative',
        display: 'flex',
        height: '100%',
        width: '100%',
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'grid',
          overflow: 'auto',
          placeItems: 'center',
        }}
      >
        <Box
          sx={{
            display: 'inline-flex',
            justifyContent: 'center',
            flexDirection: 'column',
            width: ocultarAccionCorrecta ? '100%' : 'fit-content',
            p: 2,
          }}
        >
          {typeof mensaje === 'string' ? (
            <Typography variant={'body1'} p={2}>
              {mensaje}
            </Typography>
          ) : (
            mensaje
          )}
        </Box>
      </Box>
      <ProgresoLineal mostrar={loading} />

      <Box
        sx={{
          display: 'flex',
          ml: 'auto',
          flexShrink: 0,
          width: '100%',
          justifyContent: 'flex-end',
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Button
          id={`cancelar`}
          variant={'outlined'}
          sx={{ mr: 1, my: 1 }}
          disabled={loading}
          size={'small'}
          onClick={accionCancelar}
          startIcon={
            <Icono color="inherit">
              {ocultarAccionCorrecta ? 'keyboard_arrow_left ' : 'close'}
            </Icono>
          }
        >
          <Typography noWrap>
            {ocultarAccionCorrecta ? 'VOLVER' : 'CANCELAR'}
          </Typography>
        </Button>
        {!ocultarAccionCorrecta && (
          <Button
            id={`confirmar`}
            variant={'contained'}
            sx={{ mr: 1, my: 1 }}
            size={'small'}
            disabled={loading}
            type={'submit'}
            onClick={accionCorrecta}
            startIcon={<Icono color="inherit">check</Icono>}
          >
            <Typography noWrap>SI, CONTINUAR</Typography>
          </Button>
        )}
      </Box>
    </Box>
  )
}
