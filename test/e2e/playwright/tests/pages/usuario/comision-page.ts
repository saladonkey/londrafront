import {
  ElementHandle,
  expect,
  type Locator,
  type Page,
} from '@playwright/test'
import { datosUsuarioCargoType } from '../../../types/datosUsuarioCargoType'
import { CargoPage } from './cargo-page'
import { UsuarioPage } from './usuario.page'
import { numeroAleatorio, obtenerAleatorio } from '../../../utils/utilidades'
import { OrganismoType } from '../../../types/organismoType'
import dayjs from 'dayjs'

export class UsuarioComisionPage {
  readonly page: Page
  readonly cargoPage: CargoPage
  readonly usuarioPage: UsuarioPage
  readonly comisionBtn: Locator
  readonly inputFechaInicio: Locator
  readonly inputFechaFin: Locator
  readonly regionalCmb: Locator
  readonly organismoCmb: Locator
  readonly guardarComisionBtn: Locator
  readonly notiStack: Locator
  constructor(page: Page) {
    this.page = page
    this.cargoPage = new CargoPage(page)
    this.usuarioPage = new UsuarioPage(page)
    this.comisionBtn = page
      .locator('form')
      .filter({ hasText: 'Comisiones' })
      .locator('#accion-boton-id-agregar')
    this.inputFechaInicio = page.locator(`input[id="items.0.fechaInicio"]`)
    this.inputFechaFin = page.locator(`input[id="items.0.fechaFin"]`)
    this.regionalCmb = page.getByRole('combobox', { name: 'Regional *' })
    this.organismoCmb = page.getByRole('combobox', { name: 'Organismo *' })
    this.guardarComisionBtn = page.locator('#accion_accionGuardar-0_1')
    this.notiStack = page.locator('#notistack-snackbar')
  }

  async asignarComision(usuario: datosUsuarioCargoType) {
    //Utilizamos el metodo filtrar de CargoPage
    await this.cargoPage.filtrarUsuarioEdicion(usuario)
    await this.comisionBtn.click()
    await this.llenarDatosComision()
    //!TODO: agregar función que maneje respuesta del servidor
    await this.guardarComisionBtn.click()
    await expect(this.notiStack).toHaveText('Registro actualizado con éxito.')
  }
  //
  private async llenarDatosComision() {
    const opcionAleatoria = await this.elegirRegionalAleatorio()
    await this.seleccionarOrganismoAleatorio(opcionAleatoria)
    // Generar fecha actual
    const now = dayjs()
    const fechaHoy = now.format('DD-MM-YYYY')
    const fechaFin = now.add(30, 'day').format('DD-MM-YYYY')
    await this.inputFechaInicio.fill(fechaHoy)
    await this.inputFechaFin.fill(fechaFin)
  }

  /**
   * Funcion que elige una regional de manera aleatoria (!!! elige, no preciona la opcion)
   * @returns Opcion a seleccionar
   */
  private async elegirRegionalAleatorio() {
    await this.regionalCmb.click()
    const opciones = await this.page.locator('role=option').elementHandles()
    const indiceAleatorio = numeroAleatorio(0, opciones.length)
    const opcionAleatoria = opciones[indiceAleatorio]
    return opcionAleatoria
  }
  /**
   * Elige de manera aleatoria una opción de regional en un formulario.
   * @returns ElementHandle<Node> que representa la opción de regional aleatoria seleccionada.
   */
  private async seleccionarOrganismoAleatorio(accion: Locator | ElementHandle) {
    //Esperar petición del servidor para seleccionar opcion
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response
          .url()
          .includes(`/admin/asignacion/organismos-disponibles-para-comision`)
      ),
      accion.click(),
    ])
    //Filtrar los disables para seleccionar
    const {
      datos: { filas: organismos },
    } = await response.json()
    // Filtrar los organismos que no estén deshabilitados
    const organismosFiltrados = organismos.filter(
      (organismo: OrganismoType) => !organismo.disabled
    )
    //Obtenemos un organismo aleatorio
    const organismoAleatorio: OrganismoType =
      obtenerAleatorio(organismosFiltrados)
    //Cuando solo hay uno, este campo se llena de manera automática
    if (organismosFiltrados.length > 1) {
      await this.organismoCmb.fill(organismoAleatorio.label)
      await this.page
        .getByRole('option', { name: organismoAleatorio.label })
        .click()
    }
  }
}
