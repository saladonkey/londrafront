'use client'
import Box from '@mui/material/Box'
import { useAuth } from '@/context/AuthProvider'
import { Grid, Tab, Tabs, useMediaQuery, useTheme } from '@mui/material'
import { SyntheticEvent, useEffect, useRef, useState } from 'react'
import { armarNombreCompleto, siteName } from '@/utils'
import { CambioPassModal } from '@/app/admin/(principal)/perfil/ui/CambioPassModal'
import { MainContainer } from '@/components/containers'
import ProfileBanner from '@/components/profile-banner/ProfileBanner'
import { FormDatosPersonales } from '../../(administracion)/usuarios/[id]/componentes/FormDatosPersonales'
import { FormDatosContacto } from '../../(administracion)/usuarios/[id]/componentes/FormDatosContacto'
import { useUsuario } from '@/context/UsuarioProvider'
import { TablaAsignacionCargos } from '../../(administracion)/usuarios/[id]/componentes/TablaAsignacionCargos'
import { TablaAsignacionComisiones } from '../../(administracion)/usuarios/[id]/componentes/TablaAsignacionComisiones'
import { TablaAsignacionRoles } from '../../(administracion)/usuarios/[id]/componentes/TablaAsignacionRoles'
import PersonIcon from '@mui/icons-material/Person'
import ModalCambioFotoPerfil, {
  ModalAbrirFotoPerfil,
} from './ui/ModalCambioFotoPerfil'

export default function PerfilPage() {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const { usuario } = useAuth()
  const { consultaDatosUsuario } = useUsuario()
  const [value, setValue] = useState<number>(0)
  const modalRef = useRef<ModalAbrirFotoPerfil>(null)

  const abrirModalPerfil = () => {
    if (modalRef.current) {
      modalRef.current.abrirModalPerfil()
    }
  }

  const handleChange = (event: SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  useEffect(() => {
    if (usuario) {
      consultaDatosUsuario({ idUsuario: usuario.id })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario])

  const renderTabPerfilUsuario = () => {
    return (
      <>
        {usuario && (
          <>
            <FormDatosPersonales idUsuario={usuario.id} paraPerfil />
            <Box height={xs ? '10px' : '20px'} />
            <FormDatosContacto idUsuario={usuario.id} paraPerfil />
            <Box height={xs ? '15px' : '20px'} />
            <TablaAsignacionCargos idUsuario={usuario.id} paraPerfil />
            <Box height={xs ? '10px' : ''} />
            <TablaAsignacionRoles idUsuario={usuario.id} paraPerfil />
            <Box height={xs ? '10px' : ''} />
            <TablaAsignacionComisiones idUsuario={usuario.id} paraPerfil />
          </>
        )}
      </>
    )
  }

  const renderTabCambiarPass = () => {
    return (
      <Box display={'flex'}>
        <CambioPassModal />
      </Box>
    )
  }
  const mostrarCambiarPass = !usuario?.ciudadania_digital

  return (
    <>
      <ModalCambioFotoPerfil ref={modalRef} />

      <MainContainer>
        <title>{`Perfil - ${siteName()}`}</title>
        <Box width={'100%'}>
          <ProfileBanner
            tituloPrincipal={
              usuario?.persona ? armarNombreCompleto(usuario.persona) : ''
            }
            tituloSecundario={xs ? '' : usuario?.correoElectronico}
            imagenSrc={usuario?.urlFotoPerfil}
            icono={
              usuario?.urlFotoPerfil ? undefined : (
                <PersonIcon color="primary" fontSize="large" />
              )
            }
            editarImagen={true}
            accion={abrirModalPerfil}
            tituloEditar={'Editar foto perfil'}
          />
          {mostrarCambiarPass && (
            <Grid mt={2} container justifyContent="center">
              <Tabs
                key={'tab-perfil'}
                value={value}
                onChange={handleChange}
                aria-label="Pestaña inicio de sesión"
                variant={'standard'}
              >
                <Tab sx={{ fontWeight: 'medium' }} label="Perfil de usuario" />
                <Tab sx={{ fontWeight: 'medium' }} label="Cambiar contraseña" />
              </Tabs>
            </Grid>
          )}
        </Box>
        {mostrarCambiarPass && (
          <>
            {value === 0 && renderTabPerfilUsuario()}
            {value === 1 && renderTabCambiarPass()}
          </>
        )}
        {!mostrarCambiarPass && renderTabPerfilUsuario()}
      </MainContainer>
    </>
  )
}
