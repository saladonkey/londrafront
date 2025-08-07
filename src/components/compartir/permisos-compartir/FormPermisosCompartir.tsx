import { AlertaPermisoCompartir } from '@/app/admin/(correspondencia)/(compartidos)/permiso-compartir-doc/DrawerPermisoCompartir'
import { FormInputCheckbox } from '@/components/form'
import { Icono } from '@/components/Icono'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { ConfiguracionCompartirType } from '@/types/compartirTypes'
import { Box, Button, Theme, Typography } from '@mui/material'
import { useForm } from 'react-hook-form'

export const FormPermisosCompartir = ({
  data,
  loading,
  theme,
  accionCancelar,
  accionActualizarPermisos,
}: {
  data?: ConfiguracionCompartirType
  loading?: boolean
  theme: Theme
  accionCancelar: () => void
  accionActualizarPermisos: (data: ConfiguracionCompartirType) => void
}) => {
  const { handleSubmit, control, formState } =
    useForm<ConfiguracionCompartirType>({
      defaultValues: {
        participanteVia: data?.participanteVia,
        participantePara: data?.participantePara,
        participanteDe: data?.participanteDe,
      },
      mode: 'onChange',
    })

  return (
    <form
      onSubmit={handleSubmit(accionActualizarPermisos)}
      style={{
        background: theme.palette.background.paper,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          overflow: 'auto',
        }}
      >
        <Box
          sx={{ display: 'flex', width: '100%', px: 2, pt: 2, flexShrink: 0 }}
        >
          <AlertaPermisoCompartir />
        </Box>
        <Box
          sx={{
            display: 'inline-flex',
            justifyContent: 'center',
            flexDirection: 'column',
            width: 'fit-content',
            flexGrow: 1,
            py: 4,
            px: 2,
          }}
        >
          <FormInputCheckbox
            id={'participantePara'}
            name={'participantePara'}
            control={control}
            label="Participante PARA"
          />

          <FormInputCheckbox
            id={'participanteVia'}
            name={'participanteVia'}
            control={control}
            label="Participante VIA"
          />

          <FormInputCheckbox
            id={'participanteDe'}
            name={'participanteDe'}
            control={control}
            label="Participante DE"
          />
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
          startIcon={<Icono color="inherit">close</Icono>}
        >
          <Typography noWrap>CANCELAR</Typography>
        </Button>

        <Button
          id={`confirmar`}
          variant={'contained'}
          sx={{ mr: 1, my: 1 }}
          size={'small'}
          disabled={!formState.isValid || loading}
          type={'submit'}
          startIcon={<Icono color="inherit">check</Icono>}
        >
          <Typography noWrap>GUARDAR</Typography>
        </Button>
      </Box>
    </form>
  )
}
