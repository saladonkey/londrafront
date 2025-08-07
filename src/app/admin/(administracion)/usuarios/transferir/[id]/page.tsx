'use client'
import { MainContainer } from '@/components/containers'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { armarNombreCompleto, siteName } from '@/utils'
import {
  Accordion,
  AccordionDetails,
  Badge,
  Box,
  Chip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation'
import React, { ReactNode, useEffect, useState } from 'react'
import {
  Constantes,
  IdRolEnum,
  LIMITE_POR_DEFECTO,
  PAGINA_POR_DEFECTO,
} from '@/config/Constantes'
import { Paginacion } from '@/components/datatable/Paginacion'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { VistaModalTransferencia } from './ui/ModalTransferencia'
import { AccionItem, HojaRutaCRUDType } from '@/types/hojaRutaTypes'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { RecursoNoDisponible } from '@/components/mensajes/RecursoNoDisponible'
import { ordenFiltrado } from '@/utils/orden'
import { FiltroSolicitudes } from '@/app/admin/(correspondencia)/(compartidos)'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { AsuntoCustom } from '@/components/etiquetaContenido/AsuntoCustom'
import { UsuarioCustom } from '@/components/etiquetaContenido/UsuarioCustom'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { Icono } from '@/components/Icono'
import { EtiquetaCustom } from '@/components/etiquetaContenido/etiquetaCustom'
import { useUsuario } from '@/context/UsuarioProvider'
import { TipoAsignacionCargo } from '../../types/cargoType'
import { useSession } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'
import {
  ParamsConsultaType,
  QueryParamsType,
  useQueryParams,
} from '@/context/QueryParamsProvider'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { FiltroBandeja } from '../../../../(correspondencia)/(compartidos)/filtro-solicitudes/FiltroSolicitudes'
import { obtenerFecha } from '@/utils/fechas'

const Transferir = () => {
  const {
    limite,
    pagina,
    filtros,
    filtroVisible,
    switchFiltroVisible,
    obtenerOrden,
    consultaTabla,
    loading,
    inicializarQueryParams,
  } = useQueryParams<HojaRutaCRUDType>()

  const pathname = usePathname()
  const params = useParams()
  const idUsuario = String(params.id)
  const { consultaDatosUsuario, infoUsuario } = useUsuario()

  const { rolUsuario } = useAuth()
  const { sesionPeticionDatos } = useSession()
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  //modal
  const [modalTransferencia, setModalTransferencia] = useState<boolean>(false)

  const [seleccionados, setSeleccionados] = useState<Array<HojaRutaCRUDType>>(
    []
  )

  const [hojasRuta, setHojasRuta] = useState<HojaRutaCRUDType[]>([])
  const [criteriosOrden, setCriteriosOrden] = useState<CriterioOrdenType[]>([])
  const [total, setTotal] = useState(0)

  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    const accesoPermitido = Boolean(
      rolUsuario && rolUsuario.idRol === IdRolEnum.ADMINISTRADOR_ENTIDAD
    )
    if (!accesoPermitido) return

    const paramsConsultaParcial = inicializarQueryParams(searchParams, router)

    setCriteriosOrden([
      {
        campo: 'cite',
        nombre: 'Hoja de ruta',
        ordenar: true,
        orden: obtenerOrden(paramsConsultaParcial, 'cite'),
      },
      {
        campo: 'enviadoPor',
        nombre: 'Derivado por',
      },
    ])

    consultaListarHojasRuta(
      { ...paramsConsultaParcial, idUsuario },
      {
        limite: String(LIMITE_POR_DEFECTO),
        pagina: String(PAGINA_POR_DEFECTO),
      }
    )

    consultaDatosUsuario({ idUsuario })

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolUsuario])

  const consultaListarHojasRuta = (
    paramsConsulta: Partial<ParamsConsultaType> = {},
    _valorInicial: QueryParamsType = {}
  ) => {
    consultaTabla(paramsConsulta, _valorInicial, pathname, async (opt) => {
      const requestResult = await sesionPeticionDatos<{
        total: number
        filas: HojaRutaCRUDType[]
      }>({
        url: `${Constantes.baseUrl}/admin/transferencias/${opt.idUsuario}`,
        params: {
          pagina: opt.pagina,
          limite: opt.limite,
          ...opt.filtros,
          orden: opt.orden,
        },
      })
      if (requestResult.esCorrecto && requestResult.datos) {
        setHojasRuta(requestResult.datos.filas)
        setTotal(requestResult.datos.total)
      }
      return requestResult
    })
  }

  const cerrarModal = () => {
    setModalTransferencia(false)
  }

  const armarAccionesTabla = () => {
    const acciones: AccionItem[] = []

    const modoSeleccion = seleccionados.length > 0

    acciones.push({
      name: 'seleccionados',
      icono: '',
      label: modoSeleccion
        ? seleccionados.length === 1
          ? xs || sm
            ? '1 item'
            : '1 item seleccionado'
          : xs || sm
            ? `${seleccionados.length}+`
            : `${seleccionados.length} items seleccionados`
        : '',
      tipoAccion: 'texto',
    })

    acciones.push({
      name: 'buscar',
      icono: 'search',
      label: 'Buscar',
      disabled: loading,
      onClick: switchFiltroVisible,
    })

    if (!modoSeleccion) {
      acciones.push({
        name: 'actualizar',
        icono: 'refresh',
        label: 'Actualizar',
        disabled: loading,
        onClick: () => {
          consultaListarHojasRuta()
        },
      })
    }

    if (modoSeleccion && seleccionados.length > 0) {
      acciones.push({
        name: 'transferir',
        icono: 'send',
        label: 'Transferir',
        tipoAccion: 'boton',
        disabled: loading,
        onClick: () => {
          setModalTransferencia(true)
        },
      })
    }

    return acciones
  }

  const renderTabBandeja = () => {
    return (
      <TituloTabla
        tituloPrincipal="Hojas de ruta"
        tituloSecundario="Gestor de transferencias"
        loading={loading}
        acciones={armarAccionesTabla()}
        cantidadAccionesVisible={9}
        mostrarVolverAtras
      />
    )
  }

  const renderFiltros = () => {
    return (
      <FiltroSolicitudes
        filtros={filtros}
        mostrarFiltro={filtroVisible}
        mostrarFiltroEstado={false}
        cargando={loading}
        tabBandeja={0}
        onChange={(nuevoFiltro, sonIguales) => {
          const filtroModificado = !sonIguales(
            nuevoFiltro,
            filtros,
            FiltroBandeja.TRANSFERENCIA_HOJA_RUTA
          )
          if (!filtroModificado) return
          consultaListarHojasRuta({
            pagina: 1,
            filtros: nuevoFiltro,
          })
        }}
      />
    )
  }

  const renderColumnaCite = (hojaRuta: HojaRutaCRUDType) => {
    return (
      <>
        <Box display={'flex'} flexDirection={'row'}>
          <CiteCustom
            maxWidth={'280px'}
            tipo={'hojaRuta'}
            cite={hojaRuta.cite}
            citePadre={hojaRuta.citeHojaRutaPadre}
            tieneBorde={true}
            tipoCopia={'chip'}
          />

          {hojaRuta.mensajeTareasPendientes && (
            <Box
              ml={'15px'}
              sx={{ display: 'flex', alignItems: 'center', pr: '4px' }}
              maxWidth={'20px'}
            >
              <TooltipCustom
                title={hojaRuta.mensajeTareasPendientes}
                closeDelayDispositivoTactil={3000}
              >
                <Badge badgeContent={hojaRuta.tareasPendientes} color="primary">
                  <Icono fontSize={'medium'} color={'inherit'}>
                    notifications_active
                  </Icono>
                </Badge>
              </TooltipCustom>
            </Box>
          )}
        </Box>
        <AsuntoCustom contenido={hojaRuta.asunto} maxWidth="100%" />

        {hojaRuta.estado === 'CERRADO' && hojaRuta.cerradoPor && (
          <>
            <Box display={'flex'} mt={1}>
              <TooltipCustom
                title={
                  <>
                    <Box sx={{ maxWidth: '200px' }}>
                      <Typography variant="body2">
                        {hojaRuta.cerradoPor.motivoCierre}
                      </Typography>
                      <Typography variant="body2" color="primary">
                        Cerrado por:
                      </Typography>
                      <UsuarioCustom
                        persona={hojaRuta.cerradoPor.nombrePersona}
                        participante={hojaRuta.cerradoPor.nombreParticipante}
                        variantParticipante="body1"
                      />
                      <Typography variant="body2" color="primary">
                        Fecha:
                      </Typography>
                      <Typography variant="body2">
                        {obtenerFecha(hojaRuta.cerradoPor.fecha, 'DD/MM/YYYY')}
                      </Typography>
                    </Box>
                  </>
                }
              >
                <Chip
                  variant="filled"
                  label="Cerrado"
                  color="primary"
                  size="small"
                />
              </TooltipCustom>
            </Box>
          </>
        )}
        {hojaRuta.estado === 'EN_PROCESO' && hojaRuta.reabiertoPor && (
          <>
            <Box display={'flex'} mt={1}>
              <TooltipCustom
                title={
                  <>
                    <Box sx={{ maxWidth: '200px' }}>
                      <Typography variant="body2">
                        {hojaRuta.reabiertoPor.motivoReapertura}
                      </Typography>
                      <Typography variant="body2" color="primary">
                        Reabierto por:
                      </Typography>
                      <UsuarioCustom
                        persona={hojaRuta.reabiertoPor.nombrePersona}
                        participante={hojaRuta.reabiertoPor.nombreParticipante}
                        variantParticipante="body1"
                      />
                      <Typography variant="body2" color="primary">
                        Fecha:
                      </Typography>
                      <Typography variant="body2">
                        {hojaRuta.reabiertoPor.fecha}
                      </Typography>
                    </Box>
                  </>
                }
              >
                <Chip
                  variant="filled"
                  label="Reabierto"
                  color="primary"
                  size="small"
                />
              </TooltipCustom>
            </Box>
          </>
        )}
      </>
    )
  }

  const renderColumnaDerivadoPor = (hojaRuta: HojaRutaCRUDType) => {
    return (
      <>
        {hojaRuta.valorDerivadoPor ? (
          <UsuarioCustom
            persona={hojaRuta.valorDerivadoPor.nombrePersona}
            participante={hojaRuta.valorDerivadoPor.nombreParticipante}
            proveido={hojaRuta.valorDerivadoPor.proveido}
            fecha={hojaRuta.valorDerivadoPor.fechaDerivacion}
          />
        ) : (
          <>
            {hojaRuta.mensajeDerivadoPor && (
              <EtiquetaCustom
                iconoContenido={'info'}
                contenido={hojaRuta.mensajeDerivadoPor}
                maxWidth={'350px'}
              />
            )}
          </>
        )}
      </>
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
            consultaListarHojasRuta({
              pagina: nuevaPagina,
            })
          }}
          cambioLimite={(nuevoLimite) => {
            consultaListarHojasRuta({
              limite: nuevoLimite,
              pagina: 1,
            })
          }}
        />
      </Box>
    )
  }

  const renderModoTabla = () => {
    const contenidoTabla: Array<Array<ReactNode>> = hojasRuta.map(
      (hojaRuta) => {
        return [renderColumnaCite(hojaRuta), renderColumnaDerivadoPor(hojaRuta)]
      }
    )

    return (
      <>
        <CustomDataTable
          titulo={'Hojas de ruta'}
          ocultarBarraTitulo
          descripcion={'Gestor de Hojas de ruta'}
          ocultarMensajeSinRegistro
          cargando={loading}
          seleccionable
          seleccionados={(indices: number[]) => {
            const nuevaSeleccion: HojaRutaCRUDType[] = []
            for (const indice of indices) {
              nuevaSeleccion.push(hojasRuta[indice])
            }
            setSeleccionados(nuevaSeleccion)
          }}
          columnas={criteriosOrden}
          contenidoTabla={contenidoTabla}
          paginacion={renderPaginacion()}
          cambioOrdenCriterios={(nuevoOrdenCriterios) => {
            setCriteriosOrden(nuevoOrdenCriterios)
            consultaListarHojasRuta({
              orden: ordenFiltrado(nuevoOrdenCriterios).join(','),
            })
          }}
        />
      </>
    )
  }

  return (
    <>
      <title>{`Documentos - ${siteName()}`}</title>

      <MainContainer>
        <Box pb={2}>
          <Typography sx={{ mb: 1 }}>
            Transferir Hojas de Ruta pendientes de:
          </Typography>
          <Typography color={'primary'}>
            {infoUsuario?.datosPersonales
              ? armarNombreCompleto(infoUsuario?.datosPersonales)
              : ''}
          </Typography>
          <Typography>
            {
              infoUsuario?.cargos.find(
                (cargo) =>
                  cargo.paramTipoAsignacion === TipoAsignacionCargo.TITULAR
              )?.cargo
            }
          </Typography>
        </Box>

        <Box>
          <Accordion expanded={filtroVisible}>
            <Box display={'flex'} alignItems={'center'} width={'100%'}>
              <Box width={'100%'}>{renderTabBandeja()}</Box>
            </Box>
            <AccordionDetails sx={{ m: 0, p: 0 }}>
              {renderFiltros()}
            </AccordionDetails>
          </Accordion>
        </Box>

        {renderModoTabla()}

        {!loading && hojasRuta.length === 0 && !filtroVisible && (
          <RecursoNoDisponible
            mensaje={`No se encontraron hojas de ruta pendientes`}
            rutaImagen="/img/intercambio.png"
          />
        )}

        {!loading && hojasRuta.length === 0 && filtroVisible && (
          <RecursoNoDisponible
            mensaje="No se encontraron hojas de ruta"
            rutaImagen="/img/londra-error.png"
          />
        )}
      </MainContainer>

      <CustomDialog
        isOpen={modalTransferencia}
        maxWidth="md"
        handleClose={cerrarModal}
        title={'Transferencia de Hojas de Ruta'}
      >
        <VistaModalTransferencia
          accionCorrecta={() => {
            cerrarModal()
            consultaListarHojasRuta()
          }}
          accionCancelar={cerrarModal}
          Idstransferencias={seleccionados.map((item) => item.idHojaRuta)}
          idUsuarioPropietario={idUsuario}
          idRolUsuarioPropietario={IdRolEnum.FUNCIONARIO}
        />
      </CustomDialog>
    </>
  )
}

export default Transferir
