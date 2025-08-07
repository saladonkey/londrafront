import { TipoIconoSvgType } from '@/components/icons/IconoSvg'
import { Constantes } from '@/config/Constantes'
import { nombreColorProps } from '@/themes/custom-colors'

export type PortalPrincipalType = {
  titulo: string
  descripcion: string
  labelBoton: string
  iconoBoton: string
  ruta: string
  imagenSrc?: string
  imagenSvc?: string
}

export type PortalCardsType = {
  titulo: string
  texto: string
  iconoSvg?: TipoIconoSvgType
  icono?: string
  labelBoton?: string
  color?: nombreColorProps
  accion?: string
}

export type PortalInformacionType = {
  titulo: string
  texto: string
  cards: PortalCardsType[]
}

export type PortalFlujoType = {
  encabezado: {
    titulo: string
    texto: string
    color: nombreColorProps | 'primary'
  }
  cuerpo: { tituloA: string; tituloB: string; texto: string }
  imagenSrc?: string
  iconoSvg?: TipoIconoSvgType
}

export type PortalPiePaginaType = {
  titulo: string
  ruta?: string
  imagenSrc: string
}

type RedesSocialesType = {
  iconoSvg?: TipoIconoSvgType
  icono?: string
  texto?: string
  ruta?: string
  ocultar?: boolean
}

export type PortalContactosType = {
  info: {
    iconoSvg: TipoIconoSvgType
    titulo: string
    gmail: string
    redesSociales: RedesSocialesType[]
  }
  detalle: {
    titulo: string
    item: RedesSocialesType[]
  }[]
}

export type PortalInicioType = {
  principal: PortalPrincipalType
  cards: PortalCardsType[]
  info: PortalInformacionType
  flujo: PortalFlujoType[]
  contacto: PortalContactosType
  piePagina: PortalPiePaginaType[]
}

export const datosContactos: PortalContactosType = {
  info: {
    titulo: 'Nuestras redes sociales',
    iconoSvg: 'logoLondraAgetic',
    gmail: '@agetic',
    redesSociales: [
      {
        iconoSvg: 'youtube',
        texto: 'YouTube',
        ruta: 'https://www.youtube.com/c/AgeticBolivia',
      },
      {
        iconoSvg: 'facebook',
        texto: 'Facebook',
        ruta: 'https://www.facebook.com/AgeticBoliviaOficial',
      },
      {
        iconoSvg: 'instagram',
        texto: 'Instagram',
        ruta: 'https://www.instagram.com/agetic_bolivia/',
      },
      {
        iconoSvg: 'twitter',
        texto: 'Twitter',
        ruta: 'https://www.x.com/AgeticBolivia',
      },
      {
        iconoSvg: 'correo',
        texto: ' Correo',
        ruta: 'mailto:comunicación@agetic.gob.bo',
      },
    ],
  },
  detalle: [
    {
      titulo: 'Dirección',
      item: [
        {
          icono: 'location_on_sharp',
          texto: `Sopocachi, C. Pedro Salazar 
                  N° 631, esq. Andrés Muñoz
                  Edificio FNDR`,
        },
      ],
    },
    {
      titulo: 'Contáctanos',
      item: [
        {
          iconoSvg: 'whatsapp',
          texto: '+591 63124081',
        },
        {
          icono: 'mail_outline_sharp',
          texto: 'soporte@agetic.gob.bo',
        },
        {
          icono: 'local_phone_sharp',
          texto: '2-2184016',
        },
      ],
    },
    {
      titulo: 'Nosotros',
      item: [
        {
          icono: 'rss_feed_sharp',
          texto: 'Página AGETIC',
          ruta: 'https://www.agetic.gob.bo/',
        },
        {
          icono: 'language_sharp',
          texto: 'Portal Ciudadanía Digital',
          ruta: 'https://ciudadania.demo.gtic.gob.bo/ciudadania',
        },
      ],
    },
  ],
}

