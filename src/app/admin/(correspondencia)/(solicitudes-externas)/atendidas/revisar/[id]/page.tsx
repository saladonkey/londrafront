'use client'
import { useParams } from 'next/navigation'
import { MainContainer } from '@/components/containers'
import { VistaPreviaSolicitudExternoDoblePanel } from '@/app/admin/(correspondencia)/(compartidos)/solicitudes-externas/VistaPreviaSolicitudExternoDoblePanel'

export default function Page() {
  const params = useParams()
  const idSolicitud = String(params.id)

  return (
    <MainContainer>
      <VistaPreviaSolicitudExternoDoblePanel
        rutaAtras={'/admin/atendidas/'}
        idSolicitud={idSolicitud}
      />
    </MainContainer>
  )
}
