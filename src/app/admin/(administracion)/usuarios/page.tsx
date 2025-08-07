'use client'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import {
  Constantes,
  IdRolEnum,
  LIMITE_POR_DEFECTO,
  PAGINA_POR_DEFECTO,
  TipoRolEnum,
} from '@/config/Constantes'
import React, { Fragment, ReactNode, useEffect, useRef, useState } from 'react'
import { siteName } from '@/utils'
import { UsuarioListaType } from './types/usuariosCRUDTypes'
import { usePermisos, useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import {
  Accordion,
  AccordionDetails,
  Grid,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ordenFiltrado } from '@/utils/orden'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { FiltroUsuarios, limpiarFiltroUsuarios } from './ui'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { Paginacion } from '@/components/datatable/Paginacion'
import {
  EstadoAsignacionCargoEnum,
  EstadoCargoEnum,
  EstadoOrganismoEnum,
  TipoAsignacionCargo,
} from './types/cargoType'
import { MainContainer } from '@/components/containers'
import { VistaHistoricoCargosUsuario } from '@/app/admin/(administracion)/unidades/ui/ModalHistorialCargos'
import { removeUnderscore } from '@/utils/utilidades'
import { Icono } from '@/components/Icono'
import { AccionItem } from '@/types/hojaRutaTypes'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import {
  ParamsConsultaType,
  QueryParamsType,
  useQueryParams,
} from '@/context/QueryParamsProvider'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { useEstado } from '@/hooks/useEstado'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { useUsuario } from '@/context/UsuarioProvider'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { Dot } from '@/components/dot/Dot'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'
import { FotoPerfilConPeticion } from '@/components/foto-perfil/FotoPerfilConPeticion'
import { CriterioOrdenType } from '@/types/ordenTypes'
import IconoRolSvg from '@/components/icons/IconoRolSvg'
import { obtenerFecha } from '@/utils/fechas'

export default function UsuariosPage() {
  const {
    inicializarQueryParams,
    obtenerOrden,
    limite,
    pagina,
    filtros,
    filtroVisible,
    switchFiltroVisible,
    loading,
    consultaTabla,
  } = useQueryParams()

  const pathname = usePathname()

  const { accionActivarUsuario, accionInactivarUsuario, accionDarBajaUsuario } =
    useUsuario()

  const confirmRef = useRef<ConfirmRef>(null)

  const { cambiarDeRuta } = useProgresoLinealPagina()

  /// Variable que contiene el estado del usuario que se está editando
  const [usuarioEdicion, setUsuarioEdicion] = useState<
    UsuarioListaType | undefined | null
  >()

  const [modalHistorialCargos, setModalHistorialCargos] =
    useState<boolean>(false)

  // Proveedor de la sesión
  const { sesionPeticionDatos } = useSession()
  const { regionalSeleccionada, entidad } = useAuth()

  // Permisos para acciones
  const { permisos } = usePermisos()

  const theme = useTheme()
  const { getEstadoInfo } = useEstado()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const [usuariosData, setUsuariosData] = useState<UsuarioListaType[]>([])
  const [criteriosOrden, setCriteriosOrden] = useState<CriterioOrdenType[]>([])
  const [total, setTotal] = useState(0)

  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    const paramsConsultaParcial = inicializarQueryParams(searchParams, router)

    setCriteriosOrden([
      {
        campo: 'nombres',
        nombre: 'Nombre completo',
        ordenar: true,
        orden: obtenerOrden(paramsConsultaParcial, 'nombres'),
      },
      {
        campo: 'rol',
        nombre: 'Roles',
        ordenar: true,
        orden: obtenerOrden(paramsConsultaParcial, 'rol'),
      },
      { campo: 'cargo', nombre: 'Cargo' },
      {
        campo: 'estado',
        nombre: 'Estado',
        ordenar: true,
        orden: obtenerOrden(paramsConsultaParcial, 'estado'),
      },
      { campo: 'acciones', nombre: 'Acciones', width: '160px' },
    ])

    consultaListarUsuarios(paramsConsultaParcial, {
      limite: String(LIMITE_POR_DEFECTO),
      pagina: String(PAGINA_POR_DEFECTO),
    })

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const consultaListarUsuarios = (
    paramsConsulta: Partial<ParamsConsultaType> = {},
    _valorInicial: QueryParamsType = {}
  ) => {
    const cleanParams = {
      ...paramsConsulta,
      filtros: limpiarFiltroUsuarios(paramsConsulta.filtros),
    }
    consultaTabla(cleanParams, _valorInicial, pathname, async (opt) => {
      const requestResult = await sesionPeticionDatos<{
        total: number
        filas: UsuarioListaType[]
      }>({
        url: `${Constantes.baseUrl}/admin/usuarios-internos`,
        params: {
          pagina: opt.pagina,
          limite: opt.limite,
          ...opt.filtros,
          orden: opt.orden,
          regional: opt.idRegional,
        },
      })
      if (requestResult.esCorrecto && requestResult.datos) {
        setUsuariosData(requestResult.datos.filas)
        setTotal(requestResult.datos.total)
      }
      return requestResult
    })
  }

  const abrirModalHistorialCargos = (usuario: UsuarioListaType) => {
    setUsuarioEdicion(usuario)
    setModalHistorialCargos(true)
  }

  const cerrarModalHistorialCargo = () => {
    setModalHistorialCargos(false)
    setUsuarioEdicion(null)
  }

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    if (permisos.read) {
      acciones.push({
        tipoAccion: 'tooltip',
        name: 'filtrar',
        icono: 'search',
        label: 'Filtrar',
        onClick: switchFiltroVisible,
        disabled: loading,
      })
    }

    if (xs && permisos.read) {
      acciones.push({
        tipoAccion: 'ordenacion',
        name: 'ordenar',
        icono: 'sort',
        label: 'Ordenar',
        itemsOrdenacion: criteriosOrden,
        onSelectItemOrdenacion: (nuevoOrdenCriterios) => {
          setCriteriosOrden(nuevoOrdenCriterios)
          consultaListarUsuarios({
            orden: ordenFiltrado(nuevoOrdenCriterios).join(','),
          })
        },
        disabled: loading,
      })
    }

    if (permisos.read) {
      acciones.push({
        tipoAccion: 'tooltip',
        name: 'actualizar',
        icono: 'refresh',
        label: 'Actualizar',
        onClick: () => {
          consultaListarUsuarios()
        },
        disabled: loading,
      })
    }

    if (permisos.create) {
      acciones.push({
        tipoAccion: 'boton',
        name: 'agregar',
        icono: 'add',
        label: 'Agregar',
        onClick: () => {
          cambiarDeRuta(`/admin/usuarios/0`)
        },
        disabled: loading,
      })
    }

    return acciones
  }

  const renderTabBandeja = () => {
    return (
      <TituloTabla
        tituloPrincipal={'Usuarios'}
        tituloSecundario={
          regionalSeleccionada ? (
            <Dot
              label={regionalSeleccionada.label}
              variant="regional"
              color={regionalSeleccionada.metadata.color}
            />
          ) : (
            'Gestor de Usuarios'
          )
        }
        loading={loading}
        acciones={armarAccionesTabla()}
        cantidadAccionesVisible={9}
        flexWrap={true}
      />
    )
  }

  const renderFiltros = () => {
    return (
      <Box>
        <FiltroUsuarios
          filtros={filtros}
          mostrarFiltro={filtroVisible}
          cargando={loading}
          onChange={(nuevoFiltro, sonIguales) => {
            if (sonIguales(nuevoFiltro, filtros)) return
            consultaListarUsuarios({
              pagina: 1,
              filtros: nuevoFiltro,
            })
          }}
        />
      </Box>
    )
  }

  const renderPaginacion = () => {
    if (!pagina || !limite) return <></>
    return (
      <Box>
        <Paginacion
          pagina={pagina}
          limite={limite}
          total={total}
          cambioPagina={(nuevaPagina) => {
            consultaListarUsuarios({
              pagina: nuevaPagina,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            consultaListarUsuarios({
              pagina: 1,
              limite: nuevoLimite,
            })
          }}
        />
      </Box>
    )
  }

  const armarAccionesUsuario = (usuarioData: UsuarioListaType) => {
    const acciones: AccionItem[] = []

    if (permisos.update && usuarioData.estado == 'ACTIVO') {
      acciones.push({
        name: `editarEstadoUsuario-${usuarioData.id}`,
        label: 'Inactivar usuario',
        icono: 'toggle_off',
        onClick: () => {
          const idUsuario = usuarioData.id
          if (!idUsuario) return
          confirmRef.current?.open({
            title: 'Inactivar usuario',
            formEnabled: true,
            message: (
              <Typography>
                Al inactivar al usuario <strong>{usuarioData.nombre}</strong>,
                este ya no podrá ingresar al sistema. ¿Desea continuar?
              </Typography>
            ),
            onAccept: async ({ mensaje }) => {
              if (!mensaje) return
              const { success } = await accionInactivarUsuario(
                idUsuario,
                mensaje
              )
              if (success) {
                consultaListarUsuarios()
              }
            },
          })
        },
      })
    }

    if (permisos.update && usuarioData.estado == 'INACTIVO') {
      acciones.push({
        name: `editarEstadoUsuario-${usuarioData.id}`,
        label: 'Activar usuario',
        icono: 'toggle_on',
        onClick: () => {
          const idUsuario = usuarioData.id
          if (!idUsuario) return
          confirmRef.current?.open({
            title: 'Activar usuario',
            formEnabled: true,
            message: (
              <Typography>
                Al activar al usuario <strong>{usuarioData.nombre}</strong>,
                este podrá ingresar al sistema y operar el sistema con
                normalidad. ¿Desea continuar?
              </Typography>
            ),
            onAccept: async ({ mensaje }) => {
              if (!mensaje) return
              const { success } = await accionActivarUsuario(idUsuario, mensaje)
              if (success) {
                consultaListarUsuarios()
              }
            },
          })
        },
      })
    }

    if (permisos.update) {
      acciones.push({
        name: `editarUsusario-${usuarioData.id}`,
        label: 'Editar usuario',
        icono: 'edit',
        onClick: () => {
          cambiarDeRuta(`/admin/usuarios/${usuarioData.id}`)
        },
      })
    }

    if (permisos.create) {
      acciones.push({
        name: `transferir-${usuarioData.id}`,
        label: 'Transferir Hojas de ruta',
        icono: 'move_up',
        onClick: () => {
          cambiarDeRuta(`/admin/usuarios/transferir/${usuarioData.id}`)
        },
      })
    }

    if (permisos.create) {
      acciones.push({
        name: `bajaUsuario-${usuarioData.id}`,
        label: 'Dar de baja a usuario',
        icono: 'person_off',
        onClick: () => {
          const idUsuario = usuarioData.id
          if (!idUsuario) return
          confirmRef.current?.open({
            title: 'Dar de baja a usuario',
            formEnabled: true,
            message: (
              <Typography>
                Se dará de baja al usuario <strong>{usuarioData.nombre}</strong>
                , quitándole todos los accesos y configuración del sistema.
                ¿Desea continuar?
              </Typography>
            ),
            onAccept: async ({ mensaje }) => {
              if (!mensaje) return
              const { success } = await accionDarBajaUsuario(idUsuario, mensaje)
              if (success) {
                consultaListarUsuarios({
                  pagina: 1,
                })
              }
            },
          })
        },
      })
    }

    if (permisos.create) {
      acciones.push({
        name: `historialCargos-${usuarioData.id}`,
        label: 'Historial de cargos',
        icono: 'receipt_long',
        onClick: () => {
          abrirModalHistorialCargos(usuarioData)
        },
      })
    }

    return acciones
  }

  const renderColumnaNombre = (usuarioData: UsuarioListaType) => {
    const desactivado = usuarioData.estado === 'INACTIVO'
    return (
      <Box display={'flex'} alignItems={'center'}>
        <Box mx={2}>
          {!usuarioData.genero ? (
            <Box
              position={'relative'}
              borderRadius={'50%'}
              border={`solid ${theme.palette.divider} 1px`}
              width={'48px'}
              height={'48px'}
              sx={{
                backgroundColor:
                  theme.palette.mode === 'dark'
                    ? theme.palette.grey[800]
                    : theme.palette.grey[200],
              }}
              display={'flex'}
              justifyContent={'center'}
              alignItems={'center'}
            >
              <Icono fontSize="large">person</Icono>
            </Box>
          ) : (
            <FotoPerfilConPeticion
              id={usuarioData.id}
              imagenUrl={usuarioData.urlFotoPerfil}
              genero={usuarioData.genero}
            />
          )}
        </Box>
        <TooltipCustom
          mostrarTooltip={desactivado}
          title={desactivado ? 'Este usuario ha sido inactivado' : undefined}
        >
          <Box>
            <Typography
              color={desactivado ? 'text.disabled' : 'primary'}
            >{`${usuarioData.nombre}`}</Typography>
            <Typography color={desactivado ? 'text.disabled' : 'inherit'}>
              {usuarioData.tipoDocumento} {usuarioData.nroDocumento}
            </Typography>
          </Box>
        </TooltipCustom>
      </Box>
    )
  }
  const rolUsuario = (idRol: string) => {
    switch (idRol) {
      case '1':
        return TipoRolEnum.ADMINISTRADOR_ENTIDAD
      case '3':
        return TipoRolEnum.ENTIDAD_PUBLICA
      case '4':
        return TipoRolEnum.VENTANILLA
      case '5':
        return TipoRolEnum.GESTOR_CORRESPONDENCIA
      case '6':
        return TipoRolEnum.FUNCIONARIO
      case '7':
        return TipoRolEnum.SECRETARIO
      case '8':
        return TipoRolEnum.ADMINISTRADOR_CONTACTOS
      default:
        return TipoRolEnum.CIUDADANO
    }
  }

  const renderColumnaRoles = (usuarioData: UsuarioListaType) => {
    return (
      <Grid>
        {usuarioData.roles.map((itemUsuarioRol, indexUsuarioRol) => (
          <Box
            key={`${usuarioData.id}-${indexUsuarioRol}-rol`}
            display={'flex'}
          >
            <Box sx={{ mr: 1, pt: '0.3rem' }}>
              <IconoRolSvg
                size={'20px'}
                rol={rolUsuario(itemUsuarioRol.idRol)}
                color={theme.palette.primary.main}
                bgColor={theme.palette.background.paper}
              />
            </Box>
            <Box pt={0.4} mb={1} ml={0.2}>
              <Typography noWrap>
                {removeUnderscore(itemUsuarioRol.nombre)}
              </Typography>
              {itemUsuarioRol.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD && (
                <Typography color={'textSecondary'}>{entidad.sigla}</Typography>
              )}
              {itemUsuarioRol.idRol === IdRolEnum.ADMINISTRADOR_CONTACTOS && (
                <Typography color={'textSecondary'}>{entidad.sigla}</Typography>
              )}
              {itemUsuarioRol.idRol === IdRolEnum.CIUDADANO && (
                <Typography color={'textSecondary'}>
                  {usuarioData.nroDocumento}
                </Typography>
              )}
              {itemUsuarioRol.idRol === IdRolEnum.FUNCIONARIO && (
                <Typography color={'textSecondary'}>
                  {
                    usuarioData.cargos.find(
                      (cargo) =>
                        cargo.tipoAsignacion === TipoAsignacionCargo.TITULAR
                    )?.nombre
                  }
                </Typography>
              )}
              {itemUsuarioRol.asignaciones.map(
                (itemUsuarioRolAsignacion, indexUsuarioRolAsignacion) => (
                  <Typography
                    color={'textSecondary'}
                    key={indexUsuarioRolAsignacion}
                  >
                    {`${itemUsuarioRolAsignacion.nombre}`}
                  </Typography>
                )
              )}
            </Box>
          </Box>
        ))}
      </Grid>
    )
  }

  const renderColumnaCargo = (usuarioData: UsuarioListaType) => {
    return (
      <Grid>
        {usuarioData.cargos.map((itemUsuarioCargo, indexUsuarioCargo) => {
          const cargoActivo =
            itemUsuarioCargo.estadoCargo === EstadoCargoEnum.ACTIVO
          const usuarioCargoActivo =
            itemUsuarioCargo.estado === EstadoAsignacionCargoEnum.ACTIVO
          const organismoActivo =
            itemUsuarioCargo.organismo.estado === EstadoOrganismoEnum.ACTIVO
          return (
            <Box key={`${usuarioData.id}-${indexUsuarioCargo}-cargo`} mb={2}>
              <Box display={'flex'}>
                <Box
                  mr={1}
                  sx={{
                    color: theme.palette.primary.main,
                  }}
                >
                  <TooltipCustom
                    title={
                      !cargoActivo
                        ? 'Este cargo ha sido inactivado'
                        : `Cargo ${itemUsuarioCargo.tipoAsignacion} vigente desde el ${obtenerFecha(itemUsuarioCargo.fechaInicio, 'DD/MM/YYYY')}${itemUsuarioCargo.fechaFin ? ` hasta el ${obtenerFecha(itemUsuarioCargo.fechaFin, 'DD/MM/YYYY')}` : ''}`
                    }
                    placement="top"
                    enterDelay={0}
                    closeDelayDispositivoTactil={3000}
                  >
                    <Typography
                      color={
                        usuarioCargoActivo && cargoActivo
                          ? 'inherit'
                          : 'text.disabled'
                      }
                    >
                      {itemUsuarioCargo.nombre}
                    </Typography>
                  </TooltipCustom>
                </Box>
                {itemUsuarioCargo?.tipoAsignacion ===
                  TipoAsignacionCargo.INTERINO && (
                  <Box
                    width={'30px'}
                    sx={{
                      cursor: 'pointer',
                    }}
                  >
                    <TooltipCustom
                      title={itemUsuarioCargo?.tipoAsignacion}
                      placement="top"
                      enterDelay={0}
                      closeDelayDispositivoTactil={3000}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: usuarioCargoActivo
                            ? theme.palette.primary.main
                            : theme.palette.text.disabled,
                          textAlign: 'center',
                          borderRadius: 2,
                          pr: 1,
                          pl: 1,
                          width: 'auto',
                          height: '20px',
                        }}
                      >
                        <Box
                          component={'span'}
                          sx={{
                            margin: 0,
                            color: theme.palette.getContrastText(
                              theme.palette.primary.main
                            ),
                            overflow: 'hidden',
                            fontWeight: '600',
                            fontSize: 12,
                            opacity: 1,
                            letterSpacing: 0,
                          }}
                        >
                          AI
                        </Box>
                      </Box>
                    </TooltipCustom>
                  </Box>
                )}
                {!usuarioCargoActivo && (
                  <Box ml={1}>
                    <TooltipCustom
                      title={`Esta asignación NO se encuentra ACTIVA`}
                      placement="top"
                      enterDelay={0}
                      closeDelayDispositivoTactil={3000}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: theme.palette.text.disabled,
                          textAlign: 'center',
                          borderRadius: 2,
                          pr: 1,
                          pl: 1,
                          width: 'auto',
                          height: '20px',
                        }}
                      >
                        <Box
                          component={'span'}
                          sx={{
                            margin: 0,
                            color: theme.palette.getContrastText(
                              theme.palette.text.disabled
                            ),
                            overflow: 'hidden',
                            fontWeight: '600',
                            fontSize: 12,
                            opacity: 1,
                            letterSpacing: 0,
                          }}
                        >
                          {getEstadoInfo(itemUsuarioCargo.estado).label}
                        </Box>
                      </Box>
                    </TooltipCustom>
                  </Box>
                )}
              </Box>
              <Box display={'flex'}>
                <TooltipCustom
                  title={`Este organismo ha sido inactivado`}
                  mostrarTooltip={!organismoActivo}
                  placement="top"
                  enterDelay={0}
                  closeDelayDispositivoTactil={3000}
                >
                  <Box>
                    <Typography
                      color={organismoActivo ? 'inherit' : 'text.disabled'}
                    >
                      {itemUsuarioCargo.organismo.nombre}
                    </Typography>
                  </Box>
                </TooltipCustom>
              </Box>
            </Box>
          )
        })}
        {usuarioData.comisiones.map(
          (itemUsuarioComision, indexUsuarioComision) => (
            <Box
              key={`${usuarioData.id}-${indexUsuarioComision}-comision`}
              mb={2}
            >
              <Box display={'flex'}>
                <Box mr={1}>
                  <Typography color={'inherit'}>Comisión</Typography>
                </Box>
              </Box>
              <Box>
                <Typography color={'text.secondary'}>
                  {`${itemUsuarioComision.organismo}`}
                </Typography>
              </Box>
            </Box>
          )
        )}
      </Grid>
    )
  }

  const renderColumnaEstado = (usuarioData: UsuarioListaType) => {
    return (
      <SelectorEstados
        estadoActual={usuarioData.estado}
        mensajeTooltip={usuarioData.estadoJustificacion}
      />
    )
  }

  const renderColumnaAcciones = (usuarioData: UsuarioListaType) => {
    const acciones = armarAccionesUsuario(usuarioData)
    return (
      <GrupoAcciones
        name={usuarioData.id}
        acciones={acciones}
        loading={loading}
      />
    )
  }

  const renderModoTabla = () => {
    /// Contenido del data table
    const contenidoTabla: Array<Array<ReactNode>> = usuariosData.map(
      (usuarioData) => [
        renderColumnaNombre(usuarioData),
        renderColumnaRoles(usuarioData),
        renderColumnaCargo(usuarioData),
        renderColumnaEstado(usuarioData),
        renderColumnaAcciones(usuarioData),
      ]
    )

    return (
      <CustomDataTable
        titulo={'Usuarios'}
        descripcion="Gestor de usuarios"
        flexWrap={true}
        cargando={loading}
        columnas={criteriosOrden}
        cambioOrdenCriterios={(nuevoOrdenCriterios) => {
          setCriteriosOrden(nuevoOrdenCriterios)
          consultaListarUsuarios({
            pagina: 1,
            orden: ordenFiltrado(nuevoOrdenCriterios).join(','),
          })
        }}
        contenidoTabla={contenidoTabla}
        paginacion={renderPaginacion()}
        ocultarBarraTitulo
      />
    )
  }

  return (
    <MainContainer>
      <title>{`Usuarios - ${siteName()}`}</title>

      <ConfirmDialog ref={confirmRef} />

      <CustomDialog
        title={`Trayectoria de usuario`}
        isOpen={modalHistorialCargos}
        disableBackdropClick
        disableEscapeKeyDown
        maxWidth="lg"
        handleClose={cerrarModalHistorialCargo}
      >
        <VistaHistoricoCargosUsuario
          usuarioID={usuarioEdicion?.id}
          accionCancelar={cerrarModalHistorialCargo}
        />
      </CustomDialog>

      <Accordion expanded={filtroVisible}>
        <Box display={'flex'} alignItems={'center'} width={'100%'}>
          <Box width={'100%'}>{renderTabBandeja()}</Box>
        </Box>
        <AccordionDetails
          sx={{
            border: `solid ${theme.palette.divider} 1px`,
            backgroundColor: theme.palette.background.default,
          }}
        >
          {renderFiltros()}
        </AccordionDetails>
      </Accordion>

      {renderModoTabla()}

      {!loading && usuariosData.length === 0 && !filtroVisible && (
        <RecursoNoDisponible
          mensaje={`No tiene usuarios registrados`}
          rutaImagen="/img/intercambio.png"
        />
      )}

      {!loading && usuariosData.length === 0 && filtroVisible && (
        <RecursoNoDisponible
          mensaje="No se encontraron usuarios"
          rutaImagen="/img/londra-error.png"
        />
      )}
    </MainContainer>
  )
}
