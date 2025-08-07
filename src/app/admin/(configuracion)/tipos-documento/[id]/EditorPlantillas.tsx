import { PanelEdicionPlantillas } from '@/app/admin/(correspondencia)/(compartidos)'
import { usePlantilla } from '@/context/PlantillaProvider'
import { Ref, forwardRef, useImperativeHandle } from 'react'

export type EditorPlantillasOptions = {
  idPlantilla?: string
  vistaHTML?: boolean
  vistaPDF?: boolean
}

export type EditorPlantillasRef = {
  cargar: (opt?: EditorPlantillasOptions) => void
}

type Props = {
  // nada
}

const VistaComponente = ({}: Props, ref: Ref<EditorPlantillasRef>) => {
  const {
    cargarPlantillaParaEditar,
    cargarNuevaPlantillaParaEditar,
    cargarPlantillaParaVer,
    cargarPlantillaPDF,
  } = usePlantilla()

  const refHandler: () => EditorPlantillasRef = () => ({
    cargar: (options = {}) => {
      if (options.idPlantilla && options.vistaHTML) {
        return cargarPlantillaParaVer(options.idPlantilla)
      }
      if (options.idPlantilla && options.vistaPDF) {
        return cargarPlantillaPDF(options.idPlantilla)
      }
      if (options.idPlantilla) {
        return cargarPlantillaParaEditar(options.idPlantilla, null)
      }
      if (!options.idPlantilla) {
        return cargarNuevaPlantillaParaEditar()
      }
    },
  })
  useImperativeHandle(ref, refHandler, [
    cargarPlantillaParaEditar,
    cargarNuevaPlantillaParaEditar,
    cargarPlantillaParaVer,
    cargarPlantillaPDF,
  ])

  return (
    <>
      <PanelEdicionPlantillas />
    </>
  )
}

export const EditorPlantillas = forwardRef(VistaComponente)
