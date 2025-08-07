import { optionsMenuType } from '@/components/menu/MenuCustom'
import { optionType } from '@/components/form'

export enum ParamTipoCompartir {
  HOJA_RUTA = 'hoja de ruta',
  DOCUMENTO = 'documento',
}

export const tipoCompartirPeticion = (
  value: ParamTipoCompartir
): 'documentos' | 'hojas-ruta' => {
  return value === ParamTipoCompartir.DOCUMENTO ? 'documentos' : 'hojas-ruta'
}

export type UsuarioAsignacionCompartidoType = {
  idUsuario: string
  nombre: string
  cargo: string
  genero?: string
  srcFoto?: string
}

export type UsuariosCompartirType = {
  idUsuario: string
  nombre: string
  cargo: string
  fechaExpiracion?: string | null
  genero?: string
  srcFoto?: string
  tipoParticipante?: string
  fechaPermiso?: string | null
  usuarioAsignacion?: UsuarioAsignacionCompartidoType
}

export type ConfiguracionCompartirType = {
  participanteVia?: boolean
  participantePara?: boolean
  participanteDe?: boolean
}

export type CompartirType = {
  usuariosCompartidos: UsuariosCompartirType[]
  participantes?: UsuariosCompartirType[]
  configuracionCompartir?: ConfiguracionCompartirType
  esPropietario?: boolean
  puedeCompartir?: boolean
}

export const optionMenuCompartir: optionsMenuType[] = [
  {
    tipo: 'editar',
    nombre: `Modificar`,
    icono: 'drive_file_rename_outline',
  },
  { tipo: 'eliminar', nombre: 'Quitar acceso', icono: 'delete' },
  { tipo: 'detalle', nombre: 'Más detalle', icono: 'info' },
]

export const optionsCompartidos: optionType[] = [
  { value: 'SI', key: 'SI', label: 'Si' },
  { value: 'NO', key: 'NO', label: 'No' },
]
