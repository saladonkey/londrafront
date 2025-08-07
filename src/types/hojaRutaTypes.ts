//////// HOJA RUTA ////////

import { CriterioOrdenType } from './ordenTypes'
import { DatosPestania } from '@/components/pestanias/PestaniaItem'
import {
  ParamTipoParticipanteHR,
  ParticipanteSeleccionadoItem,
  RoleType,
  UsuarioType,
} from '@/app/inicio/types/loginTypes'
import { ChipOwnProps } from '@mui/material'
import { TipoIconoSvgType } from '@/components/icons/IconoSvg'
import { ConfiguracionCompartirType } from './compartirTypes'
import { TipoAsignacionCargo } from '@/app/admin/(administracion)/usuarios/types/cargoType'
import { OrientacionPaginaEnum } from '@/app/admin/(configuracion)/tipos-documento/constants'

export enum EstadoHojaRuta {
  EN_PROCESO = 'EN_PROCESO',
  CREADO = 'CREADO',
  NUEVO = 'NUEVO',
  ANULADO = 'ANULADO',
  CERRADO = 'CERRADO',
  ARCHIVADO = 'ARCHIVADO',
}

export enum EstadoDocumento {
  BORRADOR = 'BORRADOR',
  EN_REVISION = 'EN_REVISION',
  OBSERVADO = 'OBSERVADO',
  PENDIENTE_ASOCIACION = 'PENDIENTE_ASOCIACION',
  ASOCIACION_RECHAZADA = 'ASOCIACION_RECHAZADA',
  REVISADO = 'REVISADO',
  FIRMADO = 'FIRMADO',
  ANULADO = 'ANULADO',
}

export enum ParamClasificacion {
  SECRETO = 'SECRETO',
  CONFIDENCIAL = 'CONFIDENCIAL',
  RESERVADO = 'RESERVADO',
  PUBLICO = 'PUBLICO',
}

export type HojaRutaCRUDType = {
  idHojaRuta: string
  cite: string
  asunto: string
  tipo: string
  fechaCreacion: string
  fechaSolicitud: string
  fechaAtencion: string | null
  participante?: {
    idTipo: string
    tipo: ParamTipoParticipanteHR
    nombreCargo?: string
  }
  participanteConHojaRuta?: {
    nombrePersona: string
    nombreParticipante: string
    srcFotoPerfil?: string | null
    genero?: string | null
  }
  estado: EstadoHojaRuta
  accionesPermitidas: {
    tabla: AccionTablaHR[]
    visor: AccionVisorHR[]
  }
  valorDerivadoPor: ValorDerivadoDto | null
  accionRealizada: string | null
  valorDerivadoA: ValorDerivadoDto | null
  revisionesDocumento?: RevisionesDocHR[]
  cerradoPor?: CerradoPorDto | null
  reabiertoPor?: ReabiertoPorDto | null
  esCopia?: boolean | null
  citeHojaRutaPadre?: string | null
  tareasPendientes: number
  mensajeDerivadoPor?: string
  mensajeTareasPendientes?: string
  remitente?: DatosRemitenteSolicitudDto
  nombreVentanillaRecepcion?: string | null

  solicitudConRespuesta: boolean
  seAgrupoEn?: {
    id: string
    cite: string
    fecha: string
  }
  etiquetas: string[]
  cantidadUsuariosCompartidos?: number
}

export type HojaRutaInfo = {
  id: string
  cite: string
  citeHojaRutaPadre: string
  origenHojaRuta: string
  asunto: string
  estado: EstadoHojaRuta
  documentoPrincipal: DocumentoInfo
  idDocumentoPrincipal: string
  accionesPermitidas?: {
    tabla?: AccionTablaHR[] // tabla de hojas de ruta
    visor?: AccionVisorHR[] // visor de hoja de ruta
  }
  referencias: Array<{
    id: string
    cite: string
  }>
  hojasRutaAgrupadas: Array<{
    id: string
    cite: string
    fechaAgrupacion: string
  }>
  hojaRutaAgrupadaEn?: {
    cite: string
    fechaAgrupacion: string
    id: string
  }
  esCopia: boolean
  derivadoPor?: ValorDerivadoDto | null
  derivadoA?: ValorDerivadoDto | null
  cerradoPor?: CerradoPorDto | null
  participante?: {
    idTipo: string
    tipo: ParamTipoParticipanteHR
  }
  ventanillaRecepcion?: {
    nombre: string // nombre de la ventanilla
    usuario: string // nombre completo del usuario ventanilla
    fecha: string // Fecha y Hora de recepción
  }
  tiempoAtencion?: {
    titulo: string
    color: 'success' | 'warnign' | 'error'
  }
  derivacionesRealizadas?: Array<DerivacionesRealizadasHojaRutaType>
  datosSolicitante?: {
    nombrePersona: string
    fechaCreacion: string
    titulo: string
    tipoPersona: string
    solicitante: string
    tipoParticipante?: string
    genero?: string | null
    srcFoto?: string | null
  }
  etiquetas: string[]
  sincronizarAdjuntos?: boolean
}

