'use client'

import React from 'react'
import { useParams } from 'next/navigation'
import FormularioSolicitud from '@/app/admin/(correspondencia)/(solicitudes-externas)/solicitudes/crear-solicitud/ui/formulario-solicitud'
import { MainContainer } from '@/components/containers'
import { siteName } from '@/utils'

export default function Page() {
  const params = useParams()
  const idSolicitud = String(params.id)

  return (
    <MainContainer>
      <title>{`Editar solicitud - ${siteName()}`}</title>
      <FormularioSolicitud
        idSolicitud={idSolicitud}
        tituloFormulario={'Modifica tu solicitud'}
        rutaBotonAtras={'/admin/solicitudes'}
      />
    </MainContainer>
  )
}
