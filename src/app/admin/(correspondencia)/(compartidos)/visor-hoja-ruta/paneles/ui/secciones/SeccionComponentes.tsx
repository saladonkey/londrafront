import React, { Fragment } from 'react'
import { Box } from '@mui/material'
import { usePlantilla } from '@/context/PlantillaProvider'
import { EDITOR_ITEM_LIST } from '@/app/admin/(configuracion)/tipos-documento/componentes'
import { ItemLista } from '@/components/list-item/list-item'
import { ComponenteInfo } from '@/types/plantillaTypes'

type Props = {
  componenteSeleccionado?: (index: string) => void
}

function EditorItemsComponent({ componenteSeleccionado }: Props) {
  const {
    componentes,
    agregarItemPlantilla,
    modalComponentes,
    cerrarModalComponentes,
    plantillaPublicada,
  } = usePlantilla()

  const handleItemClick = (comp: ComponenteInfo) => {
    if (plantillaPublicada) return
    agregarItemPlantilla(comp.etiqueta)
    if (componenteSeleccionado) {
      componenteSeleccionado(comp.nombre)
    }
    if (modalComponentes) {
      cerrarModalComponentes()
    }
  }

  return (
    <>
      <Box px={2} pt={2}>
        {Object.keys(EDITOR_ITEM_LIST)
          .filter((key) => {
            return !componentes.find((comp) => comp.etiqueta === key)?._disabled
          })
          .map((key) => {
            const comp = componentes.find((comp) => comp.etiqueta === key)
            if (!comp) return <Fragment key={key}></Fragment>
            return (
              <Box key={key} id={comp.etiqueta}>
                <ItemLista
                  onClick={() => handleItemClick(comp)}
                  disabled={comp._disabled || plantillaPublicada}
                  titulo={comp.nombre}
                  icono={`${comp.icono}`}
                  descripcion={`${comp.descripcion}`}
                />
              </Box>
            )
          })}
      </Box>
    </>
  )
}

export const SeccionComponentes = EditorItemsComponent
