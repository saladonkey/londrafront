import React from 'react'
import { Box, Typography } from '@mui/material'
import { usePlantilla } from '@/context/PlantillaProvider'
import { EDITOR_ITEM_LIST } from '@/app/admin/(configuracion)/tipos-documento/componentes'
import { ComponentePlantillaInfo, PlantillaForm } from '@/types/plantillaTypes'
import { useFormContext } from 'react-hook-form'

type Props = {
  componenteSeleccionado?: (index: string) => void
}

function EditorItemsComponent({}: Props) {
  const { itemSeleccionado, plantillaPublicada } = usePlantilla()

  const { watch } = useFormContext<PlantillaForm>()
  const componentesPlantilla = watch('plantilla.componentesPlantilla')

  const RenderComponente = (
    componentePlantillaField: ComponentePlantillaInfo,
    fieldIndex: number
  ) => {
    const etiqueta = componentePlantillaField.componente.etiqueta
    const formItem = EDITOR_ITEM_LIST[etiqueta]
    if (!formItem) return <></>
    if (!formItem.renderConfig) return <></>
    return formItem.renderConfig({
      componente: componentePlantillaField.componente,
      posicion: fieldIndex,
      modoLectura: plantillaPublicada,
      ocultarVistaPrevia: true,
      ocultarPropiedades: false,
    })
  }

  const compSeleccionado =
    itemSeleccionado >= 0 ? componentesPlantilla[itemSeleccionado] : null

  return (
    <>
      <Box>
        {compSeleccionado &&
          RenderComponente(compSeleccionado, itemSeleccionado)}
        {!compSeleccionado && (
          <>
            <Box mt={2}>
              <Typography color={'text.disabled'} align="center">
                Selecciona un componente del panel de edición
              </Typography>
            </Box>
          </>
        )}
      </Box>
    </>
  )
}

export const SeccionPropiedades = EditorItemsComponent
