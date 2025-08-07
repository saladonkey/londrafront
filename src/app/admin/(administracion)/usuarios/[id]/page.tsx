'use client'
import { useParams, useRouter } from 'next/navigation'
import { MainContainer } from '@/components/containers'
import { Box, Grid, Typography, useMediaQuery, useTheme } from '@mui/material'
import { FormDatosPersonales } from './componentes/FormDatosPersonales'
import { FormDatosContacto } from './componentes/FormDatosContacto'
import { useEffect, useRef } from 'react'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { TituloTabla } from '@/components/datatable/TituloTabla.tsx'
import { armarNombreCompleto, siteName } from '@/utils'
import { useUsuario } from '@/context/UsuarioProvider'
import { TablaAsignacionCargos } from './componentes/TablaAsignacionCargos'
import { TablaAsignacionComisiones } from './componentes/TablaAsignacionComisiones'
import { TablaAsignacionRoles } from './componentes/TablaAsignacionRoles'
import { FormDatosCuenta } from './componentes/FormDatosCuenta'
import { AccionItem } from '@/types/hojaRutaTypes'
import { useAuth } from '@/context/AuthProvider'
import { Dot } from '@/components/dot/Dot'
import { ListaAcciones } from '@/components/datatable/ListaAcciones'
import { useProgresoLinealPagina } from '@/components/nProgressBar/ProgresoLinealPagina'