export enum SolicitudesExternasSalidaEstado {
  PENDIENTE = 'PENDIENTE',
  ENVIADO = 'ENVIADO',
  ACEPTADO = 'ACEPTADO',
  RECHAZADO = 'RECHAZADO',
}

export type DocumentoInfo = {
  id: string
  cite: string
  asunto: string
  clasificacion: string
  estado: EstadoDocumento
  archivoGenerado?: ArchivoInfo
  adjuntos: Array<ArchivoInfo>
  tipoPlantilla: string
  tipoDocumento: string
  fechaModificacion: string
  fechaCreacion: string
  requiereAtencion: boolean
  documentoPrincipal: boolean
  accionesPermitidas?: {
    tabla?: AccionTablaDoc[] // tabla de documentos
    visor?: AccionVisorDoc[] // visor de documento
    editor?: AccionEditorDoc[] // editor de documento
  }
  estadoSolicitudExterna?: SolicitudesExternasSalidaEstado
}

export type ValoresDocumentoType = { [key: string]: unknown } // { 'FlujoAprobacion_0': { de, via, para } }

export type DocumentoConValores = DocumentoInfo & {
  id: string
  resumen: {
    asunto: string
    clasificacion: string
    solicitante: string
  }
  hojaRuta: {
    id: string
    cite: string
    asunto: string
    estado: EstadoHojaRuta
    usuarioAsociacion?: {
      nombre: string
      titulo: string
    }
    accionesPermitidas?: {
      tabla?: AccionTablaHR[] // tabla de hojas de ruta
      visor?: AccionVisorHR[] // visor de hoja de ruta
    }
  }
  plantilla?: PlantillaInfo
  valores?: ValoresDocumentoType
  accionesPermitidas?: {
    tabla?: AccionTablaDoc[] // tabla de documentos
    visor?: AccionVisorDoc[] // visor de documento
    editor?: AccionEditorDoc[] // editor de documento
  }
  idCargoAtencion: string // TODO
  observacion?: {
    general: string
  }
  configuracion: { permisoParaCompartir: ConfiguracionCompartirType }
  solicitudExterna?: {
    datosOrigen: {
      estado:
        | SolicitudesExternasSalidaEstado.ENVIADO
        | SolicitudesExternasSalidaEstado.PENDIENTE
      entidad: { sigla: string; nombre: string }
      fecha: string
    }
    datosDestino: {
      estado:
        | SolicitudesExternasSalidaEstado.PENDIENTE
        | SolicitudesExternasSalidaEstado.ACEPTADO
        | SolicitudesExternasSalidaEstado.RECHAZADO
      entidad: { sigla: string; nombre: string }
      fecha?: string
      observacion?: string
      estadoServicio?: { activo: boolean; mensaje: string }
    }
  }
}

export type ParamsOpt = {
  soloLectura: boolean
  rolUsuario?: RoleType
  usuario?: UsuarioType | null
  participanteSeleccionado?: ParticipanteSeleccionadoItem | null
  cargoSeleccionado: TipoAsignacionCargo | null

  idHojaRuta?: string
}

export type UseComponentType<V, P> = () => {
  consultaObtenerParametros?: (valorComp: V, opt: ParamsOpt) => Promise<P>
}

export type DocumentoForm = { doc: DocumentoConValores | '' }

export type ArchivoInfo = {
  id: string
  nombre: string
  nombreUUID: string
  url: string
  descargado: boolean
}

export type PlantillaInfo = {
  id: string
  nombre: string
  sigla: string
  version: number
  multiplesPara: boolean
  validezLegal: 'CIUDADANIA_DIGITAL' | 'FIRMA_DIGITAL'
  tipo: 'ESTANDAR' | 'EXTERNO' | 'ANULACION' | 'INTERNO_MASIVO'
  componentes: { [key: string]: ComponenteInfo } // { 'FlujoAprobacion': { config, ... } }
  configPagina: { orientacion: OrientacionPaginaEnum }
}

export type ComponenteInfo = {
  // TODO: NO SE USA
  etiqueta: string
  posicion: number
  config: unknown
}

export type PestaniaInfo = DatosPestania & {
  metadatos: {
    doc?: DocumentoInfo
    adj?: AdjuntoInfo
  }
}

export type AdjuntoInfo = ArchivoInfo & { idDocumento: string }

//////// DERIVACIONES ////////

export type DerivarAType = {
  referencias: Array<ReferenciaItem>
  derivaciones: Array<DerivacionItem>
  idTipoParticipante: string // participanteAuditoria (requerido si tiene más de 1)
}

