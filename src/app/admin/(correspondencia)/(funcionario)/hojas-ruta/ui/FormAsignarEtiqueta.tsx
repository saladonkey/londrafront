import React, { Ref, forwardRef, useImperativeHandle, useState } from 'react'
import { Box, Button, DialogActions, DialogContent } from '@mui/material'
import { delay } from '@/utils'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { useForm } from 'react-hook-form'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { useEtiquetas } from '@/context/EtiquetasProvider'
import {
  FormInputAutocompleteEtiquetas,
  optionEtiquetaType,
} from '@/components/form/FormInputAutocompleteEtiquetas'

export type EtiquetaItem = {
  key: string
  id: string
  nombre: string
  color: string
}

export type ObtenerListarEtiquetas = Array<EtiquetaItem>

export type FormModel = {
  etiqueta?: optionEtiquetaType | null
}

const INITIAL_VALUES: FormModel = {
  etiqueta: null,
}

export type FormOptions = {
  title?: string
  onComplete?: (result: FormModel) => void
}

export type AsignarEtiquetaRef = { open: (opt?: FormOptions) => void }

type Props = {}

const FormDialogComponent = (props: Props, ref: Ref<AsignarEtiquetaRef>) => {
  const { etiquetasArray } = useEtiquetas()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [formOptions, setFormOptions] = useState<FormOptions>({})

  const { handleSubmit, control, reset } = useForm<FormModel>({
    defaultValues: { ...INITIAL_VALUES },
    mode: 'onChange',
  })

  const clickGuardar = async (data: FormModel) => {
    if (formOptions.onComplete) {
      setLoading(true)
      await cerrarModalModulo()
      setLoading(false)
      formOptions.onComplete(data)
    }
  }

  const cerrarModalModulo = async () => {
    setOpen(false)
    await delay(500)
    reset({ ...INITIAL_VALUES })
  }

  const refHandler: () => AsignarEtiquetaRef = () => ({
    open: (options = {}) => {
      setFormOptions(options)
      setOpen(true)
      reset({})
    },
  })
  useImperativeHandle(ref, refHandler, [reset])

  return (
    <>
      <CustomDialog
        isOpen={open}
        handleClose={cerrarModalModulo}
        title={formOptions.title || 'Asignar etiqueta'}
        icon="post_add"
      >
        <form onSubmit={handleSubmit(clickGuardar)}>
          <DialogContent style={{ margin: 0, padding: 0 }}>
            <Box height={2}>
              <ProgresoLineal mostrar={loading} />
            </Box>
            <Box p={3}>
              <FormInputAutocompleteEtiquetas
                id={'etiqueta'}
                loading={loading}
                control={control}
                name={'etiqueta'}
                placeholder="Seleccione una etiqueta"
                disabled={loading}
                options={etiquetasArray}
              />
            </Box>
          </DialogContent>
          <DialogActions
            sx={{
              my: 1,
              mx: 2,
              justifyContent: {
                lg: 'flex-end',
                md: 'flex-end',
                xs: 'center',
                sm: 'center',
              },
            }}
          >
            <Button
              variant={'outlined'}
              disabled={loading}
              onClick={cerrarModalModulo}
            >
              Cancelar
            </Button>
            <Button variant={'contained'} disabled={loading} type={'submit'}>
              Continuar
            </Button>
          </DialogActions>
        </form>
      </CustomDialog>
    </>
  )
}

export const FormAsignarEtiqueta = forwardRef(FormDialogComponent)
