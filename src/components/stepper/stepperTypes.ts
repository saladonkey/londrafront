import { ReactNode } from 'react'

export interface StepperItemType {
  label: string
  icon: string
  skip?: boolean
  arrayCamposStep: string[]
  componente: ReactNode
  mensajeError?: string
}
