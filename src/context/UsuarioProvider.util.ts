import dayjs from 'dayjs'
import { InfoUsuario } from '@/app/admin/(administracion)/usuarios/types/infoUsuarioTypes'
import { TableModel } from '@/app/admin/(administracion)/usuarios/[id]/componentes/TablaAsignacionCargos'
import { FormModel as FormModelContacto } from '@/app/admin/(administracion)/usuarios/[id]/componentes/FormDatosContacto'
import { TableModel as TableModelComision } from '@/app/admin/(administracion)/usuarios/[id]/componentes/TablaAsignacionComisiones'
import { TableModel as TableModelRol } from '@/app/admin/(administracion)/usuarios/[id]/componentes/TablaAsignacionRoles'
import { FormModel } from '@/app/admin/(administracion)/usuarios/[id]/componentes/FormDatosPersonales'

export const armarDatosUsuarioPorDefecto = () => {
  const userInfo: InfoUsuario = {
    id: '0',
    datosUsuario: {
      usuario: '',
      estado: 'NUEVO',
      estadoJustificacion: 'Nuevo usuario',
    },
    datosPersonales: {
      fechaNacimiento: '',
      genero: '',
      nroDocumento: '',
      tipoDocumento: '',
      nombres: '',
      primerApellido: '',
      segundoApellido: '',
    },
    datosContacto: {
      correoElectronico: '',
      telefono: '',
    },
    cargos: [],
    comisiones: [],
    roles: [],
  }
  return userInfo
}

export const armarCargos = (datos: InfoUsuario): TableModel[] => {
  return (datos.cargos || []).map((info) => ({
    ...info,
    fechaInicio: dayjs(info.fechaInicio, 'YYYY-MM-DD').toDate(),
    fechaFin: info.fechaFin
      ? dayjs(info.fechaFin, 'YYYY-MM-DD').toDate()
      : null,
    fechaFinIndefinido: !info.fechaFin,
    cargo: info.idCargo
      ? {
          key: info.idCargo,
          value: info.idCargo,
          label: info.cargo,
        }
      : null,
    documento: info.citeDocumento,
    citeDoc: info.citeDocumento?.cite,
    regional: info.idRegional
      ? {
          key: info.idRegional,
          label: info.regional,
          value: info.idRegional,
        }
      : null,
    _rowId: info.rowId,
    _modoEdicion: false,
  }))
}

export const armarComisiones = (datos: InfoUsuario): TableModelComision[] => {
  return (datos.comisiones || []).map((info) => ({
    ...info,
    fechaInicio: dayjs(info.fechaInicio, 'YYYY-MM-DD').toDate(),
    fechaFin: info.fechaFin
      ? dayjs(info.fechaFin, 'YYYY-MM-DD').toDate()
      : null,
    fechaFinIndefinido: !info.fechaFin,
    organismo: info.idOrganismo
      ? {
          key: info.idOrganismo,
          value: info.idOrganismo,
          label: info.organismo,
        }
      : null,
    regional: info.idRegional
      ? {
          key: info.idRegional,
          label: info.regional,
          value: info.idRegional,
        }
      : null,
    _rowId: info.rowId,
    _modoEdicion: false,
  }))
}

export const armarRoles = (datos: InfoUsuario): TableModelRol[] => {
  return (datos.roles || []).map((info) => ({
    ...info,
    regional: info.idRegional
      ? {
          key: info.idRegional,
          label: info.regional || '',
          value: info.idRegional,
        }
      : null,
    cargo: info.idCargo
      ? {
          key: info.idCargo,
          label: info.cargo || '',
          value: info.idCargo,
        }
      : null,
    gestor: info.idGestor
      ? {
          key: info.idGestor,
          label: info.gestor || '',
          value: info.idGestor,
        }
      : null,
    ventanilla: info.idVentanilla
      ? {
          key: info.idVentanilla,
          label: info.ventanilla || '',
          value: info.idVentanilla,
        }
      : null,
    rol: info.idRol
      ? {
          key: info.idRol,
          label: info.rol || '',
          value: info.idRol,
        }
      : null,
    _rowId: info.rowId,
    _modoEdicion: false,
  }))
}

export const armarDatosPersonales = (
  datos: InfoUsuario,
  idUsuario?: string
): FormModel => {
  return {
    ...datos.datosPersonales,
    idUsuario,
    _modoEdicion: !idUsuario,
  }
}

export const armarDatosContacto = (
  datos: InfoUsuario,
  idUsuario?: string
): FormModelContacto => {
  return {
    ...datos.datosContacto,
    idUsuario,
    _modoEdicion: !idUsuario,
  }
}

export const armarDatosCuenta = (datos: InfoUsuario, idUsuario?: string) => {
  return {
    ...datos.datosUsuario,
    idUsuario,
    _modoEdicion: !idUsuario,
  }
}
