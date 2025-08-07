import { test } from '@playwright/test'
import { LoginPage } from './pages/login-page'
import { DocumentoPage } from './pages/documento/documento-page'

test.beforeEach('Iniciando sesión en Londra', async ({ page , isMobile}) => {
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

test('Pruebas de Gestión de Documentos', async ({ page, isMobile }) => {

  const loginPage = new LoginPage(page, isMobile)
  const documentoPage = new DocumentoPage(page, isMobile)
  await test.step('Cambiara de rol a Funcionario', async () =>{
    await loginPage.elegirRol('Funcionario')
  })
  await test.step('Agregar documento en Hojas de Ruta', async () => {
    await documentoPage.agregarDocumento()
  })
  await test.step('Enviar Documento Pendiente', async () => {
    await documentoPage.enviarDocumentoPendiente()
  })
  await test.step('Cerrar Sesión e Iniciar Sesión con Funcionario', async () => {
    const usuario = {
      username: '678901',
      password: 'Agepic135',
    }
    const loginPage = new LoginPage(page, isMobile)
    await loginPage.cerrarSesion()
    await loginPage.gotoUrl()
    await loginPage.iniciarSesion(usuario.username, usuario.password)
  })

  await test.step('Revisar y Observar Documento', async () => {
    await documentoPage.revisarObservarDocumento()
  })

  
})
