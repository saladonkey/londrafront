'use client'
import React, { useEffect, useRef } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { siteName } from '@/utils'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos.css'
import '@/app/admin/(configuracion)/tipos-documento/[id]/estilos-componentes.css'
import { useDocumento } from '@/context/DocumentoProvider'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import {
  PanelRevisionHojaRuta,
  PanelRevisionRefProps,
} from '../../../(compartidos)'
import { useQueryParams } from '@/context/QueryParamsProvider'
import { LIMITE_POR_DEFECTO, PAGINA_POR_DEFECTO } from '@/config/Constantes'
import { useAuth } from '@/context/AuthProvider'

export default function Page() {
  const { obtenerOrden, inicializarQueryParams } = useQueryParams()
  const params = useParams()
  const { cargoSeleccionado } = useAuth()
  const searchParams = useSearchParams()
  const idHojaRuta = String(params.id)
  const panelRevisionRef = useRef<PanelRevisionRefProps>(null)

  const router = useRouter()
  const { cargarDocumentoParaVer } = useDocumento()
  const { cargarHojaRuta } = useHojaRuta()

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
  }, [])

  useEffect(() => {
    const init = async () => {
      if (idHojaRuta) {
        const datosHR = await cargarHojaRuta(idHojaRuta)
        const docPrincipal = datosHR?.idDocumentoPrincipal
        if (docPrincipal) {
          cargarDocumentoParaVer(docPrincipal)
        }
      }
    }
    init()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idHojaRuta, router])

  return (
    <>
      <title>{`Hoja de ruta - ${siteName()}`}</title>
      <PanelRevisionHojaRuta ref={panelRevisionRef} />
    </>
  )
}
