import { imprimir } from '@/utils/imprimir'
import { expect, type Locator, type Page } from '@playwright/test'
import {
  palabraAleatoria,
} from 'test/e2e/playwright/utils/utilidades'

export class RegionalPage {
  readonly page: Page
  readonly isMobile: boolean
  readonly regionalAleatorio: string
  readonly regionalAleatorioEditar: string
  readonly agregarBtn: Locator
  readonly inputNombreForm: Locator
  readonly inputNombreFiltro: Locator
  readonly inputSigla: Locator
  readonly mostrarTodosBtn: Locator
  readonly colorBtn: Locator
  readonly guardarBtn: Locator
  readonly buscarBtn: Locator
  readonly editarBtn: Locator
  readonly inactivarBtn: Locator
  readonly confirmacionBtn: Locator
  //Máximo regionales
  readonly maxRegionales: Locator
  constructor(page: Page, isMobile: boolean) {
    this.page = page
    this.isMobile = isMobile
    this.regionalAleatorio = palabraAleatoria() + palabraAleatoria()
    this.regionalAleatorioEditar = palabraAleatoria() + palabraAleatoria()
    this.agregarBtn = page.locator('#accion-boton-id-agregar')
    this.inputNombreForm = page.getByPlaceholder('Ejemplo: La Paz')
    this.inputNombreFiltro = page.locator('#nombre')
    this.inputSigla = page.getByPlaceholder('Ejemplo: LP')
    this.mostrarTodosBtn = page.locator('span:text("expand_more")');
    this.colorBtn = page.locator('div:nth-child(4) > div > .MuiButtonBase-root').first()
    this.guardarBtn = page.getByRole('button', { name: 'Guardar', exact: true })
    this.buscarBtn = page.locator('[aria-label="Filtrar"]')
    this.inactivarBtn = page
      .locator('[aria-label="Inactivar regional"]')
      .first()
    this.confirmacionBtn = page.getByRole('button', {name: 'SÍ, CONTINUAR'})
    this.editarBtn = page.locator('[aria-label="Editar regional"]').first()
    this.maxRegionales = page.locator('p:text("Alcanzó el numero máximo de regionales")') 
  }

  async gotoUrl() {
    await this.page.goto('/admin/regionales')
  }

  async registrarRegional() {
    await this.agregarBtn.click()
    //Verificar si los regionales ya alcanzó el maximo de registros:
    if(await this.maxRegionales.count() >0){
        imprimir('⚠️ ,',await this.maxRegionales.innerText())
        return;
    }
    await this.inputNombreForm.fill(this.regionalAleatorio)
    await this.inputSigla.fill(palabraAleatoria())
    await this.mostrarTodosBtn.click()
    await this.colorBtn.click()
    const id = await this.guardarRegional()
    return id
  }

  async editarRegional(id : string) {
    await this.filtrarRegional(this.regionalAleatorio)
    await this.editarBtn.click()
    await this.inputNombreForm.fill(this.regionalAleatorioEditar)
    await this.inputSigla.fill(palabraAleatoria())
    return await this.guardarRegionalEdicion(id)
  }

  async inactivarRegional() {
    await this.filtrarRegional(this.regionalAleatorioEditar)
    await this.inactivarBtn.click()
    await this.confirmacionBtn.click()
  }

  private async guardarRegional() {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response.url().includes(`/admin/regional`)
      ),
      this.guardarBtn.click(),
    ])
    const { mensaje } = await response.json()
    const estado = response.status()
    if (estado !== 201) {
        if (mensaje.includes('Ya existe')) {
            imprimir('⚠️ ', mensaje)
            //Terminando la prueba satisfactoriamente cuando el usuario esté registrado en el sistema
            return
          }  
      imprimir('🚨 Error: ', mensaje)
      expect(estado, 'Se esperaba una respuesta 201').toBe(201)
    } 
    const {datos:{id}} = await response.json()
    return id
  }

  private async guardarRegionalEdicion(id : string) {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response.url().includes(`/admin/regional/${id}`)
      ),
      this.guardarBtn.click(),
    ])
    const { mensaje } = await response.json()
    const estado = response.status()
    if (estado !== 200) {
        if (mensaje.includes('Ya existe')) {
            imprimir('⚠️ ', mensaje)
            //Terminando la prueba satisfactoriamente cuando el usuario esté registrado en el sistema
            return 'ya existe'
          }  
      imprimir('🚨 Error: ', mensaje)
      expect(estado, 'Se esperaba una respuesta 200').toBe(200)
    }
  }

  private async filtrarRegional(nombre : string) {
    await this.buscarBtn.waitFor({state: 'visible'})
    await this.buscarBtn.click()
    await Promise.all([
      this.page.waitForResponse((response) =>
        response.url().includes(`/admin/regional`)
      ),
      this.inputNombreFiltro.fill(nombre),
    ])
  }

}
