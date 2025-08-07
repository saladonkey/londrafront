import { ReactElement } from 'react'
import { CiteConfig, CiteForm } from './cite'
import { TituloConfig, TituloForm } from './titulo'
import {
  ClasificacionConfig,
  ClasificacionForm,
  useClasificacion,
} from './clasificacion'
import { AsuntoConfig, AsuntoForm } from './asunto'
import { ReferenciaConfig, ReferenciaForm } from './referencia'
import {
  FlujoAprobacionConfig,
  FlujoAprobacionForm,
  useFlujoAprobacion,
} from './flujoAprobacion'
import {
  FlujoAprobacionInvisibleConfig,
  FlujoAprobacionInvisibleForm,
  useFlujoAprobacionInvisible,
} from './flujoAprobacionInvisible'
import {
  DerivacionAutomaticaConfig,
  DerivacionAutomaticaForm,
  useDerivacionAutomatica,
} from './derivacionAutomatica'
import { ContenidoHTMLConfig, ContenidoHTMLForm } from './contenidoHTML'
import { ArchivoAdjuntoConfig, ArchivoAdjuntoForm } from './archivoAdjunto'
import { ConCopiaArchivoConfig, ConCopiaArchivoForm } from './conCopiaArchivo'
import { SaltoPaginaConfig, SaltoPaginaForm } from './saltoPagina'
import { PiePaginaConfig } from './piePagina'
import { PlantillaInfo, UseComponentType } from '@/types/hojaRutaTypes'
import { ComponenteInfo } from '@/types/plantillaTypes'
import {
  ListaContactosConfig,
  ListaContactosForm,
  useListaContactos,
} from './listaContactos'
import { TextoHTMLConfig, TextoHTMLForm } from './textoHTML'
import {
  AnulacionDocumentoConfig,
  AnulacionDocumentoForm,
} from './anulacionDocumento'
import {
  DocumentoMasivoConfig,
  DocumentoMasivoForm,
  useDocumentoMasivo,
} from './documentoMasivo'
import {
  RespuestaCiudadanoConfig,
  RespuestaCiudadanoForm,
  useListaCiudadanos,
} from './respuestaCiudadano'
import { FormInputFechaConfig, FormInputFechaForm } from './formInputFecha'
import { FormInputTextoConfig, FormInputTextoForm } from './formInputTexto'
import {
  FormInputOpcionesConfig,
  FormInputOpcionesForm,
} from './formInputOpciones'
import { FormInputListaConfig, FormInputListaForm } from './formInputLista'
import {
  ReferenciaExternaConfig,
  ReferenciaExternaForm,
} from './referencia-externa'

export enum ItemName {
  cite = 'cite',
  titulo = 'titulo',
  clasificacion = 'clasificacion',
  asunto = 'asunto',
  referencia = 'referencia',
  flujoAprobacion = 'flujoAprobacion',
  flujoAprobacionInvisible = 'flujoAprobacionInvisible',
  derivacionAutomatica = 'derivacionAutomatica',
  contenidoHTML = 'contenidoHTML',
  documentoPrincipal = 'documentoPrincipal',
  archivoAdjunto = 'archivoAdjunto',
  conCopiaArchivo = 'conCopiaArchivo',
  saltoPagina = 'saltoPagina',
  piePagina = 'piePagina',
  listaContactos = 'listaContactos',
  textoHTML = 'textoHTML',
  anulacionDocumento = 'anulacionDocumento',
  documentoMasivo = 'documentoMasivo',
  respuestaCiudadano = 'respuestaCiudadano',

  // Campos de entrada de tipo formulario
  formInputOpciones = 'formInputOpciones',
  formInputLista = 'formInputLista',
  formInputTexto = 'formInputTexto',
  formInputFecha = 'formInputFecha',

  referenciaExterna = 'referenciaExterna',
}

export type FormConfig = any

export type FormProps<T> = {
  name: string
  disabled?: boolean
  value: T
  onChange?: (value: T) => void
}

