import { IconoTooltip } from '@/components/botones/IconoTooltip'

export const BotonPermisosCompartir = ({
  loading,
  setMostrarCompartir,
}: {
  loading?: boolean
  setMostrarCompartir: (value: boolean) => void
}) => {
  return (
    <IconoTooltip
      id={`btn-permisos-compartir`}
      name={`btn-permisos-compartir`}
      fontSize="medium"
      titulo={'Permisos compartir'}
      color={'inherit'}
      desactivado={loading}
      accion={() => {
        setMostrarCompartir(true)
      }}
      icono={'settings'}
    />
  )
}