export type ReferenciaItem = {
  id: string
  cite: string
}

export type DerivacionItem = {
  destinatario: DestinatarioItem | null
  tipoDerivacion: 'ORIGINAL' | 'COPIA'
  proveido: string
  otroProveido?: string // TODO - remover
  plazoAtencion?: string | null // YYYY-MM-DD
  prioridad?: string
}

export type DerivacionesRealizadasHojaRutaType = {
  idHojaRuta: string
  cite: string
  derivadoA: ValorDerivadoDto
}

export type DestinatarioItem = {
  tipo: ParamTipoParticipanteHR
  idTipo: string //                 | {idVentanilla}             | {idCargo}       | {idUsuario}     | {idGestorCorrespondencia}   | {idEntidad}     | {idOrganismo}     |
  idUsuario?: string //             | -                          | {idUsuario}     | {idUsuario}     | -                           | -               | -                 |
  nombre: string //                 | {nombreVentanilla}         | {nombrePersona} | {nombrePersona} | {nombreGestor}              | {nombreEntidad} | {nombreOrganismo} |
  titulo?: string //                | "Ventanilla" o "V Digital" | {nombreCargo}   | "Ciudadano"     | "Gestor de correspondencia" | "Entidad"       | {siglaOrganismo}  |
  cargoInterino?: boolean
  genero?: string | null //          | {genero del usuario si corresponde}
  fotoPerfil?: string | null //      | {fotoPerfil si corresponde}
  srcFoto?: string | null //      | {srcFoto si corresponde}
}

////////// ACCIONES PERMITIDAS /////////

export type TipoAccion =
  | 'tooltip'
  | 'boton'
  | 'boton_seleccionable'
  | 'ordenacion'
  | 'texto'
  | 'divider'
  | 'chip'
  | 'boton_con_tooltip'
  | 'divider_vertical'
  | 'boton_loading'

export type AccionItem = {
  name: string
  icono?: string
  iconoSvg?: TipoIconoSvgType
  color?: 'success' | 'error' | 'inherit' | 'primary' | 'secondary'
  label: string
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
  variant?: 'outlined' | 'contained'
  seleccionado?: boolean
  tipoAccion?: TipoAccion
  title_tooltip?: string //cuando tipo accion sea boton_con_tooltip
  botonSeleccionableItems?: Array<AccionItem>
  chipColor?: ChipOwnProps['color']
  itemsOrdenacion?: CriterioOrdenType[]
  onSelectItemOrdenacion?: (value: CriterioOrdenType[]) => void
}

export enum AccionPermitida {
  REVISAR = 'REVISAR',
  DERIVAR = 'DERIVAR',
  SEGUIMIENTO = 'SEGUIMIENTO',
  MODIFICAR_ASUNTO_HR = 'MODIFICAR_ASUNTO_HR',
  CERRAR_SOLICITUD = 'CERRAR_SOLICITUD',
  CERRAR_HOJA_RUTA = 'CERRAR_HOJA_RUTA',
  REABRIR = 'REABRIR',
  ARCHIVAR = 'ARCHIVAR',
  DESARCHIVAR = 'DESARCHIVAR',
  ELIMINAR = 'ELIMINAR',
  VER = 'VER',
  EDITAR = 'EDITAR',
  EDITAR_SOLICITUD = 'EDITAR_SOLICITUD',
  GUARDAR = 'GUARDAR',
  DUPLICAR = 'DUPLICAR',
  ENVIAR = 'ENVIAR',
  APROBAR = 'APROBAR',
  OBSERVAR = 'OBSERVAR',
  ACEPTAR_ASOCIACION = 'ACEPTAR_ASOCIACION',
  RECHAZAR_ASOCIACION = 'RECHAZAR_ASOCIACION',
  CREAR_DOCUMENTO = 'CREAR_DOCUMENTO',
  ASOCIAR_OTRA_HOJA_RUTA = 'ASOCIAR_OTRA_HOJA_RUTA',
  VOLVER_A_ENVIAR = 'VOLVER_A_ENVIAR',
  ASOCIAR_NUEVA_HOJA_RUTA = 'ASOCIAR_NUEVA_HOJA_RUTA',
  TRANSFERIR_AL_TITULAR = 'TRANSFERIR_AL_TITULAR',
  TRANSFERIR_AL_INTERINO = 'TRANSFERIR_AL_INTERINO',
  COMPARTIR = 'COMPARTIR',
  ENVIAR_DOCUMENTO_EXTERNO = 'ENVIAR_DOCUMENTO_EXTERNO',
  REENVIAR_DOCUMENTO_EXTERNO = 'REENVIAR_DOCUMENTO_EXTERNO',
}

