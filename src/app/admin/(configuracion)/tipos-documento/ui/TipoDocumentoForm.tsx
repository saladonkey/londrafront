import React, {
  Ref,
  forwardRef,
  useCallback,
  useImperativeHandle,
  useState,
} from 'react'
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  useTheme,
} from '@mui/material'
import { delay } from '@/utils'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { useForm } from 'react-hook-form'
import { useSession } from '@/hooks'
import { imprimir } from '@/utils/imprimir'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { FormInputDropdown, FormInputText } from '@/components/form'
import { Constantes } from '@/config/Constantes'
import { useDebouncedCallback } from 'use-debounce'

export type FormModel = {
  tipo: string
  nombre: string
  sigla: string
}

const INITIAL_VALUES: FormModel = {
  tipo: '',
  nombre: '',
  sigla: '',
}

export type FormOptions = {
  title?: string
  data?: FormModel
  onComplete?: (result: { id: string }) => void
}

export type FormRef = { open: (opt?: FormOptions) => void }

export type Props = {
  // nada
}

export interface tipoOptionsType {
  id: string
  codigo: string
  nombre: string
}

const FormDialogComponent = (props: Props, ref: Ref<FormRef>) => {
  const { sesionPeticionDatos } = useSession()
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [formOptions, setFormOptions] = useState<FormOptions>({})
  const [tipoOptions, setTipoOptions] = useState<tipoOptionsType[]>([])

  const { handleSubmit, control, reset, setValue } = useForm<FormModel>({
    defaultValues: { ...INITIAL_VALUES },
  })

  const peticionGuardar = async (dataForm: FormModel) => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<{
      id: string
    }>({
      url: `${Constantes.baseUrl}/admin/documentos/plantillas`,
      tipo: 'post',
      body: dataForm,
      mostrarMensajeExito: true,
    })
    setLoading(false)
    if (!esCorrecto || !datos) {
      return { id: '' }
    }
    return { id: datos.id }
  }

  const clickGuardar = async (data: FormModel) => {
    if (loading) return
    const success = await peticionGuardar(data)
    if (success && formOptions.onComplete) {
      await cerrarModalModulo()
      formOptions.onComplete(success)
    }
  }

  const cerrarModalModulo = async () => {
    setOpen(false)
    await delay(500)
    reset({ ...INITIAL_VALUES })
  }

  const peticionParametrosTipoOptions = async () => {
    setLoading(true)
    const { esCorrecto, datos } = await sesionPeticionDatos<tipoOptionsType[]>({
      url: `${Constantes.baseUrl}/parametros/TIPO_DOCUMENTO/listado`,
    })
    setLoading(false)
    if (!esCorrecto || !datos) {
      return
    }
    setTipoOptions(datos)
  }

  const init = async () => {
    await peticionParametrosTipoOptions()
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initCallback = useCallback(init, [])

  const refHandler: () => FormRef = () => ({
    open: (options = {}) => {
      setFormOptions(options)
      setOpen(true)
      reset(options.data || { ...INITIAL_VALUES })
      initCallback()
    },
  })
  useImperativeHandle(ref, refHandler, [reset, initCallback])

  const debouncedInputNombre = useDebouncedCallback((value: string) => {
    const sigla = value
      .split(' ')
      .map((palabra) => palabra[0])
      .join('')
      .toUpperCase()
    if (sigla) {
      setValue('sigla', sigla)
    }
  }, 500)

  return (
    <>
      <CustomDialog
        isOpen={open}
        handleClose={cerrarModalModulo}
        title={formOptions.title || 'Formulario de registro'}
      >
        <form onSubmit={handleSubmit(clickGuardar)}>
          <DialogContent style={{ margin: 0, padding: 0 }}>
            <Box height={2}>
              <ProgresoLineal mostrar={loading} />
            </Box>
            <Box p={3}>
              <Box>
                <FormInputDropdown
                  id={'tipo'}
                  name="tipo"
                  control={control}
                  label="Tipo"
                  disabled={loading}
                  options={tipoOptions.map((to) => ({
                    key: to.codigo,
                    label: to.nombre,
                    value: to.codigo,
                  }))}
                  renderValue={(selected) => {
                    if (!selected) {
                      return (
                        <span style={{ color: theme.palette.text.disabled }}>
                          Seleccione una opción
                        </span>
                      )
                    }
                    return (
                      tipoOptions.find((opt) => opt.codigo === selected)
                        ?.nombre || ''
                    )
                  }}
                  onChange={(event) => {
                    imprimir(event.target.value)
                  }}
                  rules={{ required: 'Este campo es requerido' }}
                />
              </Box>
              <Box mt={2}>
                <FormInputText
                  id={'nombre'}
                  control={control}
                  name="nombre"
                  label="Nombre"
                  placeholder="Ej.: Nota Interna"
                  disabled={loading}
                  onChange={(event) => {
                    debouncedInputNombre(event.target.value)
                  }}
                  rules={{
                    required: {
                      value: true,
                      message: 'Este campo es requerido',
                    },
                  }}
                />
              </Box>
              <Box mt={2}>
                <FormInputText
                  id={'sigla'}
                  control={control}
                  name="sigla"
                  label="Sigla"
                  placeholder="Ej.: NI"
                  disabled={loading}
                  rules={{
                    required: {
                      value: true,
                      message: 'Este campo es requerido',
                    },
                  }}
                />
              </Box>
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
              Guardar
            </Button>
          </DialogActions>
        </form>
      </CustomDialog>
    </>
  )
}

export const FormDialog = forwardRef(FormDialogComponent)
