'use client'
import { createContext, ReactNode, useContext, useState } from 'react'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import { useSession } from '@/hooks'
import { optionEtiquetaType } from '@/components/form/FormInputAutocompleteEtiquetas'
import { EtiquetasType, ListadoEtiquetaType } from '@/types/etiquetasType'

interface ContextProps {
  etiquetas: EtiquetasType | null
  etiquetasArray: optionEtiquetaType[]
  cargarEtiquetas: (idRol: string) => void
  armarNombreCompleto: (idEtiqueta: string) => string
  accionAgregarEtiqueta: (
    idHojaRuta: string,
    idEtiqueta: string,
    cargoSeleccionado?: string
  ) => Promise<boolean>
  accionRemoverEtiqueta: (
    idHojaRuta: string,
    idEtiqueta: string,
    cargoSeleccionado?: string
  ) => Promise<boolean>
}

const EtiquetasContext = createContext<ContextProps>({} as ContextProps)

interface AuthContextType {
  children: ReactNode
}

export const EtiquetasProvider = ({ children }: AuthContextType) => {
  const [etiquetas, setEtiquetas] = useState<EtiquetasType | null>(null)
  const [etiquetasArray, setEtiquetasArray] = useState<optionEtiquetaType[]>([])

  const { sesionPeticionDatos } = useSession()

  const cargarEtiquetas = async (idRol: string) => {
    return await consultaObtenerEtiquetas(idRol)
  }

  const consultaObtenerEtiquetas = async (idRol: string) => {
    if (
      idRol === IdRolEnum.FUNCIONARIO ||
      idRol === IdRolEnum.GESTOR_CORRESPONDENCIA ||
      idRol === IdRolEnum.VENTANILLA ||
      idRol === IdRolEnum.GESTOR_SALIDA
    ) {
      const { esCorrecto, datos } = await sesionPeticionDatos<EtiquetasType>({
        url: `${Constantes.baseUrl}/etiquetas`,
        tipo: 'get',
      })
      if (!esCorrecto || !datos) return
      setEtiquetas(datos)
      setEtiquetasArray(_convertirListaEtiquetasArray(datos.etiquetas))
    } else {
      setEtiquetas(null)
    }
  }

  const _convertirListaEtiquetasArray = (
    value?: ListadoEtiquetaType[] | null
  ): optionEtiquetaType[] => {
    if (!value) return []

    const resultado: optionEtiquetaType[] = []

    const recorrerEtiquetas = (
      etiquetas: ListadoEtiquetaType[],
      nivel: number = 0,
      idEtiquetaPadre: string | null = null,
      path: string = ''
    ) => {
      for (const item of etiquetas) {
        const nuevoPath = path ? `${path}/${item.nombre}` : item.nombre

        const opcion: optionEtiquetaType = {
          key: item.id,
          value: item.id,
          label: item.nombre,
          disabled: false,
          color: item.color,
          nivel: nivel,
          idEtiquetaPadre: idEtiquetaPadre ?? '',
          path: nuevoPath,
        }

        resultado.push(opcion)

        // Si tiene subetiquetas, procesarlas aumentando el nivel
        if (item.subetiquetas && item.subetiquetas.length > 0) {
          recorrerEtiquetas(item.subetiquetas, nivel + 1, item.id, nuevoPath)
        }
      }
    }

    recorrerEtiquetas(value)

    return resultado
  }

  function armarPath(id: string, nodo: ListadoEtiquetaType): string {
    if (nodo.id === id) {
      return nodo.nombre
    }
    if (nodo.subetiquetas) {
      for (const subetiqueta of nodo.subetiquetas) {
        const path = armarPath(id, subetiqueta)
        if (path) {
          return `${nodo.nombre}/${path}`
        }
      }
    }
    return ''
  }

  const armarNombreCompleto = (idEtiqueta: string) => {
    const lista = etiquetas?.etiquetas || []
    for (const etiqueta of lista) {
      const fullname = armarPath(idEtiqueta, etiqueta)
      if (fullname) return fullname
    }
    return ''
  }

  const accionAgregarEtiqueta = async (
    idHojaRuta: string,
    idEtiqueta: string,
    cargoSeleccionado?: string
  ) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'post',
      url: `${Constantes.baseUrl}/hojas-ruta/etiquetas/agregar`,
      mostrarMensajeExito: true,
      body: {
        idEtiqueta,
        idHojaRuta,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    return esCorrecto
  }

  const accionRemoverEtiqueta = async (
    idHojaRuta: string,
    idEtiqueta: string,
    cargoSeleccionado?: string
  ) => {
    const { esCorrecto } = await sesionPeticionDatos({
      tipo: 'delete',
      url: `${Constantes.baseUrl}/hojas-ruta/etiquetas/remover`,
      mostrarMensajeExito: true,
      body: {
        idEtiqueta,
        idHojaRuta,
        realizarAccionComo: cargoSeleccionado,
      },
    })
    return esCorrecto
  }

  return (
    <EtiquetasContext.Provider
      value={{
        etiquetas,
        etiquetasArray,
        cargarEtiquetas,
        armarNombreCompleto,
        accionAgregarEtiqueta,
        accionRemoverEtiqueta,
      }}
    >
      {children}
    </EtiquetasContext.Provider>
  )
}

export const useEtiquetas = () => useContext(EtiquetasContext)