export type AccionTablaHR =
  | AccionPermitida.REVISAR
  | AccionPermitida.DERIVAR
  | AccionPermitida.SEGUIMIENTO
  | AccionPermitida.CERRAR_SOLICITUD
  | AccionPermitida.CERRAR_HOJA_RUTA
  | AccionPermitida.REABRIR
  | AccionPermitida.ELIMINAR
  | AccionPermitida.ARCHIVAR
  | AccionPermitida.DESARCHIVAR
  | AccionPermitida.TRANSFERIR_AL_TITULAR
  | AccionPermitida.TRANSFERIR_AL_INTERINO
  | AccionPermitida.COMPARTIR

  // VENTANILLA
  | AccionPermitida.VER
  | AccionPermitida.EDITAR

export type AccionVisorHR =
  | AccionPermitida.CREAR_DOCUMENTO
  | AccionPermitida.DERIVAR
  | AccionPermitida.CERRAR_SOLICITUD
  | AccionPermitida.MODIFICAR_ASUNTO_HR

export type AccionTablaDoc =
  | AccionPermitida.EDITAR
  | AccionPermitida.SEGUIMIENTO
  | AccionPermitida.VER
  | AccionPermitida.ELIMINAR
  | AccionPermitida.EDITAR_SOLICITUD

export type AccionVisorDoc =
  | AccionPermitida.APROBAR
  | AccionPermitida.OBSERVAR
  | AccionPermitida.ACEPTAR_ASOCIACION
  | AccionPermitida.RECHAZAR_ASOCIACION
  | AccionPermitida.ASOCIAR_NUEVA_HOJA_RUTA
  | AccionPermitida.ASOCIAR_OTRA_HOJA_RUTA
  | AccionPermitida.VOLVER_A_ENVIAR
  | AccionPermitida.DUPLICAR
  | AccionPermitida.ENVIAR_DOCUMENTO_EXTERNO
  | AccionPermitida.REENVIAR_DOCUMENTO_EXTERNO

export type AccionEditorDoc =
  | AccionPermitida.GUARDAR
  | AccionPermitida.ENVIAR
  | AccionPermitida.DUPLICAR

export class ValorDerivadoPorSolicitudDto {
  // TODO: NO SE USA
  nombre?: string
  cargo?: string
  fechaDerivacion?: string
}

export class ValorPrioridadDto {
  codigo?: string
  color?: string
}

export class ValorTiempoAtencionDto {
  titulo?: string | null
  color?: string | null
}

export class ValorDerivadoDto {
  proveido?: string
  nombrePersona?: string
  tipoParticipante?: string
  genero?: string | null
  srcFoto?: string | null
  nombreParticipante?: string
  fechaDerivacion?: string
  prioridad?: ValorPrioridadDto | null
  tiempoAtencion?: {
    titulo?: string | null
    color?: string | null
  } | null
}

export class CerradoPorDto {
  nombrePersona?: string
  nombreParticipante?: string
  fecha?: string
  motivoCierre?: string
  genero?: string | null
  srcFoto?: string | null
  tipoParticipante?: string | null
}

export class ReabiertoPorDto {
  nombrePersona?: string
  nombreParticipante?: string
  fecha?: string
  motivoReapertura?: string
}

export type RevisionesDocHR = {
  tarea: string
  fecha: string
  usuario?: {
    nombrePersona: string
    tipoParticipante: string
    nombreParticipante: string
    fechaAsignacion: string
  }
}

export type DatosRemitenteSolicitudDto = {
  nombrePersona?: string
  fechaCreacion?: string
  titulo?: string
  tipoSolicitante?: string
}

export enum paramSolicitante {
  PERSONA_NATURAL = 'PERSONA_NATURAL',
  ENTIDAD_PRIVADA = 'ENTIDAD_PRIVADA',
  ENTIDAD_PUBLICA = 'ENTIDAD_PUBLICA',
  USUARIO_INTERNO = 'USUARIO_INTERNO',
}

// NOTA.- Estos valores no deben contener el caracter "," porque se lo utiliza para separar los valores en el filtro de búsqueda
export enum TareasCompletadasEnum {
  GENERE_DOCUMENTO = 'Agregué nuevos documentos',
  DOCUMENTO_ENVIADO_REVISION = 'Documento enviado para revisión',
  DOCUMENTO_ENVIADO_REVISION_DERIVACION_AUTOMATICA = 'Documento enviado para revisión con derivación automática',
  DOCUMENTO_ENVIADO_PARA_ASOCIACION = 'Documento enviado para asociación',
  DOCUMENTO_OBSERVADO = 'Observé un documento',
  DOCUMENTO_REVISADO = 'Documento revisado',
  CERRE_HOJA_RUTA = 'Cerré hoja de ruta',
  AGRUPE_LA_HOJA_RUTA = 'Agrupé la hoja de ruta',
}
