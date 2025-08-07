import React from 'react'
import { ItemName, RenderFormProps } from '..'

type Props = RenderFormProps<unknown, unknown, unknown>

export function SaltoPaginaForm({}: Props) {
  return (
    <>
      <div id={`${ItemName.saltoPagina}-form`} className={'ck-content'}>
        <div className={'page-break'}>
          <span className="page-break__label">Salto de página</span>
        </div>
      </div>
    </>
  )
}
