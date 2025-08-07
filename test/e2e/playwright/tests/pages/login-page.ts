import { expect, type Locator, type Page } from '@playwright/test'

export class LoginPage {
  readonly page: Page;
  readonly ingresarBtn: Locator;
  readonly username: Locator;
  readonly password: Locator;
  readonly continuarBtn: Locator;
  readonly codeInput: Locator;
  //Cerrar Sesión
  readonly perfilBtn: Locator
  readonly cerrarSesionBtn: Locator
  readonly aceptarBtn: Locator
  constructor(page: Page, isMobile: boolean) {
    this.page = page
    this.ingresarBtn = page.locator('#ingresar-button')
    this.username = page.locator('#username')
    this.password = page.locator('#password')
    this.continuarBtn = page.getByRole('button', { name: 'Continuar', exact: true })
    this.codeInput = page.locator('#code')
    //Cerrar Sesión
    this.perfilBtn = isMobile ? page.locator('[aria-label="Usuario"]') : page.locator('[alt="Profile"]').first() 
    this.cerrarSesionBtn = page.getByRole('menuitem', { name: 'Cerrar sesión' })
    this.aceptarBtn = page.getByRole('button', { name: 'Aceptar' })
  }

  async gotoUrl() {
    await this.page.goto('/inicio')
  }
  public async iniciarSesion(username : string, password: string) {
    await this.ingresarBtn.click()
    await this.username.fill(username)
    await this.password.fill(password)
    await this.continuarBtn.click()
    await this.codeInput.fill('123456')
    await this.continuarBtn.click()                                                             
    await this.page.waitForResponse(response => response.url().includes(`${process.env.BASE_SERVER_URL}/ciudadania-autorizar`) && response.status() === 200)
    //Esperar que la pagina cargue, se logra cuando el elemento de perfil esta visible
    await this.perfilBtn.waitFor({ state: 'visible' });
  }


  public async cerrarSesion(){
    await this.perfilBtn.click()
    await this.cerrarSesionBtn.click()
    await this.aceptarBtn.click()
    await this.page.waitForURL('/inicio')
  }

  async elegirRol(rol : string) {
    await this.perfilBtn.click()
    const [response] = await Promise.all([
        this.page.waitForResponse(response => response.url().includes(`${process.env.BASE_SERVER_URL}/cambiarRol`)),
        this.page.getByRole('menuitem', { name: rol, exact:true }).click()
    ])
    expect(response.status(), 'Se esperaba una respuesta 200').toBe(200)
  }
}
