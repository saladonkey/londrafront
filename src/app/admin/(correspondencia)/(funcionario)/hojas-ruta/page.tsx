'use client'
import { useEffect, useRef } from 'react'
import { useAuth } from '@/context/AuthProvider'
import {
  TAB_BANDEJA_PENDIENTES,
  TablaHojasRuta,
  TableRefProps,
} from './ui/TablaHojasRuta'
import {
  IdRolEnum,
  LIMITE_POR_DEFECTO,
  PAGINA_POR_DEFECTO,
  RealizarAccionComo,
} from '@/config/Constantes'
import { useQueryParams } from '@/context/QueryParamsProvider'
import { siteName } from '@/utils'
import { useRouter, useSearchParams } from 'next/navigation'

export default function Page() {
  const tableRef = useRef<TableRefProps>(null)
  const { cargoSeleccionado, rolUsuario } = useAuth()

  const searchParams = useSearchParams()
  const router = useRouter()

  const { inicializarQueryParams, obtenerOrden } = useQueryParams()
  useEffect(() => {
    const accesoPermitido = Boolean(
      rolUsuario && rolUsuario.idRol === IdRolEnum.FUNCIONARIO
    )
    if (!accesoPermitido) return
    const paramsConsultaParcial = inicializarQueryParams(searchParams, router, {
      cargo: cargoSeleccionado,
    })

    tableRef.current?.inicializarTabla(
      [
        { campo: '', nombre: '' },
        {
          campo: 'cite',
          nombre: 'Hoja de ruta',
          ordenar: true,
          orden: obtenerOrden(paramsConsultaParcial, 'cite'),
        },
        {
          campo: 'enviadoPor',
          nombre: 'Derivado por',
        },
        { campo: 'acciones', nombre: 'Acciones', width: '180px' },
      ],
      [
        {
          campo: 'cite',
          nombre: 'Hoja Ruta',
          ordenar: true,
          orden: obtenerOrden(paramsConsultaParcial, 'cite'),
        },
        {
          campo: 'enviadoPor',
          nombre: 'Derivado por',
        },
        {
          campo: 'derivadoA',
          nombre: 'Acción realizada',
        },
        { campo: 'acciones', nombre: 'Acciones', width: '180px' },
      ],
      [
        {
          campo: 'cite',
          nombre: 'Hoja Ruta',
          ordenar: true,
          orden: obtenerOrden(paramsConsultaParcial, 'cite'),
        },
        {
          campo: 'fechaCreacion',
          nombre: 'Fecha de creación',
          ordenar: true,
          orden: obtenerOrden(paramsConsultaParcial, 'fechaCreacion'),
          width: '200px',
        },
        { campo: 'acciones', nombre: 'Acciones', width: '180px' },
      ]
    )
    tableRef.current?.refresh(
      {
        ...paramsConsultaParcial,
        cargo: cargoSeleccionado as unknown as RealizarAccionComo,
        etiqueta: null,
      },
      {
        tabBandejaHR: String(TAB_BANDEJA_PENDIENTES),
        limite: String(LIMITE_POR_DEFECTO),
        pagina: String(PAGINA_POR_DEFECTO),
      }
    )

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cargoSeleccionado])

  return (
    <>
      <title>{`Hojas de ruta - ${siteName()}`}</title>
      <TablaHojasRuta ref={tableRef} />
    </>
  )
}
