import {
  ReactElement,
  Ref,
  forwardRef,
  useImperativeHandle,
  useState,
} from 'react'
import { AlertDialog } from './AlertDialog'
import { Box, Button, Grid } from '@mui/material'
import { useForm } from 'react-hook-form'
import { FormInputText } from '../form'
import { TooltipOverflow } from '../tooltip/TooltipOverflow'
import { Icono } from '../Icono'

export type ConfirmOptions = {
  onAccept?: (datosConfirmacion: DatosConfirmacion) => Promise<void>
  onCancel?: () => void
  title?: string
  message?: string | ReactElement
  acceptLabel?: string
  cancelLabel?: string
  acceptIcon?: string
  cancelIcon?: string
  formEnabled?: boolean
  formLabel?: string
  formRequired?: boolean
  formPlaceholder?: string
}

export type DatosConfirmacion = {
  mensaje?: string
}

export type ConfirmRef = {
  open: (options: ConfirmOptions) => void
}

type ConfirmProps = {
  title?: string
  message?: string | ReactElement
  acceptLabel?: string
  cancelLabel?: string
  acceptIcon?: string
  cancelIcon?: string
  formEnabled?: boolean
  formLabel?: string
  formRequired?: boolean
  formPlaceholder?: string
}

const ConfirmDialogComponent = (props: ConfirmProps, ref: Ref<ConfirmRef>) => {
  const {
    title,
    message,
    acceptLabel,
    cancelLabel,
    acceptIcon,
    cancelIcon,
    formEnabled,
    formLabel,
    formRequired = true,
    formPlaceholder,
  } = props
  const [loading, setLoading] = useState<boolean>(false)
  const [open, setOpen] = useState<boolean>(false)
  const { control, reset, handleSubmit } = useForm<DatosConfirmacion>({
    defaultValues: { mensaje: '' },
  })
  const [confirmOptions, setConfirmOptions] = useState<ConfirmOptions>({})

  const handleAceptar = (datos: DatosConfirmacion) => {
    if (loading) return
    if (confirmOptions.onAccept) {
      setLoading(true)
      confirmOptions.onAccept(datos).finally(() => {
        setLoading(false)
        setOpen(false)
      })
      return
    }
    setOpen(false)
  }

  const handleCancelar = () => {
    if (loading) return
    if (confirmOptions.onCancel) {
      setLoading(true)
      confirmOptions.onCancel()
      setLoading(false)
      setOpen(false)
      return
    }
    setOpen(false)
  }

  const refHandler: () => ConfirmRef = () => ({
    open: (options = {}) => {
      setConfirmOptions(options)
      setOpen(true)
      reset({ mensaje: '' })
    },
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, refHandler, [])

  return (
    <>
      <AlertDialog
        isOpen={open}
        titulo={
          <TooltipOverflow
            textVariant="h6"
            text={confirmOptions.title || title || 'Alerta'}
          />
        }
        texto={confirmOptions.message || message}
      >
        <Grid container p={2}>
          {(formEnabled || confirmOptions.formEnabled) && (
            <Grid item xs={12}>
              <FormInputText
                control={control}
                id="mensaje"
                name="mensaje"
                variant="outlined"
                multiline
                rows={4}
                rules={{
                  required:
                    formRequired || confirmOptions.formRequired
                      ? 'Este campo es requerido'
                      : false,
                  minLength: {
                    value: 15,
                    message: 'Mínimo 15 caracteres',
                  },
                  maxLength: {
                    value: 100,
                    message: 'Máximo 100 caracteres',
                  },
                }}
                label={formLabel || confirmOptions.formLabel || 'Justificación'}
                placeholder={
                  formPlaceholder ||
                  confirmOptions.formPlaceholder ||
                  'Escriba aquí su justificación'
                }
              />
            </Grid>
          )}
          <Grid item xs={12}>
            <Box
              width={'100%'}
              display={'flex'}
              justifyContent={'right'}
              mt={2}
            >
              <Button
                disabled={loading}
                onClick={handleCancelar}
                variant="outlined"
                sx={{ mr: 1 }}
                startIcon={
                  <Icono color="inherit">
                    {cancelIcon || confirmOptions.cancelIcon || 'close'}
                  </Icono>
                }
              >
                {cancelLabel || confirmOptions.cancelLabel || 'NO'}
              </Button>
              <Button
                disabled={loading}
                variant="contained"
                onClick={handleSubmit(handleAceptar)}
                startIcon={
                  <Icono color="inherit">
                    {acceptIcon || confirmOptions.acceptIcon || 'check'}
                  </Icono>
                }
              >
                {acceptLabel || confirmOptions.acceptLabel || 'SÍ, CONTINUAR'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </AlertDialog>
    </>
  )
}

export const ConfirmDialog = forwardRef(ConfirmDialogComponent)
