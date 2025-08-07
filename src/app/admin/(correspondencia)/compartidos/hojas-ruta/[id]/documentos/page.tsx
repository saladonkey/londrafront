'use client'
import React, { useEffect, useRef } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos.css'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos-componentes.css'
import {
  PanelRevisionHojaRuta,
  PanelRevisionRefProps,
} from '@/app/admin/(correspondencia)/(compartidos)'
import { useQueryParams } from '@/context/QueryParamsProvider'
import { LIMITE_POR_DEFECTO, PAGINA_POR_DEFECTO } from '@/config/Constantes'
import { useAuth } from '@/context/AuthProvider'

export default function Page() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { cargoSeleccionado } = useAuth()
  const { obtenerOrden, inicializarQueryParams } = useQueryParams()
  const { cargarHojaRuta, cerrarPanelDerecho } = useHojaRuta()
  const idHojaRuta = String(params.id)
  const panelRevisionRef = useRef<PanelRevisionRefProps>(null)

  useEffect(() => {
    const paramsConsultaParcial = inicializarQueryParams(searchParams, router, {
      cargo: cargoSeleccionado,
    })

    panelRevisionRef.current?.inicializarTabla([
      {
        campo: 'cite',
        nombre: 'Cite',
        ordenar: true,
        orden: obtenerOrden(paramsConsultaParcial, 'cite'),
      },
      {
        campo: 'tipoDocumento',
        nombre: 'Tipo de documento',
        ordenar: true,
        orden: obtenerOrden(paramsConsultaParcial, 'tipoDocumento'),
      },
      {
        campo: 'fechaCreacion',
        nombre: 'Fecha de creación',
        ordenar: true,
        orden: obtenerOrden(paramsConsultaParcial, 'fechaCreacion'),
      },
      {
        campo: 'estado',
        nombre: 'Estado',
        ordenar: true,
        width: '180px',
        orden: obtenerOrden(paramsConsultaParcial, 'estado'),
      },
      {
        campo: 'acciones',
        nombre: 'Acciones',
        width: '180px',
      },
    ])

    panelRevisionRef.current?.refresh(
      {
        ...paramsConsultaParcial,
        idHojaRuta,
      },
      {
        limite: String(LIMITE_POR_DEFECTO),
        pagina: String(PAGINA_POR_DEFECTO),
      }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargoSeleccionado])

  useEffect(() => {
    if (idHojaRuta) {
      cargarHojaRuta(idHojaRuta)
      cerrarPanelDerecho()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idHojaRuta, router])

  return (
    <>
      <title>{`Hoja ruta - Compartido conmigo`}</title>
      <PanelRevisionHojaRuta ref={panelRevisionRef} esCompartidoConmigo />
    </>
  )
}
