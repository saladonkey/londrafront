export type AccionesEtiquetaType = 'MODIFICAR' | 'ELIMINAR' | 'ADICIONAR'

export type ListadoEtiquetaType = {
  id: string
  nombre: string
  color: string
  cantidad?: number
  idEtiquetaPadre?: string | null
  acciones?: AccionesEtiquetaType[]
  subetiquetas?: ListadoEtiquetaType[] | null
}

export type EtiquetasType = {
  adicionar?: boolean
  etiquetas?: ListadoEtiquetaType[] | null
}