const UsuarioPage = () => {
  const {
    copiaDatosCuenta,
    copiaDatosPersonales,
    copiaDatosContacto,
    consultaDatosUsuario,
    accionActivarUsuario,
    accionInactivarUsuario,
    accionDarBajaUsuario,
    copiaCargos,
    cargandoDatos,
  } = useUsuario()

  const confirmRef = useRef<ConfirmRef>(null)
  const { cambiarDeRuta } = useProgresoLinealPagina()
  const router = useRouter()
  const params = useParams()
  const { regionalSeleccionada, usuario } = useAuth()

  const idUsuario =
    params.id && params.id !== '0' ? String(params.id) : undefined

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const isDisabledEdit = idUsuario === usuario?.id
  const armarAccionesUsuario = () => {
    const acciones: AccionItem[] = []

    if (
      copiaDatosCuenta &&
      copiaDatosCuenta.estado == 'ACTIVO' &&
      !isDisabledEdit
    ) {
      acciones.push({
        name: `editarEstadoUsuario-${copiaDatosCuenta.idUsuario}`,
        label: 'Inactivar usuario',
        tipoAccion: 'boton',
        variant: 'outlined',
        icono: 'toggle_off',
        onClick: () => {
          if (!idUsuario) return
          confirmRef.current?.open({
            title: 'Inactivar usuario',
            formEnabled: true,
            message: (
              <Typography>
                Se inactivará al usuario{' '}
                <strong>
                  {armarNombreCompleto(copiaDatosPersonales || {})}
                </strong>
                , quitándole todos los accesos al sistema. ¿Desea continuar?
              </Typography>
            ),
            onAccept: async ({ mensaje }) => {
              if (!mensaje) return
              const { success } = await accionInactivarUsuario(
                idUsuario,
                mensaje
              )
              if (success) {
                consultaDatosUsuario({ idUsuario })
              }
            },
          })
        },
      })
    }

    if (copiaDatosCuenta && copiaDatosCuenta.estado == 'INACTIVO') {
      acciones.push({
        name: `editarEstadoUsuario-${copiaDatosCuenta.idUsuario}`,
        label: 'Activar usuario',
        icono: 'toggle_on',
        tipoAccion: 'boton',
        variant: 'outlined',
        onClick: () => {
          if (!idUsuario) return
          confirmRef.current?.open({
            title: 'Activar usuario',
            formEnabled: true,
            message: (
              <Typography>
                Al activar al usuario{' '}
                <strong>
                  {armarNombreCompleto(copiaDatosPersonales || {})}
                </strong>
                , este podrá ingresar al sistema y operar el sistema con
                normalidad. ¿Desea continuar?
              </Typography>
            ),
            onAccept: async ({ mensaje }) => {
              if (!mensaje) return
              const { success } = await accionActivarUsuario(idUsuario, mensaje)
              if (success) {
                consultaDatosUsuario({ idUsuario })
              }
            },
          })
        },
      })
    }

    if (
      copiaDatosPersonales &&
      copiaDatosPersonales.idUsuario &&
      !isDisabledEdit
    ) {
      acciones.push({
        name: `bajaUsuario-${copiaDatosPersonales.idUsuario}`,
        label: 'Dar de baja a usuario',
        icono: 'person_off',
        tipoAccion: 'boton',
        variant: 'outlined',
        onClick: () => {
          const idUsuario = copiaDatosPersonales.idUsuario
          if (!idUsuario) return
          confirmRef.current?.open({
            title: 'Dar de baja a usuario',
            formEnabled: true,
            message: (
              <Typography>
                Se dará de baja al usuario{' '}
                <strong>
                  {armarNombreCompleto(copiaDatosPersonales || {})}
                </strong>
                , quitándole todos los accesos y configuración del sistema.
                ¿Desea continuar?
              </Typography>
            ),
            onAccept: async ({ mensaje }) => {
              if (!mensaje) return
              const { success } = await accionDarBajaUsuario(idUsuario, mensaje)
              if (success) {
                cambiarDeRuta('/admin/usuarios')
              }
            },
          })
        },
      })
    }

    return acciones
  }

  useEffect(() => {
    consultaDatosUsuario({ idUsuario })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idUsuario])

  return (
    <MainContainer>
      <title>{`Usuarios - ${siteName()}`}</title>
      <TituloTabla
        tituloPrincipal={`Usuarios - ${
          !idUsuario
            ? 'Nuevo usuario'
            : `${armarNombreCompleto(copiaDatosPersonales || {})}`
        }`}
        tituloSecundario={
          regionalSeleccionada ? (
            <Dot
              label={regionalSeleccionada.label}
              variant="regional"
              color={regionalSeleccionada.metadata.color}
            />
          ) : (
            'Gestor de usuarios'
          )
        }
        mostrarVolverAtras
        variant={
          copiaDatosCuenta?.estado === 'INACTIVO' ? 'disabled' : undefined
        }
        acciones={xs ? undefined : armarAccionesUsuario()}
        cantidadAccionesVisible={xs || sm ? 3 : 4}
        loading={cargandoDatos}
        flexWrap={true}
      />
      {xs && (
        <Box
          p={'12px'}
          mb={2}
          display={'flex'}
          overflow={'hidden'}
          alignItems={'center'}
          justifyContent={'center'}
          sx={{
            bgcolor: 'background.paper',
            border: `solid ${theme.palette.divider} 1px`,
          }}
        >
          <ListaAcciones
            name="acciones-usuario"
            acciones={armarAccionesUsuario()}
            cantidadAccionesVisible={xs ? 3 : 4}
            flexDirectionColumn
            variant="text"
          />
        </Box>
      )}
      <Box sx={{ width: '100%' }}>
        <Grid container>
          {idUsuario && (
            <Grid item xs={12} mb={2}>
              <FormDatosCuenta
                idUsuario={idUsuario}
                onChange={() => {
                  consultaDatosUsuario({ idUsuario })
                }}
              />
            </Grid>
          )}

          {copiaDatosPersonales && (
            <Grid item xs={12} mb={2}>
              <FormDatosPersonales
                idUsuario={idUsuario}
                onChange={(id) => {
                  if (!idUsuario) {
                    router.replace(`/admin/usuarios/${id}`)
                    consultaDatosUsuario({ idUsuario: id })
                  }
                  if (idUsuario) {
                    consultaDatosUsuario({ idUsuario })
                  }
                }}
                paraPerfil={isDisabledEdit}
              />
            </Grid>
          )}

          {copiaDatosContacto && idUsuario && (
            <Grid item xs={12} mb={2}>
              <FormDatosContacto
                idUsuario={idUsuario}
                onChange={() => {
                  consultaDatosUsuario({ idUsuario })
                }}
                paraPerfil={isDisabledEdit}
              />
            </Grid>
          )}
        </Grid>

        {idUsuario && (
          <Grid container>
            <Grid item xs={12} mb={2}>
              <TablaAsignacionCargos
                confirmRef={confirmRef}
                idUsuario={idUsuario}
                onChange={() => {
                  consultaDatosUsuario({ idUsuario })
                }}
              />
            </Grid>
          </Grid>
        )}

        {idUsuario && (
          <Grid container>
            <Grid item xs={12} mb={2}>
              <TablaAsignacionRoles
                confirmRef={confirmRef}
                idUsuario={idUsuario}
                onChange={() => {
                  consultaDatosUsuario({ idUsuario })
                }}
              />
            </Grid>
          </Grid>
        )}

        {idUsuario && copiaCargos.length >= 1 && (
          <Grid container>
            <Grid item xs={12} mb={2}>
              <TablaAsignacionComisiones
                confirmRef={confirmRef}
                idUsuario={idUsuario}
                onChange={() => {
                  consultaDatosUsuario({ idUsuario })
                }}
              />
            </Grid>
          </Grid>
        )}
      </Box>
      <ConfirmDialog ref={confirmRef} />
    </MainContainer>
  )
}

export default UsuarioPage