export const obtenerDatosPaginaInicio = (): PortalInicioType => {
  const datos: PortalPrincipalType = {
    titulo: 'Ventanilla digital',
    descripcion: `¿Necesitas entregar un documento? Realiza todo el proceso desde esta página.
                  Sin esperas y completamente en línea. Además, puedes hacer seguimiento 
                  de tu solicitud en cualquier momento.`,
    labelBoton: 'Enviar solicitud',
    iconoBoton: 'send',
    imagenSvc: 'londraPrincipal',
    imagenSrc: `${Constantes.sitePath}/img/londra.png`,
    ruta: `${Constantes.baseUrl}/ciudadania-auth`,
  }

  const datosCards: PortalCardsType[] = [
    {
      titulo: 'Ciudadanía Digital',
      texto: 'Seguro y rápido',
      color: 'teal',
      iconoSvg: 'ciudadania',
    },
    {
      titulo: 'Interoperabilidad',
      texto: 'Plataforma de correspondencia',
      color: 'green',
      iconoSvg: 'londraEnCajon',
    },
    {
      titulo: 'Gestión de documentos',
      texto: 'Creación de plantillas',
      iconoSvg: 'documento',
      color: 'purple',
    },
    {
      titulo: 'Firma Digital',
      texto: 'Para todos los documentos',
      color: 'orange',
      iconoSvg: 'lapiz',
    },
  ]

  const datosInformacion: PortalInformacionType = {
    titulo: 'Gestión ágil y segura',
    texto: `Mediante la plataforma te permitimos gestionar tus solicitudes desde 
            cualquier punto del país y en cualquier día. Todas las solicitudes que 
            enviaste a nuestra institución y las respuestas a las mismas 
            estarán disponibles en tu bandeja personal.`,
    cards: [
      {
        titulo: 'Verifica tus documentos',
        texto: `Garantizamos la integridad, temporalidad y autenticidad de los documentos 
                emitidos por nuestro sistema.`,
        labelBoton: 'Verificar documentos',
        accion: '/verificar-documento',
        iconoSvg: 'verificar',
      },
      {
        titulo: 'Haz seguimiento a tu solicitud',
        texto: `Garantizamos la integridad, temporalidad y autenticidad de los documentos 
                emitidos por nuestro entidad.`,
        labelBoton: 'Realizar seguimiento',
        accion: '/seguimiento-hoja-ruta',
        iconoSvg: 'seguimiento',
      },
    ],
  }

  const datosFlujo: PortalFlujoType[] = [
    {
      encabezado: {
        titulo: 'Envía y recibe documentos',
        texto: 'rapidez y eficacia',
        color: 'primary',
      },
      cuerpo: {
        tituloA: 'Calidad',
        tituloB: 'en servicios',
        texto: `Reducimos tiempos de procesamiento eliminando documentos físicos 
                y simplificando trámites. Gestiona más solicitudes en menos tiempo.`,
      },
      iconoSvg: 'figuraCalidad',
    },
    {
      encabezado: {
        titulo: 'Adiós al papel y los largos viajes',
        texto: 'Envía documentos desde donde te encuentres',
        color: 'primary',
      },
      cuerpo: {
        tituloA: 'Reducción',
        tituloB: 'de costos',
        texto: `Reducimos costos operativos eliminando el uso de papel. 
                Simplificamos la gestión de información y evitamos visitas a 
                nuestras oficinas.`,
      },
      iconoSvg: 'figuraCosto',
    },
    {
      encabezado: {
        titulo: 'Cuidamos el medio ambiente',
        texto: 'Evitemos el uso innecesario de papel',
        color: 'primary',
      },
      cuerpo: {
        tituloA: 'Procesos',
        tituloB: 'sostenibles',
        texto: `Eliminamos el uso del papel para proteger el medio ambiente, 
                conservar los bosques y reducir la contaminación, promoviendo así la 
                sostenibilidad y eficiencia en el uso de recursos.`,
      },
      iconoSvg: 'figuraCuidado',
    },
  ]

  const datosPiePagina: PortalPiePaginaType[] = [
    {
      titulo: 'AGETIC',
      imagenSrc: `${Constantes.sitePath}/logos/logo-agetic.png`,
    },
    {
      titulo: 'Presidencia',
      imagenSrc: `${Constantes.sitePath}/logos/logo-min-presidencia.jpeg`,
    },
  ]

  return {
    principal: datos,
    cards: datosCards,
    info: datosInformacion,
    flujo: datosFlujo,
    contacto: datosContactos,
    piePagina: datosPiePagina,
  }
}