export type FormOptions = {
  modoLectura?: boolean
  modoPlantilla?: boolean
}

export type RenderFormProps<C, V, P> = {
  name: string
  config: C
  value: V
  disabled: boolean
  enviandoDocumento: boolean
  plantilla?: PlantillaInfo
  params?: P
}

export type RenderConfigProps = {
  componente: ComponenteInfo
  posicion: number
  modoLectura: boolean
  ocultarVistaPrevia: boolean
  ocultarPropiedades: boolean
}

export type EditorItem<C, V, P> = {
  renderFormulario: (props: RenderFormProps<C, V, P>) => ReactElement
  renderConfig?: (props: RenderConfigProps) => ReactElement
  useComponent?: UseComponentType<V, P>
  descripcion?: string
  descripcionFormulario?: string
}

export type EditorItemList = {
  [key: string]: EditorItem<any, any, any>
}

export const useComponentList: {
  [key: string]: UseComponentType<any, any>
} = {
  [ItemName.clasificacion]: useClasificacion,
  [ItemName.flujoAprobacion]: useFlujoAprobacion,
  [ItemName.flujoAprobacionInvisible]: useFlujoAprobacionInvisible,
  [ItemName.derivacionAutomatica]: useDerivacionAutomatica,
  [ItemName.listaContactos]: useListaContactos,
  [ItemName.documentoMasivo]: useDocumentoMasivo,
  [ItemName.respuestaCiudadano]: useListaCiudadanos,
}

