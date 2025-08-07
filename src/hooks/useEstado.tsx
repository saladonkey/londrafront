import { useTheme } from '@mui/material'

type EstadoInfo = {
  estado: Estado
  label: string
  color: string
}

enum Estado {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',

  // DOCUMENTOS
  BORRADOR = 'BORRADOR',
  EN_REVISION = 'EN_REVISION',
  OBSERVADO = 'OBSERVADO',
  PENDIENTE_ASOCIACION = 'PENDIENTE_ASOCIACION',
  ASOCIACION_RECHAZADA = 'ASOCIACION_RECHAZADA',
  REVISADO = 'REVISADO',
  FIRMADO = 'FIRMADO',
  ANULADO = 'ANULADO',

  // HOJAS DE RUTA
  NUEVO = 'NUEVO',
  CREADO = 'CREADO',
  EN_PROCESO = 'EN_PROCESO',
  CERRADO = 'CERRADO',
  ARCHIVADO = 'ARCHIVADO',
  // ANULADO = 'ANULADO',

  // PLANTILLAS
  PUBLICADO = 'PUBLICADO',
  DESPUBLICADO = 'DESPUBLICADO',
  // BORRADOR = 'BORRADOR',

  // APROBACIONES
  APROBADO = 'APROBADO',
  RECHAZADO = 'RECHAZADO',
  SOLICITADO = 'SOLICITADO',

  // ASIGNACIONES
  PENDIENTE = 'PENDIENTE',
  AUSENTE = 'AUSENTE',

  // SOLICITUDES ENVIADAS EXTERNAMENTE
  ENVIADO = 'ENVIADO',
  ACEPTADO = 'ACEPTADO',
  RECHAZADO_NIDO = 'RECHAZADO_NIDO',
}

