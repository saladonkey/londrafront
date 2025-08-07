import { PortalContactosType } from '@/app/inicio/utils/DatosPaginaInicio'
export interface cambioEntidad {
  id?: string
  entidad: string
  nombre: string
  sigla: string
  urlLogo?: string
  logo?: string
  tipoInstancia: string
  contactos?: PortalContactosType
}