export const EDITOR_ITEM_LIST: EditorItemList = {
  [ItemName.cite]: {
    renderConfig: (props) => <CiteConfig {...props} />,
    renderFormulario: (props) => <CiteForm {...props} />,
    descripcion:
      'Es la cabecera del documento y es un componente único. Se generará automáticamente en cada página de tu documento y puedes personalizar las propiedades que deseas que aparezcan.',
    descripcionFormulario:
      'Información que identifica de manera única tu documento, como el cite del documento, el cite de la hoja de ruta, la fecha y el código QR. Estos datos se generan una vez que el documento ha sido aprobado por todos los participantes.',
  },
  [ItemName.titulo]: {
    renderConfig: (props) => <TituloConfig {...props} />,
    renderFormulario: (props) => <TituloForm {...props} />,
    descripcion:
      'Es el título del documento, permitiéndote identificar las diferentes secciones dentro del mismo.',
  },
  [ItemName.clasificacion]: {
    renderConfig: (props) => <ClasificacionConfig {...props} />,
    renderFormulario: (props) => <ClasificacionForm {...props} />,
    useComponent: useClasificacion,
    descripcion:
      'La clasificación del documento te permitirá identificar el tipo de documento que estás creando. Basado en la clasificación, se aplican reglas de visualización específicas.',
    descripcionFormulario:
      'Selecciona la clasificación del documento, en base a la clasificación tu documento tendrá permisos de visualización por defecto.',
  },
  [ItemName.asunto]: {
    renderConfig: (props) => <AsuntoConfig {...props} />,
    renderFormulario: (props) => <AsuntoForm {...props} />,
    descripcion:
      'Es el asunto del documento, permitiéndote identificar el tema principal del documento.',
    descripcionFormulario:
      'Ingresa un asunto claro y conciso que identifique el tema principal del documento.',
  },
  [ItemName.referencia]: {
    renderConfig: (props) => <ReferenciaConfig {...props} />,
    renderFormulario: (props) => <ReferenciaForm {...props} />,
    descripcion: 'Permite hacer referencia a otros documentos relevantes.',
    descripcionFormulario:
      'Ingresa la referencia del documento, puedes hacer referencia a otros documentos relevantes.',
  },
  [ItemName.referenciaExterna]: {
    renderConfig: (props) => <ReferenciaExternaConfig {...props} />,
    renderFormulario: (props) => <ReferenciaExternaForm {...props} />,
    descripcion: 'Permite hacer referencia a documentos externos.',
    descripcionFormulario:
      'Ingresa la referencia de un documento externo, puedes hacer referencia a otros documentos externos que sean relevantes.',
  },
  [ItemName.flujoAprobacion]: {
    renderConfig: (props) => <FlujoAprobacionConfig {...props} />,
    renderFormulario: (props) => <FlujoAprobacionForm {...props} />,
    useComponent: useFlujoAprobacion,
    descripcion:
      'Define el proceso de aprobación del documento, el cual siempre se mostrará en el documento final.',
    descripcionFormulario:
      'Selecciona el flujo de aprobación del documento, este flujo se mostrará en el PDF del documento.',
  },
  [ItemName.flujoAprobacionInvisible]: {
    renderConfig: (props) => <FlujoAprobacionInvisibleConfig {...props} />,
    renderFormulario: (props) => <FlujoAprobacionInvisibleForm {...props} />,
    useComponent: useFlujoAprobacionInvisible,
    descripcion:
      'Define el proceso de aprobación del documento de forma invisible, sin que se muestre en el documento final.',
    descripcionFormulario:
      'Selecciona el flujo de aprobación invisible del documento, este flujo no se mostrará en el PDF del documento, recuerda que el flujo de aprobación se cumplirá de abajo hacia arriba.',
  },
  [ItemName.derivacionAutomatica]: {
    renderConfig: (props) => <DerivacionAutomaticaConfig {...props} />,
    renderFormulario: (props) => <DerivacionAutomaticaForm {...props} />,
    useComponent: useDerivacionAutomatica,
    descripcion:
      'Define el proceso de derivación automática del documento, el cual no se mostrará en el PDF del documento.',
    descripcionFormulario:
      'Selecciona el flujo de derivación automática del documento, este flujo no se mostrará en el PDF del documento, pero derivara automáticamente la hoja de ruta una vez concluya su flujo de aprobación.',
  },
  [ItemName.contenidoHTML]: {
    renderConfig: (props) => <ContenidoHTMLConfig {...props} />,
    renderFormulario: (props) => <ContenidoHTMLForm {...props} />,
    descripcion:
      'Permite agregar contenido al documento, incluyendo texto, tablas, imágenes y más.',
    descripcionFormulario:
      'Ingresa el contenido del documento, puedes agregar texto, tablas, imágenes y más.',
  },
  [ItemName.archivoAdjunto]: {
    renderConfig: (props) => <ArchivoAdjuntoConfig {...props} />,
    renderFormulario: (props) => <ArchivoAdjuntoForm {...props} />,
    descripcion: 'Permite adjuntar archivos adicionales al documento.',
    descripcionFormulario:
      'Adjunta archivos adicionales al documento, recuerda que estos documentos los tendrás que firmar una vez el documento principal concluya su flujo de aprobación.',
  },
  [ItemName.conCopiaArchivo]: {
    renderConfig: (props) => <ConCopiaArchivoConfig {...props} />,
    renderFormulario: (props) => <ConCopiaArchivoForm {...props} />,
    descripcion:
      'Genera la mosca del documento usando las iniciales de la persona que lo crea.',
  },
  [ItemName.saltoPagina]: {
    renderConfig: (props) => <SaltoPaginaConfig {...props} />,
    renderFormulario: (props) => <SaltoPaginaForm {...props} />,
    descripcion: 'Permite agregar un salto de página en el documento.',
    descripcionFormulario:
      'Se agrega un salto de página en el documento, este salto de página se mostrará en el PDF del documento.',
  },
  [ItemName.piePagina]: {
    renderConfig: (props) => <PiePaginaConfig {...props} />,
    renderFormulario: () => <></>,
    descripcion:
      'Es el pie de página del documento, el cual se mostrará en todas las páginas del mismo.',
  },
  [ItemName.listaContactos]: {
    renderConfig: (props) => <ListaContactosConfig {...props} />,
    renderFormulario: (props) => <ListaContactosForm {...props} />,
    descripcion:
      'Permite agregar una lista de contactos externos registrados en el módulo de "Destinatarios".',
    descripcionFormulario:
      'Selecciona los contactos externos que deseas agregar al documento, estos contactos se mostrarán en el PDF del documento.',
  },
  [ItemName.textoHTML]: {
    renderConfig: (props) => <TextoHTMLConfig {...props} />,
    renderFormulario: (props) => <TextoHTMLForm {...props} />,
    descripcion:
      'Permite agregar texto, tablas, imágenes y otros elementos que no podrán ser modificados por el usuario.',
  },
  [ItemName.anulacionDocumento]: {
    renderConfig: (props) => <AnulacionDocumentoConfig {...props} />,
    renderFormulario: (props) => <AnulacionDocumentoForm {...props} />,
    descripcion: 'Permite seleccionar y anular documentos específicos.',
    descripcionFormulario:
      'Selecciona los documentos que deseas anular, estos documentos se anularán una vez que tu documento concluya su flujo de aprobación.',
  },
  [ItemName.documentoMasivo]: {
    renderConfig: (props) => <DocumentoMasivoConfig {...props} />,
    renderFormulario: (props) => <DocumentoMasivoForm {...props} />,
    useComponent: useDocumentoMasivo,
    descripcion:
      'Permite seleccionar documentos para enviarlos de forma masiva, creando una hoja de ruta y un documento por cada usuario seleccionado.',
    descripcionFormulario:
      'Selecciona a las personas que deseas enviar el documento con el mismo contenido una vez que tu documento concluya su flujo de aprobación, recuerda que se creara un documento y hoja de ruta por cada usuario seleccionado.',
  },
  [ItemName.respuestaCiudadano]: {
    renderConfig: (props) => <RespuestaCiudadanoConfig {...props} />,
    renderFormulario: (props) => <RespuestaCiudadanoForm {...props} />,
    useComponent: useListaCiudadanos,
    descripcion:
      'Permite enviar una respuesta a un ciudadano. Este componente solo se puede usar en hojas de rutas iniciadas por ventanilla digital.',
    descripcionFormulario:
      'Selecciona el ciudadano al que deseas responder, este ciudadano recibirá una respuesta una vez que tu documento concluya su flujo de aprobación, el documento solo le aparecerá al ciudadano cuando el mismo se encuentre firmado por todos los participantes del flujo de aprobación.',
  },
  [ItemName.formInputTexto]: {
    renderConfig: (props) => <FormInputTextoConfig {...props} />,
    renderFormulario: (props) => <FormInputTextoForm {...props} />,
    descripcion:
      'Permite el ingreso de datos para un formulario mediante un campo de entrada de tipo texto.',
    descripcionFormulario:
      'Ingresa el texto que deseas que aparezca en el documento.',
  },
  [ItemName.formInputFecha]: {
    renderConfig: (props) => <FormInputFechaConfig {...props} />,
    renderFormulario: (props) => <FormInputFechaForm {...props} />,
    descripcion:
      'Permite el ingreso de datos para un formulario mediante un campo de entrada de tipo fecha.',
    descripcionFormulario:
      'Selecciona la fecha que deseas que aparezca en este bloque del documento.',
  },
  [ItemName.formInputOpciones]: {
    renderConfig: (props) => <FormInputOpcionesConfig {...props} />,
    renderFormulario: (props) => <FormInputOpcionesForm {...props} />,
    descripcion:
      'Permite el ingreso de datos para un formulario mediante un campo de entrada de tipo opciones',
    descripcionFormulario:
      'Selecciona la opción que deseas que aparezca marcada en el documento.',
  },
  [ItemName.formInputLista]: {
    renderConfig: (props) => <FormInputListaConfig {...props} />,
    renderFormulario: (props) => <FormInputListaForm {...props} />,
    descripcion:
      'Permite el ingreso de datos para un formulario mediante un campo de entrada de tipo lista desplegable',
    descripcionFormulario:
      'Elige una opción de la lista para que se incluya en el documento.',
  },
}
