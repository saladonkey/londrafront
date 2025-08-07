import { Box, DialogContent, Grid, Tab, Tabs, Typography } from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { ordenFiltrado } from '@/utils/orden'
import {
  HistoricoComisionType,
  UsuarioCargoAsignacion,
} from '@/app/admin/(administracion)/usuarios/types/usuariosCRUDTypes'
import { imprimir } from '@/utils/imprimir'
import { InterpreteMensajes } from '@/utils'
import React, { ReactNode, useEffect, useState } from 'react'
import { useAlerts, useSession } from '@/hooks'
import { CriterioOrdenType } from '@/types/ordenTypes'
import { formatoFecha } from '@/utils/fechas'
import { CustomDataTable } from '@/components/datatable/CustomDataTable'
import { Paginacion } from '@/components/datatable/Paginacion'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

export type HistoricoCargoType = {
  usuarioID: string | undefined
  accionCancelar: () => void
}

export const VistaHistoricoCargosUsuario = ({
  usuarioID,
  accionCancelar,
}: HistoricoCargoType) => {
  const [loadingHistorico, setLoadingHistorico] = useState<boolean>(false)

  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()

  const [pagina, setPagina] = useState<number>(1)
  const [limite, setLimite] = useState<number>(5)
  const [total, setTotal] = useState<number>(0)

  const [cargosTrayectoriaData, setCargosTrayectoriaData] = useState<
    UsuarioCargoAsignacion[]
  >([])

  const [historicoComisionData, setHistoricoComisionData] = useState<
    HistoricoComisionType[]
  >([])
  const [loadingHistoricoComision, setLoadingHistoricoComision] =
    useState<boolean>(false)

  // Variables de páginado
  const [limiteHistoricoComision, setLimiteHistoricoComision] =
    useState<number>(5)
  const [paginaHistoricoComision, setPaginaHistoricoComision] =
    useState<number>(1)
  const [totalHistoricoComision, setTotalHistoricoComision] =
    useState<number>(0)

  const [ordenCriteriosComision, setOrdenCriteriosComision] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'organismo', nombre: 'Organismo' },
    { campo: 'fecha_inicio', nombre: 'Fecha Inicio' },
    { campo: 'fecha_fin', nombre: 'Fecha Fin' },
  ])

  const contenidoTablaHistoricoComisiones: Array<Array<ReactNode>> =
    historicoComisionData?.map(
      (comision: HistoricoComisionType, index: number) => [
        <Grid
          key={`usuarioCargoListNombreComision-${index}`}
          container
          direction={'column'}
          component="div"
        >
          <Grid item>
            <Typography
              key={`usuarioCargoListNombreComision-${index}`}
              variant="body2"
            >
              {comision?.nombreOrganismo}
            </Typography>
          </Grid>
        </Grid>,
        <Grid item key={`usuarioCargoListFechaInicioComision-${index}`}>
          <Typography key={`rolNombreComision-${index}`} variant="body2">
            {formatoFecha(comision.fechaInicio, 'DD/MM/YYYY')}
          </Typography>
        </Grid>,
        <Grid item key={`usuarioCargoListFechaFinComision-${index}`}>
          <Typography key={`rolNombreComision-${index}`} variant="body2">
            {comision.fechaFin
              ? formatoFecha(comision.fechaFin, 'DD/MM/YYYY')
              : ''}
          </Typography>
        </Grid>,
      ]
    )

  const peticionHistoricoComision = async () => {
    try {
      setLoadingHistoricoComision(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${usuarioID}/historico-comision`,
        params: {
          pagina: paginaHistoricoComision,
          limite: limiteHistoricoComision,
          ...(ordenFiltrado(ordenCriteriosComision).length === 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriteriosComision).join(','),
              }),
        },
      })
      setHistoricoComisionData([...respuesta.datos?.filas])
      setTotalHistoricoComision(respuesta.datos?.total)
    } catch (e) {
      imprimir(`Error al obtener la trayectoria de comisiones`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    } finally {
      setLoadingHistoricoComision(false)
    }
  }

  const peticionTrayectoriaCargos = async () => {
    try {
      setLoadingHistorico(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/admin/usuarios-internos/usuario/${usuarioID}/historico-cargos`,
        params: {
          pagina: pagina,
          limite: limite,
          ...(ordenFiltrado(ordenCriterios).length === 0
            ? {}
            : {
                orden: ordenFiltrado(ordenCriterios).join(','),
              }),
        },
      })
      setCargosTrayectoriaData(respuesta.datos?.filas)
      setTotal(respuesta.datos?.total)
    } catch (e) {
      imprimir(`Error al obtener la trayectoria de cargos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    } finally {
      setLoadingHistorico(false)
    }
  }

  const [ordenCriterios, setOrdenCriterios] = useState<
    Array<CriterioOrdenType>
  >([
    { campo: 'cargo', nombre: 'Cargo' },
    { campo: 'fecha_inicio', nombre: 'Fecha Inicio' },
    { campo: 'fecha_fin', nombre: 'Fecha Fin' },
    { campo: 'tipo', nombre: 'Tipo' },
  ])

  const contenidoTablaTrayectoria: Array<Array<ReactNode>> =
    cargosTrayectoriaData?.map(
      (cargo: UsuarioCargoAsignacion, index: number) => [
        <Grid
          key={`usuarioCargoListNombre-${index}`}
          container
          direction={'column'}
          component="div"
        >
          <Grid item>
            <Typography key={`usuarioCargoListNombre-${index}`} variant="body2">
              {cargo?.nombreCargo}
            </Typography>
          </Grid>
          <Grid item>
            <Typography
              color={'textSecondary'}
              key={`rolNombre-${index}`}
              variant="body2"
            >
              {cargo?.nombreOrganismo}
            </Typography>
          </Grid>
        </Grid>,
        <Grid item key={`usuarioCargoListFechaInicio-${index}`}>
          <Typography key={`rolNombre-${index}`} variant="body2">
            {formatoFecha(cargo.fechaInicio, 'DD/MM/YYYY')}
          </Typography>
        </Grid>,
        <Grid item key={`usuarioCargoListFechaFin-${index}`}>
          <Typography key={`rolNombre-${index}`} variant="body2">
            {cargo.fechaFin ? formatoFecha(cargo.fechaFin, 'DD/MM/YYYY') : ''}
          </Typography>
        </Grid>,
        <Grid key={`usuarioCargoListTipo-${index}`} item>
          <Typography key={`rolNombre-${index}`} variant="body2">
            {cargo.paramTipoAsignacion.nombre}
          </Typography>
        </Grid>,
      ]
    )

  const [tabIndex, setTabIndex] = useState(0)

  useEffect(() => {
    if (!usuarioID) {
      accionCancelar()
      return
    }
    if (tabIndex === 0) {
      peticionTrayectoriaCargos()
      peticionHistoricoComision()
    }
    if (tabIndex === 1) {
      peticionHistoricoComision()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    usuarioID,
    pagina,
    limite,
    paginaHistoricoComision,
    limiteHistoricoComision,
    // tabIndex,
  ])

  const handleTabChange = (
    event: React.SyntheticEvent,
    newTabIndex: number
  ) => {
    setTabIndex(newTabIndex)
  }

  return (
    <>
      <DialogContent dividers>
        <Grid container>
          <Tabs value={tabIndex} onChange={handleTabChange}>
            <Tab label="Cargos" />
            <Tab label="Comisiones" />
          </Tabs>
        </Grid>
        <Box height={20}></Box>
        <Grid>
          {tabIndex === 0 && (
            <>
              {total === 0 && (
                <AlertCustomV2
                  mensaje={'El usuario actual no tiene cargos finalizadas.'}
                  variant="info"
                />
              )}
              {total > 0 && (
                <CustomDataTable
                  titulo={'Histórico de cargos'}
                  error={false}
                  cargando={loadingHistorico}
                  acciones={[]}
                  columnas={ordenCriterios}
                  contenidoTabla={contenidoTablaTrayectoria}
                  filtros={null}
                  cambioOrdenCriterios={setOrdenCriterios}
                  paginacion={
                    <Paginacion
                      pagina={pagina}
                      limite={limite}
                      total={total}
                      cambioPagina={setPagina}
                      cambioLimite={setLimite}
                      selectorLimite={[5, 10, 30, 50]}
                      cambiarPaginaUnoAlCambiarLimite
                    />
                  }
                />
              )}
            </>
          )}
          {tabIndex === 1 && (
            <>
              {totalHistoricoComision === 0 && (
                <AlertCustomV2
                  mensaje={'El usuario actual no tiene comisiones finalizadas.'}
                  variant="info"
                />
              )}
              {totalHistoricoComision > 0 && (
                <CustomDataTable
                  titulo={'Historico de comisiones'}
                  error={false}
                  cargando={loadingHistoricoComision}
                  acciones={[]}
                  columnas={ordenCriteriosComision}
                  contenidoTabla={contenidoTablaHistoricoComisiones}
                  filtros={null}
                  cambioOrdenCriterios={setOrdenCriteriosComision}
                  paginacion={
                    <Paginacion
                      pagina={paginaHistoricoComision}
                      limite={limiteHistoricoComision}
                      total={totalHistoricoComision}
                      cambioPagina={setPaginaHistoricoComision}
                      cambioLimite={setLimiteHistoricoComision}
                      selectorLimite={[5, 10, 30, 50]}
                      cambiarPaginaUnoAlCambiarLimite
                    />
                  }
                />
              )}
            </>
          )}
        </Grid>
      </DialogContent>
    </>
  )
}
