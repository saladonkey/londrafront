import React, { forwardRef, useImperativeHandle, useState } from 'react'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { useAlerts, useSession } from '@/hooks'
import { delay, InterpreteMensajes } from '@/utils'
import { ListadoEtiquetaType } from '@/types/etiquetasType'
import { Theme } from '@mui/material'
import {
  EliminarEtiquetaHR,
  EliminarEtiquetaType,
} from './renderizadoEtiqueta/EliminarEtiquetaHR'
import { Constantes } from '@/config/Constantes'
import {
  AddEditEtiqueta,
  AddEditEtiquetaType,
} from './renderizadoEtiqueta/AddEditEtiqueta'
import { optionEtiquetaType } from '../form/FormInputAutocompleteEtiquetas'
import { useAuth } from '@/context/AuthProvider'
import { useEtiquetas } from '@/context/EtiquetasProvider'

const iconosPorTipo: { [key: string]: string } = {
  ADICIONAR: 'add',
  ELIMINAR: 'delete',
  MODIFICAR: 'drive_file_rename_outline',
  NUEVO: 'add',
}

const titulosPorTipo: { [key: string]: string } = {
  ADICIONAR: 'Agregar subetiqueta',
  ELIMINAR: 'Quitar etiqueta',
  MODIFICAR: 'Modificar etiqueta',
  NUEVO: 'Nueva etiqueta',
}

const construirCuerpoPeticion = (
  value: AddEditEtiquetaType
): { [key: string]: string | undefined } => {
  const body: { [key: string]: string | undefined } = {}

  if (value.idEtiquetaPadre) {
    body.idEtiquetaPadre = value.idEtiquetaPadre
  }
  if (value.nombre) {
    body.nombre = value.nombre
  }
  if (value.color) {
    body.color = value.color
  }

  return body
}

const obtenerEtiqueta = (options: optionEtiquetaType[], id?: string | null) => {
  const etiqueta = id ? options.find((option) => option.key === id) : undefined

  return etiqueta
    ? {
        id: etiqueta.value,
        titulo: etiqueta.label,
        color: etiqueta.color || '',
      }
    : undefined
}

export type ModalAbrirEtiqueta = {
  abrirModaEtiquetaHR: (value: string) => void
}

type ModalEtiquetaHRProps = {
  theme: Theme
  data?: ListadoEtiquetaType
}

const ModalEtiquetaHR: React.ForwardRefRenderFunction<
  ModalAbrirEtiqueta,
  ModalEtiquetaHRProps
> = ({ theme, data }, ref) => {
  const { Alerta } = useAlerts()
  const { rolUsuario } = useAuth()
  const { etiquetasArray, cargarEtiquetas } = useEtiquetas()
  const [abrirModal, setAbrirModal] = useState(false)
  const [tipo, setTipo] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const { sesionPeticion } = useSession()

  const abrirModaEtiquetaHR = (value: string) => {
    setTipo(value)
    setAbrirModal(true)
  }

  const cerrarModalEtiquetaHR = () => {
    setAbrirModal(false)
    setTipo(null)
  }

  // PETICIÓN PARA ELIMINAR ETIQUETA
  const accionEliminarEtiqueta = async (value: EliminarEtiquetaType) => {
    setLoading(true)
    try {
      const { mensaje } = await sesionPeticion({
        url: `${Constantes.baseUrl}/etiquetas/${value.id}`,
        tipo: 'delete',
        body: {
          idEtiquetaPadre: value.idEtiquetaPadre,
        },
      })
      await accionCorrecta(mensaje)
    } catch (e) {
      Alerta({
        mensaje: InterpreteMensajes(e),
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  // PETICIÓN PARA NUEVA ETIQUETA
  const accionNuevaEtiqueta = async (value: AddEditEtiquetaType) => {
    setLoading(true)
    try {
      const body = construirCuerpoPeticion(value)
      const { mensaje } = await sesionPeticion({
        url: `${Constantes.baseUrl}/etiquetas`,
        tipo: 'post',
        body,
      })
      await accionCorrecta(mensaje)
    } catch (e) {
      Alerta({
        mensaje: InterpreteMensajes(e),
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  // PETICIÓN PARA MODIFICAR ETIQUETA
  const accionModificarEtiqueta = async (value: AddEditEtiquetaType) => {
    setLoading(true)
    try {
      const body = construirCuerpoPeticion(value)
      const { mensaje } = await sesionPeticion({
        url: `${Constantes.baseUrl}/etiquetas/${value.id}`,
        tipo: 'put',
        body,
      })
      await accionCorrecta(mensaje)
    } catch (e) {
      Alerta({
        mensaje: InterpreteMensajes(e),
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  const accionCorrecta = async (mensaje: string) => {
    setLoading(true)
    cerrarModalEtiquetaHR()
    await delay(600)
    Alerta({
      mensaje: mensaje,
      variant: 'success',
    })
    if (rolUsuario?.idRol) {
      cargarEtiquetas(rolUsuario.idRol)
    }
  }

  useImperativeHandle(ref, () => ({
    abrirModaEtiquetaHR,
  }))

  const etiquetaPadre = obtenerEtiqueta(etiquetasArray, data?.idEtiquetaPadre)
  const etiqueta = {
    id: data?.id,
    titulo: data?.nombre,
    color: data?.color,
  }

  return (
    <CustomDialog
      isOpen={abrirModal}
      handleClose={cerrarModalEtiquetaHR}
      icon={iconosPorTipo[tipo || ''] || ''}
      title={titulosPorTipo[tipo || ''] || ''}
      maxWidth={tipo === 'ELIMINAR' ? 'xs' : 'sm'}
    >
      {tipo === 'ELIMINAR' && data && (
        <EliminarEtiquetaHR
          data={data}
          theme={theme}
          loading={loading}
          accionCancelar={cerrarModalEtiquetaHR}
          accionCorrecta={accionEliminarEtiqueta}
        />
      )}

      {(tipo === 'ADICIONAR' || tipo === 'MODIFICAR' || tipo === 'NUEVO') && (
        <AddEditEtiqueta
          tipo={tipo}
          theme={theme}
          options={etiquetasArray}
          loading={loading}
          etiqueta={tipo === 'MODIFICAR' ? etiqueta : undefined}
          etiquetaPadre={tipo === 'MODIFICAR' ? etiquetaPadre : etiqueta}
          accionCancelar={cerrarModalEtiquetaHR}
          accionCorrectaAdicionar={accionNuevaEtiqueta}
          accionCorrectaModificar={accionModificarEtiqueta}
          accionCorrectaNuevo={accionNuevaEtiqueta}
        />
      )}
    </CustomDialog>
  )
}

export default forwardRef(ModalEtiquetaHR)
