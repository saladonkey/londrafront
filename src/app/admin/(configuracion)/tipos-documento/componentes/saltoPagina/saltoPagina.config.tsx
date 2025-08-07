import React from 'react'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { RenderConfigProps } from '..'

type Props = RenderConfigProps

export function SaltoPaginaConfig(props: Props) {
  const { modoLectura } = props
  const renderFormEjemplo = () => {
    return (
      <>
        <div className={'ck-content'}>
          <div className={'page-break'}>
            <span className="page-break__label">Salto de página</span>
          </div>
        </div>
      </>
    )
  }

  if (modoLectura) return <>{renderFormEjemplo()}</>

  return (
    <>
      <ConfigItemLayout {...props} formEjemplo={renderFormEjemplo()} />
    </>
  )
}
