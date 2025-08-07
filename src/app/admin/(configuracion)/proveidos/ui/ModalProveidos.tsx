import { IconoBoton } from '@/components/botones/IconoBoton'
import { FormInputText } from '@/components/form'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { useAlerts, useSession } from '@/hooks'
import { DialogActions, DialogContent, Grid } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ProveidoCRUDType } from '../types/proveidoCRUDTypes'
import { Constantes } from '@/config/Constantes'
import { InterpreteMensajes } from '@/utils'
import { imprimir } from '@/utils/imprimir'

export interface ModalProveidosType {
  actualizarProveido?: ProveidoCRUDType | null
  accionCorrecta: () => void
  accionCancelar: () => void
}

export default function ModalProveidos({
  actualizarProveido,
  accionCorrecta,
  accionCancelar,
}: ModalProveidosType) {
  const { control, handleSubmit, formState } = useForm({
    defaultValues: {
      id: actualizarProveido?.id,
      proveido: actualizarProveido?.proveido,
    },
    mode: 'onChange',
  })
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  //#region BOTON GUARDAR

  const guardarProveido = async (datos: any) => {
    try {
      setLoadingModal(true)
      const respuesta = await sesionPeticion({
        tipo: datos.id ? 'patch' : 'post',
        url: `${Constantes.baseUrl}/parametricas/proveido${datos.id ? `/${datos.id}` : ''}`,
        body: datos,
      })
      Alerta({ mensaje: InterpreteMensajes(respuesta), variant: 'success' })
      accionCorrecta()
    } catch (error) {
      imprimir(`Error al crear proveído`)
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }
  //#endregion

  return (
    <>
      <DialogContent>
        <Grid container direction={'column'}>
          <Grid item>
            <FormInputText
              variant="outlined"
              control={control}
              id="proveido"
              label="Nombre del proveído"
              name="proveido"
              placeholder="Ej: Atención urgente"
              disabled={loadingModal}
              rules={{
                required: 'Este campo es requerido',
                maxLength: { value: 255, message: 'Maximo de 255 caracteres' },
                minLength: { value: 3, message: 'Minimo de 3 caracteres' },
              }}
            />
          </Grid>
          <ProgresoLineal mostrar={loadingModal} />
        </Grid>
      </DialogContent>
      <DialogActions>
        <IconoBoton
          id={'cancelar'}
          texto={'CANCELAR'}
          icono={''}
          descripcion={'cancelar'}
          variant="outlined"
          accion={accionCancelar}
        />
        <IconoBoton
          id={'guardar'}
          texto={'GUARDAR'}
          icono={'add'}
          descripcion={'Guardar proveido'}
          disabled={!formState.isValid}
          accion={handleSubmit(guardarProveido)}
        />
      </DialogActions>
    </>
  )
}
