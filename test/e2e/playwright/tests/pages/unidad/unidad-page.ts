import { imprimir } from '@/utils/imprimir'
import { expect, type Locator, type Page } from '@playwright/test'
import { numeroAleatorio, palabraAleatoria } from 'test/e2e/playwright/utils/utilidades'

export class UnidadPage {
  readonly page: Page
  readonly isMobile: boolean
  readonly unidadAleatorio: string
  readonly unidadAleatorioEditar: string
  readonly menuSidebarBtn: Locator
  readonly unidadesMenuBtn: Locator
  readonly vistaTablaBtn: Locator
  readonly agregarUnidadBtn: Locator
  readonly regionalCmb: Locator
  readonly organismoCmb: Locator
  readonly inputNombreForm: Locator
  readonly inputSigla: Locator
  readonly guardarBtn: Locator
  readonly buscarBtn: Locator
  readonly inputNombreFiltro: Locator
  readonly editarBtn: Locator
  readonly inactivarBtn: Locator
  readonly continuarBtn: Locator
  constructor(page: Page, isMobile?: boolean) {
    this.page = page
    this.isMobile = isMobile ?? false
    this.unidadAleatorio = palabraAleatoria() + palabraAleatoria()
    this.unidadAleatorioEditar = palabraAleatoria() + palabraAleatoria()
    this.menuSidebarBtn = page.locator('#menu-sidebar')
    this.unidadesMenuBtn = page.locator('#submodulo-1-1')
    this.vistaTablaBtn = page.getByRole('tab', { name: 'Vista Tabla' })
    this.agregarUnidadBtn = page.locator('#accion-boton-id-agregar')
    this.regionalCmb = page.locator('#idRegional')
    this.organismoCmb = page.locator('#idOrganismoPadre')
    this.inputNombreForm = page.getByPlaceholder(
      'Ejemplo: Dirección General Ejecutiva'
    )
    this.inputSigla = page.locator('#sigla')
    this.guardarBtn = page.getByRole('button', { name: 'Guardar' })
    this.buscarBtn = page.locator('[aria-label="Filtrar"]')
    this.inputNombreFiltro = page.locator('div').filter({hasText: "Nombre o sigla de la unidad organizacional"}).locator('#nombre')
    this.editarBtn = page.locator('[aria-label="Editar organismo"]').first()
    this.inactivarBtn = page.locator('[aria-label="Inactivar Organismo"]').first()
    this.continuarBtn = page.getByRole('button', { name: 'SÍ, CONTINUAR' })
  }

  async registrarUnidad() {
    if (this.isMobile) {
      await this.menuSidebarBtn.click()
    }
    await this.unidadesMenuBtn.click()
    await this.vistaTablaBtn.click()
    await this.agregarUnidadBtn.click()
    await this.seleccionarOpcionAleatoria(this.regionalCmb)
    await this.seleccionarOpcionAleatoria(this.organismoCmb)
    await this.inputNombreForm.fill(this.unidadAleatorio)
    await this.inputSigla.fill(this.unidadAleatorio)
    await this.guardarUnidad()
  }


  async editarUnidad(){
    //Filtramos el registro
    await this.buscarBtn.click()
    await Promise.all([
        this.page.waitForResponse(response => response.url().includes(`/admin/organigrama`)),
        this.inputNombreFiltro.fill(this.unidadAleatorio)
    ])
    await this.editarBtn.click()
    await this.inputNombreForm.fill(this.unidadAleatorioEditar )
    await this.inputSigla.fill(this.unidadAleatorioEditar )
    await this.guardarUnidad()
  }

  async inactivarUnidad(){
    await this.page.waitForTimeout(2000)
    await Promise.all([
        this.page.waitForResponse(response => response.url().includes(`/admin/organigrama`)),
        this.inputNombreFiltro.fill(this.unidadAleatorioEditar)
    ])
    await this.inactivarBtn.click()
    await this.continuarBtn.click()
  }


  private async guardarUnidad() {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response.url().includes(`/admin/organigrama`)
      ),
      this.guardarBtn.click(),
    ])
    if (response.status() !== 201 && response.status() !== 200) {
      const { mensaje } = await response.json()
      imprimir('🚨 Error: ', mensaje)
      expect(response.status(), 'Se esperaba una respuesta 200 o 201').toBe([201, 200])
    }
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

  //End point: /admin/organigrama, Al editar: /admin/organigrama/25
}
