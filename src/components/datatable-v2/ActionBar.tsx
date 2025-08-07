import React, { ReactElement } from 'react'
import { ActionBarProps } from './Types'
import { TituloTabla } from '../datatable/TituloTabla.tsx'
import { AccionItem } from '@/types/hojaRutaTypes'

export const ActionBar = ({
  loading,
  onFilterClick,
  onResfreshClick,
  onActionAddClick,
  onCardModeClick,
  onTableModeClick,
}: ActionBarProps): ReactElement => {
  const armarAcciones = () => {
    const accionesJson: AccionItem[] = []

    if (onFilterClick) {
      accionesJson.push({
        tipoAccion: 'tooltip',
        name: 'filtrar',
        icono: 'search',
        label: 'Filtrar',
        onClick: onFilterClick,
        disabled: loading,
      })
    }

    if (onResfreshClick) {
      accionesJson.push({
        tipoAccion: 'tooltip',
        name: 'actualizar',
        icono: 'refresh',
        label: 'Actualizar',
        onClick: onResfreshClick,
        disabled: loading,
      })
    }

    if (onCardModeClick) {
      accionesJson.push({
        tipoAccion: 'tooltip',
        name: 'activar_modo_grid',
        icono: 'view_module',
        label: 'Activar el modo Grid',
        onClick: onCardModeClick,
        disabled: loading,
      })
    }

    if (onTableModeClick) {
      accionesJson.push({
        tipoAccion: 'tooltip',
        name: 'activar_modo_tabla',
        icono: 'view_list',
        label: 'Activar el modo Tabla',
        onClick: onTableModeClick,
        disabled: loading,
      })
    }

    if (onActionAddClick) {
      accionesJson.push({
        tipoAccion: 'boton',
        name: 'agregar',
        icono: 'add',
        label: 'Agregar',
        onClick: onActionAddClick,
        disabled: loading,
      })
    }

    return accionesJson
  }

  return (
    <TituloTabla
      tituloPrincipal="Documentos"
      tituloSecundario="Gestor de documentos"
      loading={loading}
      acciones={armarAcciones()}
      cantidadAccionesVisible={9}
    />
  )
}
