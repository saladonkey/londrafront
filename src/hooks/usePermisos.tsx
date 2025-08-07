import { useAuth } from '@/context/AuthProvider'
import { CasbinTypes } from '@/types'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export const usePermisos = () => {
  const pathname = usePathname()

  const { permisoUsuario, rolUsuario } = useAuth()

  const [permisos, setPermisos] = useState<CasbinTypes>({
    read: false,
    create: false,
    update: false,
    delete: false,
  })

  async function definirPermisos() {
    setPermisos(await permisoUsuario(pathname))
  }

  useEffect(() => {
    const init = async () => {
      await definirPermisos()
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rolUsuario])

  return {
    permisos,
  }
}
