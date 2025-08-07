import { test } from '@playwright/test'
import { LoginPage } from './pages/login-page'
import { UsuarioPage } from './pages/usuario/usuario.page'
import { SegipPruebaType } from '../types/ciudadanoSegipType'
import { datosUsuarioCargoType } from '../types/datosUsuarioCargoType'
import { obtenerCiudadano } from '../utils/obtenerCiudadano'
import { CargoPage } from './pages/usuario/cargo-page'
import { RolPage } from './pages/usuario/rol-page'
import { UsuarioComisionPage } from './pages/usuario/comision-page'

test.beforeEach('Iniciando sesión en Londra', async ({ page, isMobile }) => {
  const usuario = {
    username: '456789',
    password: 'Agepic135',
  }
  const loginPage = new LoginPage(page, isMobile)
  await test.step('Iniciar sesión con credenciales de usuario', async () => {
    await loginPage.gotoUrl()
    await loginPage.iniciarSesion(usuario.username, usuario.password)
  })
})

test('Pruebas de Gestión de Usuarios', async ({ page }) => {
  //Obtener un ciudadano aleatorio
  const ciudadano: SegipPruebaType | undefined = obtenerCiudadano()
  if (!ciudadano) return
  // Definir datos del nuevo usuario
  const usuario: datosUsuarioCargoType = {
    nroDocumento: ciudadano.ci,
    fechaNacimiento: ciudadano.fecha_nacimiento,
  }
  //Definiendo los Pages de pruebas
  const usuarioPage = new UsuarioPage(page)
  const usuarioCargoPage = new CargoPage(page)
  const usuarioRolPage = new RolPage(page)
  const usuarioComisionPage = new UsuarioComisionPage(page)
  await test.step('Agregar un nuevo usuario', async () => {
    await usuarioPage.gotoUrl()
    const id = await usuarioPage.agregarNuevoUsuario(usuario)
    if (!id) {
      // Si la función agregarNuevoUsuario falla la prueba termina
      return 
    }
    usuario.id = id
  })
  if(!usuario.id){
    return
  }

  await test.step('Asignar un cargo titular al usuario', async () => {
    await usuarioPage.gotoUrl()
    await usuarioCargoPage.asignarCargoTitular(usuario)
  })

  await test.step('Asignar un cargo interino al usuario', async () => {
    await usuarioPage.gotoUrl()
    await usuarioCargoPage.asignarCargoInterino(usuario)
  })

  await test.step('Asignar un rol al usuario', async () => {
    await usuarioPage.gotoUrl()
    await usuarioRolPage.asignarRol(usuario)
  })

  await test.step('Asignar una comisión al usuario', async () => {
    await usuarioPage.gotoUrl()
    await usuarioComisionPage.asignarComision(usuario)
  })
})
