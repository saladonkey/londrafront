import {
  OrientacionPaginaEnum,
  TamanioPaginaEnum,
} from '@/app/admin/(configuracion)/tipos-documento/constants'
import { ConfigPaginaJSON } from '@/types/plantillaTypes'
import { env } from 'next-runtime-env'

export const Constantes = {
  baseUrl: env('NEXT_PUBLIC_BASE_URL') ?? '',
  siteName: env('NEXT_PUBLIC_SITE_NAME') ?? '',
  sitePath: env('NEXT_PUBLIC_PATH') ?? '',
  appEnv: env('NEXT_PUBLIC_APP_ENV') ?? '',
  ciudadaniaUrl: env('NEXT_PUBLIC_CIUDADANIA_URL') ?? '',
  firmadorUrl: env('NEXT_PUBLIC_FIRMADOR_URL') ?? '',
  apiOpenStreetMap: 'https://nominatim.openstreetmap.org',
  defaultLogin: String(env('NEXT_PUBLIC_DEFAULT_LOGIN')) === 'true',
  reCaptcha: env('NEXT_PUBLIC_RECAPTCHA_SITE_KEY') ?? '',
  frontendUrl: env('NEXT_PUBLIC_FRONTEND_URL') ?? '',
  cookieSecurity: String(env('NEXT_PUBLIC_COOKIE_SECURITY') ?? '') === 'true',
}

// RECURSOS PARA VALIDACIÓN NUMERO DE DOCUMENTO (CI O CIE)
const comp = /(-[A-Za-z0-9]{2}){0,1}/
const ext = /([eE][-]{1}){0,1}/
const doc = /[0-9]{3,10}/

export const regexp = {
  number: /^[0-9]\d*(\.\d+)?$/,
  phone: /^(6|7)\d{7}$/,
  integer: /^[1-9]+[0-9]*$/,
  codigos: /^[a-zA-Z-_0-9 ]+$/,
  alfanumericoCaracteresEspeciales: /^[A-Za-z0-9Ña-zñáéíóúÁÉÍÓÚ'° \s]+$/g,
  nombreApellidos: /^[A-ZÑa-zñáéíóúÁÉÍÓÚ'° \s]+$/,
  nroDocumento: new RegExp('^' + ext.source + doc.source + comp.source + '$'),
  website:
    /^[(http(s)?):\/\/(www\.)?a-zA-Z0-9@:%._\+~#=]{2,256}\.[a-z]{2,6}\b([-a-zA-Z0-9@:%_\+.~#?&//=]*)/,
  colorValido:
    /^#?([a-fA-F0-9]{6}|[a-fA-F0-9]{3})$|^rgb\((\d{1,2}|1\d\d|2[0-4]\d),\s*(\d{1,2}|1\d\d|2[0-4]\d),\s*(\d{1,2}|1\d\d|2[0-4]\d)\)$/,
  siglaPlantilla: /^[A-Z-]+$/,
}

export enum TipoEntidadEnum {
  NACIONAL = 'NACIONAL',
  REGIONAL = 'REGIONAL',
}
export enum TipoRolEnum {
  ADMINISTRADOR_ENTIDAD = 'ADMINISTRADOR_ENTIDAD',
  CIUDADANO = 'CIUDADANO',
  ENTIDAD_PUBLICA = 'ENTIDAD_PUBLICA',
  VENTANILLA = 'VENTANILLA',
  GESTOR_CORRESPONDENCIA = 'GESTOR_CORRESPONDENCIA',
  FUNCIONARIO = 'FUNCIONARIO',
  SECRETARIO = 'SECRETARIO',
  ADMINISTRADOR_CONTACTOS = 'ADMINISTRADOR_CONTACTOS',
  GESTOR_SALIDA = 'GESTOR_SALIDA',
}

export enum IdRolEnum {
  ADMINISTRADOR_ENTIDAD = '1',
  CIUDADANO = '2',
  ENTIDAD_PUBLICA = '3',
  VENTANILLA = '4',
  GESTOR_CORRESPONDENCIA = '5',
  FUNCIONARIO = '6',
  SECRETARIO = '7',
  ADMINISTRADOR_CONTACTOS = '8',
  GESTOR_SALIDA = '9',
}

export const ROLES_DEPENDIENTES_CARGO_TITULAR = [
  IdRolEnum.VENTANILLA,
  IdRolEnum.GESTOR_CORRESPONDENCIA,
  IdRolEnum.FUNCIONARIO,
  IdRolEnum.SECRETARIO,
]

export const ROLES_HABILITADOS_PARA_ASIGNACION = [
  IdRolEnum.ADMINISTRADOR_ENTIDAD,
  IdRolEnum.VENTANILLA,
  IdRolEnum.GESTOR_CORRESPONDENCIA,
  IdRolEnum.ADMINISTRADOR_CONTACTOS,
  IdRolEnum.GESTOR_SALIDA,
]

export const IdRegionalCero = '1' // TODO cambiar por un objeto: { id, nombre, color }
export const IDGestorCorrespondenciaCero = '1'
export const IDVentanillaDigital = '1'

export const LIMITE_DATOS_AUTOCOMPLETE = 50 // limite cantidad de datos en el autocomplete de (por el back el maximo es de 50)

export const MENSAJE_HOJA_RUTA_SIN_CITE = 'NUEVA HOJA DE RUTA'
export const MENSAJE_DOCUMENTO_SIN_CITE = 'SIN CITE'
export const MENSAJE_DOCUMENTO_NUEVO_DOCUMENTO = 'NUEVO DOCUMENTO'

export const Mosparo = {
  mosparoHost: env('NEXT_PUBLIC_MOSPARO_HOST') ?? '',
  mosparoUuid: env('NEXT_PUBLIC_MOSPARO_UUID') ?? '',
  mosparoPublicKey: env('NEXT_PUBLIC_MOSPARO_PUBLICKEY') ?? '',
}

export const CANTIDAD_MAXIMA_SOLICITUDES_BORRADOR_PARA_VDIGITAL = 1

export enum RealizarAccionComo {
  TITULAR = 'TITULAR',
  INTERINO = 'INTERINO',
}

export enum ModoPresentacion {
  CARD = 'CARD',
  LIST = 'LIST',
}

export const LIMITE_POR_DEFECTO = 10
export const PAGINA_POR_DEFECTO = 1
export const MODO_PRESENTACION_POR_DEFECTO = ModoPresentacion.LIST
export const BORDER_RADIUS_TITULO = '5px'

export const DEFAULT_PAGE_CONFIG: ConfigPaginaJSON = {
  orientacion: OrientacionPaginaEnum.PORTRAIT,
  tamanio: TamanioPaginaEnum.LETTER,
  margenSuperior: 5,
  margenInferior: 3,
  margenIzquierdo: 1.5,
  margenDerecho: 1.5,
}
