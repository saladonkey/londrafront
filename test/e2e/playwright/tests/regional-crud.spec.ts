import { test } from '@playwright/test'
import { LoginPage } from './pages/login-page'
import { RegionalPage } from './pages/regional/regional-page'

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

test('Pruebas CRUD de Regionales', async ({ page, isMobile }) => {
  //Definiendo los Pages de pruebas
  const regionalPage = new RegionalPage(page, isMobile)
  const id = await test.step('Registrar una nueva Regional', async () => {
    await regionalPage.gotoUrl()
    return await regionalPage.registrarRegional()
  })
  if(!id){
    return
  }
  const respuesta = await test.step('Editar Regional', async () => {
    return await regionalPage.editarRegional(id)
  })
  if(respuesta === 'ya existe'){
    return
  }

  await test.step('Inactivar Regional', async() =>{
    await regionalPage.gotoUrl()
    await regionalPage.inactivarRegional()
  })

})
