import { FiltroUnidadOrganizacional } from '../FiltroDirectorio'
import { Paginacion } from '@/components/datatable/Paginacion'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import React, { ReactNode } from 'react'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { optionType } from '@/components/form'
import { AccionItem } from '@/types/hojaRutaTypes'
import { useAuth } from '@/context/AuthProvider'
import { Dot } from '@/components/dot/Dot'

export type TablaOrganismosType = {
  errorData: any
  loading: boolean
  ordenCriterios: Array<CriterioOrdenType>
  setOrdenCriterios: (value: React.SetStateAction<CriterioOrdenType[]>) => void
  contenidoTabla: Array<Array<ReactNode>>
  accionesJson?: AccionItem[]
  mostrarFiltro: boolean
  filtroNombre: string
  filtroEstado: string
  filtroRegional: optionType[] | undefined
  setFiltroRegional: (
    value: React.SetStateAction<optionType[] | undefined>
  ) => void
  setFiltroNombre: (value: React.SetStateAction<string>) => void
  setFiltroEstado: (value: React.SetStateAction<string>) => void
  pagina: number
  limite: number
  total: number
  setPagina: (value: React.SetStateAction<number>) => void
  setLimite: (value: React.SetStateAction<number>) => void
}

export const TablaOrganismos = ({
  errorData,
  loading,
  ordenCriterios,
  setOrdenCriterios,
  contenidoTabla,
  mostrarFiltro,
  filtroNombre,
  filtroEstado,
  filtroRegional,
  setFiltroNombre,
  setFiltroEstado,
  setFiltroRegional,
  pagina,
  limite,
  total,
  setPagina,
  setLimite,
  accionesJson,
}: TablaOrganismosType) => {
  const { regionalSeleccionada } = useAuth()
  return (
    <CustomDataTable
      titulo={'Unidades organizacionales'}
      descripcion={
        regionalSeleccionada ? (
          <Dot
            label={regionalSeleccionada.label}
            variant="regional"
            color={regionalSeleccionada.metadata.color}
          />
        ) : (
          'Gestor de unidades organizacionales'
        )
      }
      flexWrap={true}
      accionesJson={accionesJson}
      error={!!errorData}
      cargando={loading}
      columnas={ordenCriterios}
      cambioOrdenCriterios={setOrdenCriterios}
      contenidoTabla={contenidoTabla}
      filtros={
        mostrarFiltro && (
          <FiltroUnidadOrganizacional
            cargando={loading}
            filtroNombre={filtroNombre}
            filtroEstado={filtroEstado}
            filtroRegional={filtroRegional}
            accionCorrecta={(filtros) => {
              setPagina(1)
              setLimite(10)
              setFiltroNombre(filtros.nombre)
              setFiltroEstado(filtros.estado)
              setFiltroRegional(filtros.regional)
            }}
            accionCerrar={() => {}}
          />
        )
      }
      paginacion={
        <Paginacion
          pagina={pagina}
          limite={limite}
          total={total}
          cambioPagina={setPagina}
          cambioLimite={setLimite}
          cambiarPaginaUnoAlCambiarLimite
        />
      }
    />
  )
}
