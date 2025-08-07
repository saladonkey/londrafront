import { imprimir } from '@/utils/imprimir';
import { expect, type Locator, type Page } from '@playwright/test'
import { numeroAleatorio, palabraAleatoria } from 'test/e2e/playwright/utils/utilidades';

export class DocumentoPage {
  readonly page: Page;
  readonly isMobile: boolean
  readonly asuntoAleatorio: string;
  readonly agregarDocBtn: Locator
  readonly tipoDocCmb: Locator
  readonly nuevaHojaBtn: Locator
  readonly inputAsunto: Locator
  readonly continuarBtn: Locator
  readonly clasificacionCmb: Locator
  readonly paraCmb: Locator
  readonly viaCmb: Locator
  readonly inputAsuntoDoc: Locator
  readonly inputAntecedentes: Locator
  readonly inputDesarrollo: Locator
  readonly inputConcluciones: Locator
  readonly guardarDocBtn: Locator
  readonly notiStack: Locator
  //Para Enviar documento
  readonly modoCard: boolean
  readonly modoCardBtn: Locator
  readonly buscarBtn: Locator
  readonly inputAsuntoBusqueda: Locator
  readonly revisarBtn: Locator
  readonly masAccionesBtn: Locator
  readonly editarHrBtn: Locator
  readonly modoBtn: Locator
  readonly vistaPreviaBtn: Locator
  readonly vistaPdfBtn: Locator
  readonly enviarBtn: Locator
  //Para revisarObservarDocumento
  readonly verHrBtn: Locator
  readonly observarBtn: Locator
  readonly inputObservacion: Locator
  readonly devolverBtn: Locator
  readonly aprobarBtn: Locator
  readonly masAccionesTabla: Locator
  constructor(page: Page, isMobile : boolean) {
    this.page = page
    this.isMobile = isMobile
    this.asuntoAleatorio = palabraAleatoria(15) +" - "+ palabraAleatoria(11,12)
    this.agregarDocBtn = page.locator('#accion-boton-id-nuevo_documento')
    this.tipoDocCmb = page.getByRole('combobox', { name: 'Tipo de documento *' })
    this.nuevaHojaBtn = page.getByRole('button', { name: 'Con nueva Hoja de Ruta' })
    this.inputAsunto = page.getByRole('textbox', { name: 'Asunto de la Hoja de Ruta *' })
    this.continuarBtn = page.getByRole('button', { name: 'Continuar' })
    this.clasificacionCmb = page.locator('tr:has-text("Clasificación:")').locator('input')
    this.paraCmb = page.locator('tr:has-text("Para:")').locator('input')
    this.viaCmb = page.locator('tr:has-text("Vía:")').locator('input')
    this.inputAsuntoDoc = page.locator('tr:has-text("Asunto") >> input');
    this.inputAntecedentes = page.getByRole('main').getByRole('list').locator('div').filter({ hasText: 'ANTECEDENTESEditor de Texto' }).getByLabel('Área de edición del editor:').locator('p')
    this.inputDesarrollo =  page.getByRole('main').getByRole('list').locator('div').filter({ hasText: 'DESARROLLOEditor de Texto' }).getByLabel('Área de edición del editor:').locator('p')
    this.inputConcluciones = page.getByRole('main').getByRole('list').locator('div').filter({ hasText: 'CONCLUSIONESEditor de Texto' }).getByLabel('Área de edición del editor:').locator('p')
    this.guardarDocBtn = page.getByRole('button', { name: 'Guardar', exact: true })
    this.notiStack = page.locator('#notistack-snackbar')
    //Para enviar documento
    this.modoCard = ['Card', 'Lista'].at(numeroAleatorio(0, 2)) === 'Card'
    this.modoCardBtn = page.getByRole('button', {name: 'Ver en modo card',})
    this.buscarBtn = page.getByRole('button', {name: 'Buscar'})
    this.inputAsuntoBusqueda = page.locator('#asunto')
    this.revisarBtn = page.locator('[aria-label="Revisar"]')
    this.masAccionesBtn = page.getByRole('button', { name : 'Más acciones'})
    this.editarHrBtn = this.modoCard ? page.getByRole('menuitem', {name: 'Editar'}) : page.locator('[aria-label="Editar"]')
    this.modoBtn = page.locator('#modo')
    this.vistaPreviaBtn = page.locator('#vista_previa_html')
    this.vistaPdfBtn = page.locator('#vista_previa_pdf')
    this.enviarBtn = page.locator('#guardar_y_enviar')
    //Para revisarObservardocumento
    this.observarBtn = isMobile ? page.locator('#observar') : page.getByRole('button', {name: 'Observar', exact: true})
    this.verHrBtn = this.modoCard ? page.getByRole('menuitem', {name: 'Ver', exact: true}) : page.locator('button[aria-label="Ver"]') 
    this.inputObservacion = page.locator('#mensaje')
    this.devolverBtn = page.getByRole('button', {name: 'Observar y devolver', exact: true})
    this.aprobarBtn = isMobile ? page.locator('#aprobar') : page.locator('#accion-boton-id-aprobar')
    this.masAccionesTabla = page.locator('#btn-mas-acciones-acciones-tabla')
    
  }

  async gotoUrl() {
    await this.page.goto('/admin/hojas-ruta')
  }

