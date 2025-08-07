import { RespuestaCiudadanoItem } from '@/components/form/FormInputRespuestaCiudadano'

export type ResponderCiudadanoConfigType = {
  requerido: boolean
}

export type RespuestaCiudadanoValorType = {
  responderCiudadano: boolean
  items: RespuestaCiudadanoItem[]
}

export type ListaCiudadanoParamsType = {
  usuariosCiudadanos: Array<RespuestaCiudadanoItem>
}
