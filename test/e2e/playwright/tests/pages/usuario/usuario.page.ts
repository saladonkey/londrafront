import { expect, type Locator, type Page } from '@playwright/test'
import { datosUsuarioCargoType } from '../../../types/datosUsuarioCargoType'
import { numeroAleatorio} from '../../../utils/utilidades'
import { imprimir } from '@/utils/imprimir'

export class UsuarioPage {
  readonly page: Page
  //Crear el usuario
  readonly agregarBtn: Locator
  readonly tipoDocumentoSel: Locator
  readonly inputNroDocumento: Locator
  readonly inputFechaNacimiento: Locator
  readonly verificarBtn: Locator
  readonly generoCmb: Locator
  readonly guardarBtn: Locator
  constructor(page: Page) {
    this.page = page
    this.agregarBtn = page.locator('#accion-boton-id-agregar')
    this.tipoDocumentoSel = page.locator(`#tipoDocumento`)
    this.inputNroDocumento = page.locator('#nroDocumento')
    this.inputFechaNacimiento = page.locator('#fechaNacimiento')
    this.verificarBtn = page.getByRole('button', {
      name: 'Verificar',
      exact: true,
    })
    this.generoCmb = page.getByRole('combobox', { name: 'Género * ' })
    this.guardarBtn = page.getByRole('button', { name: 'Guardar', exact: true })
  }

  async gotoUrl() {
    await this.page.goto('/admin/usuarios')
  }
  /**
   * Agrega un nuevo usuario con los datos proporcionados.
   * @param usuario Datos del usuario a agregar.
   * @returns El ID del usuario creado si la operación fue exitosa.
   */
  async agregarNuevoUsuario(usuario: datosUsuarioCargoType) {
    await this.agregarBtn.click()
    await this.llenarDatosUsuario(usuario)
    await this.verificarUsuario()
    await this.seleccionarOpcionAleatoria(this.generoCmb)
    const id = await this.guardarUsuario()
    return id
  }

  /**
   * Llena los datos del usuario en el formulario de registro.
   * @param usuario Datos del usuario a agregar.
   */
  private async llenarDatosUsuario(usuario: datosUsuarioCargoType) {
    await this.seleccionarOpcionAleatoria(this.tipoDocumentoSel)
    await this.inputNroDocumento.fill(usuario.nroDocumento)
    await this.inputFechaNacimiento.fill(usuario.fechaNacimiento ?? '')
  }

  private async verificarUsuario() {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response
          .url()
          .includes(
            `${process.env.BASE_SERVER_URL}/admin/usuarios-internos/verificar/usuario`
          )
      ),
      this.verificarBtn.click(),
    ])
    expect(response.status(), 'Se esperaba una respuesta 201').toBe(201)
  }

  /**
   * Guarda el usuario en la base de datos.
   * Maneja situaciones donde el usuario ya está registrado.
   * @returns El ID del usuario guardado si la operación fue exitosa.
   */
  private async guardarUsuario() {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response
          .url()
          .includes(`${process.env.BASE_SERVER_URL}/admin/usuarios-internos`)
      ),
      this.guardarBtn.click(),
    ])
    const { mensaje} = await response.json()
    if (response.status() != 201) {
      if (mensaje.includes('ya se encuentra registrado')) {
        imprimir('⚠️ ', mensaje)
        //quiero terminar la prueba aca
        //Terminando la prueba satisfactoriamente cuando el usuario esté registrado en el sistema
        return
      }
      imprimir('🚨 Error: ', mensaje)
      expect(response.status(), 'Se esperaba una respuesta 201').toBe(201)
    }
    const {datos: { id }} = await response.json()
    return id
  }


  /**
   * Seleciona aleatoriamente una opción de un selector
   * @param selector Selector de playwright
   */
  public async seleccionarOpcionAleatoria(selector: Locator) {
    await selector.click()
    const opciones = await this.page.locator('role=option').elementHandles()
    const indiceAleatorio = numeroAleatorio(0, opciones.length)
    await opciones[indiceAleatorio].click()
  }
}
