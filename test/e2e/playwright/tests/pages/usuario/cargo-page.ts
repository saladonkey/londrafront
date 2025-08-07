import { expect, type Locator, type Page } from '@playwright/test'
import { CargoType } from '../../../types/cargoType'
import dayjs from 'dayjs'
import { datosUsuarioCargoType } from '../../../types/datosUsuarioCargoType'
import { obtenerAleatorio } from '../../../utils/utilidades'
import { imprimir } from '@/utils/imprimir'

export class CargoPage {
  readonly page: Page
  readonly busquedaBtn: Locator
  readonly inputBusqueda: Locator
  readonly cargoTitularBtn: Locator
  readonly regionalCmb: Locator
  readonly cargoCmb: Locator
  readonly inputFechaInicio: Locator
  readonly inputFechaFin: Locator
  readonly guardarCargoBtn: Locator
  readonly cargoInterinoBtn: Locator
  constructor(page: Page) {
    this.page = page
    this.cargoTitularBtn = page.getByRole('button', {
      name: 'Agregar Cargo Titular',
      exact: true,
    })
    this.busquedaBtn = page.locator('#accion-tooltip-id-0')
    this.inputBusqueda = page.locator('#nroDocumento')
    this.regionalCmb = page.getByRole('combobox', { name: 'Regional *' })
    this.cargoCmb = page.getByRole('combobox', { name: 'Cargo *' })
    this.inputFechaInicio = page.getByRole('textbox', {
      name: 'Fecha de inicio *',
    })
    this.inputFechaFin = page.getByRole('textbox', { name: 'Fecha fin *' })
    this.guardarCargoBtn = page.locator('#accion_accionGuardar-0_1')
    this.cargoInterinoBtn = page.getByRole('button', {
      name: 'Agregar Cargo Interino',
    })
  }

  async asignarCargoTitular(usuario: datosUsuarioCargoType) {
    await this.filtrarUsuarioEdicion(usuario)
    await this.cargoTitularBtn.click()
    await this.llenarDatosCargo(true)
    await this.guardarCargo(usuario)
  }

  async asignarCargoInterino(usuario: datosUsuarioCargoType) {
    await this.filtrarUsuarioEdicion(usuario)
    const cargoAleatorio: CargoType = await this.obtenerCargoAleatorio(
      this.cargoInterinoBtn
    )
    await this.llenarDatosCargo(false, cargoAleatorio)
    await this.guardarCargo(usuario)
  }

  async filtrarUsuarioEdicion({
    nroDocumento,
    id,
  }: datosUsuarioCargoType) {
    await this.busquedaBtn.click()
    await this.inputBusqueda.fill(nroDocumento)
    await Promise.all([
      this.page.waitForResponse((response) =>
        response
          .url()
          .includes(`${process.env.BASE_SERVER_URL}/admin/usuarios-internos`)
      ),
      this.inputBusqueda.fill(nroDocumento),
    ])
    // icono editar
    await this.page.click(`#accion_editarUsusario-${id}_1`)
  }
  
  /**
   * Llena los datos del cargo en la interfaz de acuerdo a si es titular o no.
   * @param esTitular Indica si se está asignando un cargo titular (true) o no (false).
   * @param cargo Cargo específico a asignar cuando no es titular (obligatorio cuando es interino).
   */
  private async llenarDatosCargo(esTitular: boolean, cargo?: CargoType) {
    let cargoAleatorio: CargoType

    if (esTitular) {
      await this.regionalCmb.click()
      await this.regionalCmb.fill('La Paz')
      const cargoAleatorioOption = this.page.getByRole('option', {
        name: 'La Paz',
      })
      cargoAleatorio = await this.obtenerCargoAleatorio(cargoAleatorioOption)
    } else {
      if (!cargo) {
        throw new Error('Se debe proporcionar un cargo cuando no es titular.')
      }
      cargoAleatorio = cargo
    }
    await this.cargoCmb.click()
    await this.cargoCmb.fill(cargoAleatorio.label)
    await this.page.getByRole('option', { name: cargoAleatorio.label }).click()
    // Generar fecha actual
    const now = dayjs()
    const fechaHoy = now.format('DD-MM-YYYY')
    const fechaFin = now.add(30, 'day').format('DD-MM-YYYY')
    await this.inputFechaInicio.fill(fechaHoy)
    await this.inputFechaFin.fill(fechaFin)
  }
 
  private async guardarCargo({ id }: datosUsuarioCargoType) {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response
          .url()
          .includes(
            `${process.env.BASE_SERVER_URL}/admin/usuarios-internos/usuario/${id}/usuarioCargo`
          )
      ),
      this.guardarCargoBtn.click(),
    ])
    const { mensaje } = await response.json()
    if (response.status() != 201) {
      if (mensaje.includes('ya está asignado a otro usuario')) {
        imprimir('⚠️ ', mensaje)
        //Terminando la prueba satisfactoriamente cuando el usuario esté registrado en el sistema
        return
      }
      imprimir('🚨 Error: ', mensaje)
      expect(response.status(), 'Se esperaba una respuesta 201').toBe(201)
    }
  }

  /**
   * Obtiene un cargo aleatorio de la respuesta del servidor después de realizar una acción específica.
   * @param accion Selector o acción que desencadena la obtención de los cargos disponibles.
   * @returns Un objeto `CargoType` que representa un cargo aleatorio disponible.
   */
  private async obtenerCargoAleatorio(accion: Locator) {
    const [response] = await Promise.all([
      this.page.waitForResponse((response) =>
        response
          .url()
          .includes(
            `${process.env.BASE_SERVER_URL}/admin/asignacion/cargos-disponibles-para-funcionario`
          )
      ),
      accion.click(),
    ])
    const {
      datos: { filas: cargos },
    } = await response.json()
    // Filtrar los cargos que no estén deshabilitados
    const cargosFiltrados = cargos.filter((cargo: CargoType) => !cargo.disabled && cargo.label !== 'Responsable de Planificación - 202')
    //Obtenemos un cargo aleatorio para poder asignarlo al usuario
    const cargoAleatorio: CargoType = obtenerAleatorio(cargosFiltrados)
    return cargoAleatorio
  }
}
