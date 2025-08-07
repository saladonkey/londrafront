import { test } from '@playwright/test'
import { LoginPage } from './pages/login-page'
import { UnidadPage } from './pages/unidad/unidad-page'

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

test('Pruebas CRUD de Unidades Organizacionales', async ({
  page,
  isMobile,
}) => {
  //Definiendo los Pages de pruebas
  const unidadPage = new UnidadPage(page, isMobile)
  await test.step('Registrar una nueva Unidad', async () => {
    await unidadPage.registrarUnidad()
  })
  await test.step('Editar Unidad', async () => {
    await unidadPage.editarUnidad()
  })

  await test.step('Inactivar Unidad', async () => {
    await unidadPage.inactivarUnidad()
  })
})
