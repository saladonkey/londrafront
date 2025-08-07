import React from 'react'
import { CopyToClipboard } from 'react-copy-to-clipboard'
import { useAlerts } from '@/hooks'

type CopiarPortapapelProps = {
  texto?: React.ReactNode

  children: React.ReactNode
  habilitar?: boolean
  duracionMensaje?: number
}

export const CopiarPortapapel: React.FC<CopiarPortapapelProps> = ({
  texto,
  children,
  habilitar = true,
  duracionMensaje = 1500,
}) => {
  //para el copiado de texto
  const { AlertaCopiaTexto } = useAlerts()
  const accionCopiar = () => {
    AlertaCopiaTexto({ mensaje: 'Texto copiado', duracion: duracionMensaje })
  }
  //pora converitr el texto en string
  const obtenerTextoNodo = (nodo: React.ReactNode): string => {
    if (typeof nodo === 'string') {
      return nodo
    } else if (Array.isArray(nodo)) {
      return nodo.map(obtenerTextoNodo).join('')
    } else if (React.isValidElement(nodo)) {
      return obtenerTextoNodo(nodo.props.children)
    } else {
      return 'No es posible copiar el texto.'
    }
  }
  return (
    <CopyToClipboard
      text={habilitar ? obtenerTextoNodo(texto) : ''}
      onCopy={() => (habilitar ? accionCopiar() : {})}
    >
      <div style={{ cursor: 'copy' }}>{children}</div>
    </CopyToClipboard>
  )
}
