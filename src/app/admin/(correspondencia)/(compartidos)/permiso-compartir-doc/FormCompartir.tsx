import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { FormInputCheckbox } from '@/components/form'
import { Icono } from '@/components/Icono'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { delay } from '@/utils'
import { SaveOutlined } from '@mui/icons-material'
import { LoadingButton } from '@mui/lab'
import {
  Box,
  ClickAwayListener,
  Divider,
  IconButton,
  Stack,
  Typography,
  useTheme,
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { useFormContext } from 'react-hook-form'

type Props = {
  setLoading: (value: boolean) => void
  loading: boolean
  actualizarPermisos: () => Promise<void>
  edit: boolean
  cerrarDrawer: (
    callbackCancel: () => Promise<void> | void,
    callbackAccept: () => Promise<void> | void
  ) => () => void
  hasChanges: boolean
  setHasChanges: (value: boolean) => void
  correctAction: () => void
  mostrarDrawConfig: boolean
}

export const AlertaPermisoCompartir = () => {
  return (
    <AlertCustomV2
      mensaje={`Los participantes seleccionados tendrán permiso para compartir este documento con otros usuarios.`}
      variant="info"
    />
  )
}

export const FormCompartir = ({
  actualizarPermisos,
  setLoading,
  loading,
  edit,
  cerrarDrawer,
  hasChanges,
  setHasChanges,
  correctAction,
  mostrarDrawConfig,
}: Props) => {
  const { control, watch, setValue } = useFormContext<DocumentoForm>()

  const [initialValues, setInitialValues] = useState({
    participantePara: false,
    participanteVia: false,
    participanteDe: false,
  })

  const firtTime = useRef(true)

  const para =
    watch('doc.configuracion.permisoParaCompartir.participantePara') ?? false
  const via =
    watch('doc.configuracion.permisoParaCompartir.participanteVia') ?? false
  const de =
    watch('doc.configuracion.permisoParaCompartir.participanteDe') ?? false

  useEffect(() => {
    if (firtTime.current) {
      if (edit && watch('doc.configuracion.permisoParaCompartir')) {
        setInitialValues({
          participantePara: para,
          participanteVia: via,
          participanteDe: de,
        })
        firtTime.current = false
      } else if (!edit) {
        setInitialValues({
          participantePara: para,
          participanteVia: via,
          participanteDe: de,
        })
        firtTime.current = false
      }
    } else {
      const changes =
        para !== initialValues.participantePara ||
        via !== initialValues.participanteVia ||
        de !== initialValues.participanteDe
      setHasChanges(changes)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [para, via, de, initialValues])

  const theme = useTheme()

  const accionCorrecta = async () => {
    if (hasChanges) {
      setLoading(true)
      await actualizarPermisos()
      setInitialValues({
        participantePara: para ?? false,
        participanteVia: via ?? false,
        participanteDe: de ?? false,
      })
      setHasChanges(false)
      setLoading(false)
      await delay(200)
      correctAction()
    }
  }
  const resetStates = () => {
    setHasChanges(false)
    setValue(
      'doc.configuracion.permisoParaCompartir.participantePara',
      initialValues.participantePara
    )
    setValue(
      'doc.configuracion.permisoParaCompartir.participanteVia',
      initialValues.participanteVia
    )
    setValue(
      'doc.configuracion.permisoParaCompartir.participanteDe',
      initialValues.participanteDe
    )
  }
  const cancelarDrawer = cerrarDrawer(resetStates, accionCorrecta)
  return (
    <>
      {mostrarDrawConfig && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'transparent',
            zIndex: 1200,
            pointerEvents: 'all',
          }}
        />
      )}
      <ClickAwayListener
        onClickAway={mostrarDrawConfig ? cancelarDrawer : () => {}}
      >
        <Box
          sx={{
            m: 1,
            border: `solid 1px ${theme.palette.divider}`,
            bgcolor: theme.palette.background.paper,
            borderRadius: '10px 0px 0px 10px',
            boxShadow: theme.shadows[3],
            width: '300px',
            mr: 0,
            zIndex: 1300,
            pointerEvents: 'auto',
            position: 'relative',
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ py: 1, pr: 1 }}
            pl={{ xs: 1, sm: 2 }}
          >
            <Typography sx={{ fontWeight: 'medium' }}>Configuración</Typography>
            <IconButton onClick={cancelarDrawer} color={'primary'}>
              <Icono color={'primary'}> arrow_forward_ios</Icono>
            </IconButton>
          </Stack>

          {loading ? (
            <ProgresoLineal mostrar={loading} />
          ) : (
            <Divider sx={{ borderStyle: 'dashed' }} />
          )}
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column' }}>
            <Typography mb={1} variant="subtitle2">
              Permisos para compartir
            </Typography>
            <Box mb={1}>
              <AlertaPermisoCompartir />
            </Box>

            <FormInputCheckbox
              disabled={loading}
              id={'participantePara'}
              name={'doc.configuracion.permisoParaCompartir.participantePara'}
              control={control}
              label="Participante PARA"
            />

            <FormInputCheckbox
              disabled={loading}
              id={'participanteVia'}
              name={'doc.configuracion.permisoParaCompartir.participanteVia'}
              control={control}
              label="Participante VÍA"
            />

            <FormInputCheckbox
              disabled={loading}
              id={'participanteDe'}
              name={'doc.configuracion.permisoParaCompartir.participanteDe'}
              control={control}
              label="Participante DE"
            />
            <Box sx={{ ml: 'auto' }}>
              <LoadingButton
                loading={loading}
                loadingPosition="start"
                startIcon={<SaveOutlined />}
                variant="outlined"
                onClick={accionCorrecta}
                disabled={!hasChanges}
              >
                Guardar
              </LoadingButton>
            </Box>
          </Box>
        </Box>
      </ClickAwayListener>
    </>
  )
}
