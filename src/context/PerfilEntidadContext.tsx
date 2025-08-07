import { cambioEntidad } from '@/app/admin/(principal)/entidad/ui/entidadTypes'
import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from 'react'
import { useFullScreenLoading } from './FullScreenLoadingProvider'
import { Servicios } from '@/services'
import { Constantes } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'

const PerfilEntidadContext = createContext<cambioEntidad | null>(null)

export const usePerfilEntidad = () => {
  return useContext(PerfilEntidadContext)
}

export const PerfilEntidadProvider = ({
  children,
}: {
  children: ReactNode
}) => {
  const { mostrarFullScreen, ocultarFullScreen } = useFullScreenLoading()
  const [perfilEntidad, setPerfilEntidad] = useState<cambioEntidad | null>(null)

  const obtenerPerfilEntidadPeticion = async () => {
    try {
      mostrarFullScreen('Obteniendo información de la entidad...')
      const resultado = await Servicios.get({
        url: `${Constantes.baseUrl}/publico/perfil/entidad`,
      })
      if (resultado.datos && resultado.datos.configurada) {
        setPerfilEntidad(resultado.datos.datosEntidad)
      } else {
        setPerfilEntidad(null)
      }
    } catch (e) {
      imprimir(`❌ Error al obtener perfil de entidad: ${e}`)
    } finally {
      ocultarFullScreen()
    }
  }

  useEffect(() => {
    obtenerPerfilEntidadPeticion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <PerfilEntidadContext.Provider value={perfilEntidad}>
      {children}
    </PerfilEntidadContext.Provider>
  )
}
