import { expect, type Locator, type Page } from '@playwright/test'
import { datosUsuarioCargoType } from '../../../types/datosUsuarioCargoType'
import { CargoPage } from './cargo-page'
import { numeroAleatorio } from '../../../utils/utilidades'
import { UsuarioPage } from './usuario.page'
import { imprimir } from '@/utils/imprimir'

export class RolPage {
  readonly page: Page
  readonly cargoPage: CargoPage
  readonly usuarioPage: UsuarioPage
  readonly agregarRolBtn: Locator
  readonly rolCmb: Locator
  readonly gestorCmb: Locator
  readonly ventanillaCmb: Locator
  readonly guardarBtn: Locator
  constructor(page: Page) {
    this.page = page
    this.cargoPage = new CargoPage(page)
    this.usuarioPage = new UsuarioPage(page)
    this.agregarRolBtn = page
      .locator('form')
      .filter({ hasText: 'Roles' })
      .locator('#accion-boton-id-agregar')
    this.rolCmb = page.getByRole('combobox', { name: 'Rol *' })
    this.gestorCmb = page.getByRole('combobox', { name: 'Gestor *' })
    this.guardarBtn = page.locator('#accion_accionGuardar-0_1')
    this.ventanillaCmb = page.getByRole('combobox', { name: 'Ventanilla *' })
  }

  async asignarRol(usuario: datosUsuarioCargoType) {
    //Utilizamos el metodo filtrar de CargoPage
    await this.cargoPage.filtrarUsuarioEdicion(usuario)
    await this.agregarRolBtn.click()
    await this.seleccionarRolAleatorio()
    await this.guardarRol(usuario)
  }

  /**
   * Función que selecciona un rol aleatoriamente de un menú desplegable y realiza una acción basada en el rol seleccionado.
   */
  private async seleccionarRolAleatorio() {
    await this.rolCmb.click()
    const opciones = await this.page.locator('role=option').elementHandles()
    const indiceAleatorio = numeroAleatorio(0, opciones.length)
    const rol = await opciones[indiceAleatorio].innerText()
    await opciones[indiceAleatorio].click()
    // Realizar acciones específicas según el rol seleccionado.
    if (rol === 'Ventanilla') {
      await this.usuarioPage.seleccionarOpcionAleatoria(this.ventanillaCmb)
    } else if (rol === 'Gestor de correspondencia') {
      await this.usuarioPage.seleccionarOpcionAleatoria(this.gestorCmb)
    }
  }

  private async guardarRol({ id }: datosUsuarioCargoType) {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response
          .url()
          .includes(
            `${process.env.BASE_SERVER_URL}/admin/usuarios-internos/usuario/${id}/usuarioRo`
          )
      ),
      this.guardarBtn.click(),
    ])
    if (response.status() !== 201) {
      const { mensaje } = await response.json()
      imprimir('🚨 Error: ', mensaje)
      expect(response.status(), 'Se esperaba una respuesta 201').toBe(201)
    }
  }
}
