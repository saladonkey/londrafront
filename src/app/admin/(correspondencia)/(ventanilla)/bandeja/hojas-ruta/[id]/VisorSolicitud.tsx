import { PanelRevisionSolicitud } from '@/app/admin/(correspondencia)/(compartidos)'
import { useHojaRuta } from '@/context/HojaRutaProvider'
import { Ref, forwardRef, useImperativeHandle } from 'react'

export type VisorSolicitudOptions = {
  idHojaRuta: string
}

export type VisorSolicitudRef = {
  cargar: (opt: VisorSolicitudOptions) => void
}

type Props = {
  // nada
}

const VistaComponente = ({}: Props, ref: Ref<VisorSolicitudRef>) => {
  const { cargarHojaRuta } = useHojaRuta()

  const refHandler: () => VisorSolicitudRef = () => ({
    cargar: (options) => {
      cargarHojaRuta(options.idHojaRuta, { abrirPrimerDocumento: true })
    },
  })
  useImperativeHandle(ref, refHandler, [cargarHojaRuta])

  return (
    <>
      <PanelRevisionSolicitud />
    </>
  )
}

export const VisorSolicitud = forwardRef(VistaComponente)