  async agregarDocumento(){
    await this.agregarDocBtn.click()
    await this.tipoDocCmb.click()
    await this.page.getByRole('option', {name: 'Informe Técnico (IT)', exact :true}).click()
    await this.nuevaHojaBtn.click()
    await this.inputAsunto.fill(this.asuntoAleatorio)
    await this.continuarBtn.click()
    await this.seleccionarOpcionAleatoria(this.clasificacionCmb)
    await this.paraCmb.first().click()
    await this.page.getByRole('option', {name: 'JORGE FERNÁNDEZ GONZÁLEZ Director General Ejecutivo (AI)'}).click()
    await this.viaCmb.first().click()
    await this.page.getByRole('option', {name: 'CARLA SOTO VARGAS'}).click()
    await this.paraCmb.nth(1).click()
    await this.page.getByRole('option', {name: 'JORGE FERNÁNDEZ GONZÁLEZ Director General Ejecutivo (AI)'}).click()
    await this.viaCmb.nth(1).click()
    await this.page.getByRole('option', {name: 'CARLA SOTO VARGAS'}).click()
    await this.inputAsuntoDoc.fill(palabraAleatoria(10, 10)+"")
    await this.inputAntecedentes.fill('ANTECEDENTES: '+palabraAleatoria(10,20))
    await this.inputDesarrollo.fill('DESARROLLO: '+palabraAleatoria(10,20))
    await this.inputConcluciones.fill('CONCLUSIONES: '+palabraAleatoria(15,20))
    await this.page.waitForTimeout(2000)
    await this.guardarDocumento()
  }

  async revisarObservarDocumento(){
    await this.gotoUrl()
    if(this.modoCard){
      await this.modoCardBtn.click()
    }
    await this.buscarBtn.click()
    await Promise.all([
      this.page.waitForResponse( response => response.url().includes(`${process.env.BASE_SERVER_URL}/hojas-ruta/pendientes`)),
      this.inputAsuntoBusqueda.fill(this.asuntoAleatorio)
    ]) 
    await this.ocultarBannerDesarrollo()
    await this.revisarBtn.scrollIntoViewIfNeeded()
    await this.revisarBtn.click({ force: true});

    if(this.modoCard){
      await this.modoCardBtn.click()
      await this.masAccionesBtn.click()
    }

    await this.verHrBtn.click()
    //Observar o Aprobar
    const observar = ['Observar', 'Aprobar'].at(numeroAleatorio(0, 2)) === 'Observar'
    if(this.isMobile){
      await this.masAccionesTabla.click()
    }
    if(observar){
      await this.observarBtn.click()
      await this.inputObservacion.fill("OBSERVACIÓN: "+palabraAleatoria() + " - "+palabraAleatoria())
      await this.devolverBtn.click()
      //end point: /documentos/87/observar
      await expect(this.notiStack).toHaveText('El documento se observó.')
    }else{
      //end point: /documentos/11/aprobar
      await this.aprobarBtn.click()
      await expect(this.notiStack).toHaveText('¡Tarea completada con éxito!')
    }
  }

  private async ocultarBannerDesarrollo() {
    await this.page.evaluate(() => {
      const devBanner = document.querySelector('div[style*="background:#B71C1C"]') as HTMLElement;
      if (devBanner) {
        devBanner.style.display = 'none';
      }
    });
  }

  async enviarDocumentoPendiente() {
    await this.gotoUrl()

    if(this.modoCard){
      await this.modoCardBtn.click()
    }
    await this.buscarBtn.click()
    await Promise.all([
      this.page.waitForResponse( response => response.url().includes(`${process.env.BASE_SERVER_URL}/hojas-ruta/pendientes`)),
      this.inputAsuntoBusqueda.fill(this.asuntoAleatorio)
    ]) 
    await this.revisarBtn.click()
    if(this.modoCard){
      await this.modoCardBtn.click()
      await this.masAccionesBtn.click()
    }
    await this.editarHrBtn.click()
    await this.modoBtn.click()
    await this.vistaPreviaBtn.click()
    await this.modoBtn.click()
    await this.vistaPdfBtn.click()
    await this.masAccionesBtn.click()
    await this.enviarDocumento()
  }

  async enviarDocumento(){
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response.url().includes(`${process.env.BASE_SERVER_URL}/documentos`) && response.url().includes(`/guardar-enviar`)
      ),
      this.enviarBtn.click(),
    ])
    if (response.status() !== 201) {
      const { mensaje } = await response.json()
      imprimir('🚨 Error: ', mensaje)
      expect(response.status(), 'Se esperaba una respuesta 201').toBe(201)
    }
  }

  async guardarDocumento(){
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response
          .url()
          .includes(
            `${process.env.BASE_SERVER_URL}/hojas-ruta/con-documento`
          )
      ),
      this.guardarDocBtn.click(),
    ])
    if (response.status() !== 201) {
      const { mensaje } = await response.json()
      imprimir('🚨 Error: ', mensaje)
      expect(response.status(), 'Se esperaba una respuesta 201').toBe(201)
    }
    const {datos: {documento}}  = await response.json()
    //Esperando que cargue el redireccionamiento de url, para no inferir en otros
    await this.page.waitForURL(`${process.env.BASE_URL}/admin/documentos/${documento}/editar`)
  }


  /**
   * Seleciona aleatoriamente una opción de un selector
   * @param selector Selector de playwright
   */
  public async seleccionarOpcionAleatoria(selector: Locator) {
    await selector.click()
    await this.page.waitForSelector('role=option');
    const opciones = await this.page.locator('role=option').elementHandles()
    const indiceAleatorio = numeroAleatorio(0, opciones.length - 1)
    await opciones[indiceAleatorio].click()
  }
}