export const useEstado = () => {
  const theme = useTheme()

  const todosEstados: { [key: string]: EstadoInfo } = {
    [Estado.ACTIVO]: {
      estado: Estado.ACTIVO,
      label: 'Activo',
      color: theme.palette.success.main,
    },
    [Estado.INACTIVO]: {
      estado: Estado.INACTIVO,
      label: 'Inactivo',
      color: theme.palette.error.main,
    },
    [Estado.BORRADOR]: {
      estado: Estado.BORRADOR,
      label: 'Borrador',
      color: theme.palette.text.secondary,
    },
    [Estado.EN_REVISION]: {
      estado: Estado.EN_REVISION,
      label: 'En revisión',
      color: theme.palette.info.main,
    },
    [Estado.OBSERVADO]: {
      estado: Estado.OBSERVADO,
      label: 'Observado',
      color: theme.palette.error.main,
    },
    [Estado.PENDIENTE_ASOCIACION]: {
      estado: Estado.PENDIENTE_ASOCIACION,
      label: 'Pendiente de asociación',
      color: theme.palette.info.main,
    },
    [Estado.ASOCIACION_RECHAZADA]: {
      estado: Estado.ASOCIACION_RECHAZADA,
      label: 'Asociación rechazada',
      color: theme.palette.error.main,
    },
    [Estado.REVISADO]: {
      estado: Estado.REVISADO,
      label: 'Revisado',
      color: theme.palette.success.dark,
    },
    [Estado.FIRMADO]: {
      estado: Estado.FIRMADO,
      label: 'Firmado',
      color: theme.palette.success.light,
    },
    [Estado.ANULADO]: {
      estado: Estado.ANULADO,
      label: 'Anulado',
      color: theme.palette.error.main,
    },
    [Estado.NUEVO]: {
      estado: Estado.NUEVO,
      label: 'Nuevo',
      color: theme.palette.info.main,
    },
    [Estado.CREADO]: {
      estado: Estado.CREADO,
      label: 'Creado',
      color: theme.palette.grey[700],
    },
    [Estado.EN_PROCESO]: {
      estado: Estado.EN_PROCESO,
      label: 'En proceso',
      color: theme.palette.info.main,
    },
    [Estado.CERRADO]: {
      estado: Estado.CERRADO,
      label: 'Cerrado',
      color: theme.palette.success.main,
    },
    [Estado.ARCHIVADO]: {
      estado: Estado.ARCHIVADO,
      label: 'Archivado',
      color: theme.palette.success.main,
    },
    [Estado.PUBLICADO]: {
      estado: Estado.PUBLICADO,
      label: 'Publicado',
      color: theme.palette.success.main,
    },
    [Estado.DESPUBLICADO]: {
      estado: Estado.DESPUBLICADO,
      label: 'Despublicado',
      color: theme.palette.error.main,
    },
    [Estado.APROBADO]: {
      estado: Estado.APROBADO,
      label: 'Aprobado',
      color: theme.palette.success.main,
    },
    [Estado.RECHAZADO]: {
      estado: Estado.RECHAZADO,
      label: 'Rechazado',
      color: theme.palette.error.main,
    },
    [Estado.SOLICITADO]: {
      estado: Estado.SOLICITADO,
      label: 'Solicitado',
      color: theme.palette.info.main,
    },
    [Estado.PENDIENTE]: {
      estado: Estado.PENDIENTE,
      label: 'Pendiente',
      color: theme.palette.warning.main,
    },
    [Estado.AUSENTE]: {
      estado: Estado.AUSENTE,
      label: 'Ausente',
      color: theme.palette.warning.main,
    },
    [Estado.ENVIADO]: {
      estado: Estado.ENVIADO,
      label: 'Enviado sistema',
      color: theme.palette.info.main,
    },
    [Estado.ACEPTADO]: {
      estado: Estado.ACEPTADO,
      label: 'Aceptado sistema',
      color: theme.palette.success.main,
    },
    [Estado.RECHAZADO_NIDO]: {
      estado: Estado.RECHAZADO_NIDO,
      label: 'Rechazado sistema',
      color: theme.palette.error.main,
    },
  }

  const EstadoHojaRutaLabel: { [key: string]: EstadoInfo } = {
    [Estado.NUEVO]: todosEstados[Estado.NUEVO],
    [Estado.CREADO]: todosEstados[Estado.CREADO],
    [Estado.EN_PROCESO]: todosEstados[Estado.EN_PROCESO],
    [Estado.CERRADO]: todosEstados[Estado.CERRADO],
    [Estado.ARCHIVADO]: todosEstados[Estado.ARCHIVADO],
    [Estado.ANULADO]: todosEstados[Estado.ANULADO],
  }

  const EstadoDocumentoLabel: { [key: string]: EstadoInfo } = {
    [Estado.BORRADOR]: todosEstados[Estado.BORRADOR],
    [Estado.EN_REVISION]: todosEstados[Estado.EN_REVISION],
    [Estado.OBSERVADO]: todosEstados[Estado.OBSERVADO],
    [Estado.PENDIENTE_ASOCIACION]: todosEstados[Estado.PENDIENTE_ASOCIACION],
    [Estado.ASOCIACION_RECHAZADA]: todosEstados[Estado.ASOCIACION_RECHAZADA],
    [Estado.REVISADO]: todosEstados[Estado.REVISADO],
    [Estado.FIRMADO]: todosEstados[Estado.FIRMADO],
    [Estado.ANULADO]: todosEstados[Estado.ANULADO],
  }

  const EstadoHojaRutaCompartido: { [key: string]: EstadoInfo } = {
    [Estado.CREADO]: todosEstados[Estado.CREADO],
    [Estado.EN_PROCESO]: todosEstados[Estado.EN_PROCESO],
    [Estado.CERRADO]: todosEstados[Estado.CERRADO],
    [Estado.ARCHIVADO]: todosEstados[Estado.ARCHIVADO],
  }

  const EstadoDocumentoCompartido: { [key: string]: EstadoInfo } = {
    [Estado.REVISADO]: todosEstados[Estado.REVISADO],
    [Estado.FIRMADO]: todosEstados[Estado.FIRMADO],
    [Estado.ANULADO]: todosEstados[Estado.ANULADO],
  }

  const getEstadoInfo = (estado: string): EstadoInfo => {
    return (
      todosEstados[estado as Estado] || {
        estado,
        label: estado,
        color: theme.palette.background.default,
      }
    )
  }

  const getEstadoDocumento = (estado: string): EstadoInfo => {
    return (
      EstadoDocumentoLabel[estado] || {
        estado,
        label: estado,
        color: theme.palette.background.default,
      }
    )
  }

  const getEstadoHojaRuta = (estado: string): EstadoInfo => {
    return (
      EstadoHojaRutaLabel[estado] || {
        estado,
        label: estado,
        color: theme.palette.background.default,
      }
    )
  }

  return {
    getEstadoDocumento,
    getEstadoHojaRuta,
    EstadoHojaRutaLabel,
    EstadoDocumentoLabel,
    getEstadoInfo,
    EstadoHojaRutaCompartido,
    EstadoDocumentoCompartido,
  }
}
