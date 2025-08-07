import { Box } from '@mui/material'
import { ListaAcciones } from './ListaAcciones'
import { AccionItem } from '@/types/hojaRutaTypes'
import { useEffect, useState } from 'react'
import { useDebouncedCallback } from 'use-debounce'

type ListaAccionesProps = {
  idAcciones?: string
  name: string
  label?: string
  loading?: boolean
  acciones: AccionItem[]
  variant?: 'text' | 'standard'
  flexDirectionColumn?: boolean
  containerRef: React.RefObject<HTMLDivElement>
  mostrarPrueba?: boolean
}

export const ListaAccionesAutomatico = ({
  idAcciones,
  acciones,
  loading,
  variant = 'standard',
  flexDirectionColumn,
  containerRef,
  mostrarPrueba = false,
}: ListaAccionesProps) => {
  const [visibleItems, setVisibleItems] = useState<number>(0)
  const [sizess, setSizess] = useState<number[]>([])

  const calculateSizes = (acciones: AccionItem[]): number[] => {
    return acciones.map((accion) => {
      let labelLength = accion.label.length
      if (
        accion.tipoAccion === 'boton_seleccionable' &&
        accion.botonSeleccionableItems?.length
      ) {
        labelLength = accion.botonSeleccionableItems[0].label.length
        return labelLength * 10 + 70
      }
      return labelLength * 10 + 40
    })
  }

  const debouncedHandleResize = useDebouncedCallback(() => {
    const element = containerRef.current
    if (element) {
      const containerWidth = element.offsetWidth
      const sizes = calculateSizes(acciones)
      setSizess(sizes)
      let totalWidth = 0
      let count = 0

      // Determinar cuántos elementos se pueden mostrar
      for (let i = 0; i < sizes.length; i++) {
        totalWidth += sizes[i]
        if (totalWidth <= containerWidth) {
          count++
        } else {
          break
        }
      }
      setVisibleItems(count)
    }
  }, 150)

  useEffect(() => {
    const element = containerRef.current

    if (!element) return

    const handleResize = () => {
      debouncedHandleResize()
    }

    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(element)
    handleResize()

    return () => {
      resizeObserver.unobserve(element)
    }
  }, [containerRef, debouncedHandleResize])

  return (
    <Box
      id={idAcciones ? idAcciones : 'acciones-tabla'}
      ml={'auto'}
      pr={'12px'}
      marginTop={flexDirectionColumn ? '5px' : 0}
      maxWidth={'100%'}
    >
      <ListaAcciones
        loading={loading}
        name="acciones-tabla"
        acciones={acciones || []}
        variant={variant === 'text' ? 'text' : 'standard'}
        cantidadAccionesVisible={visibleItems}
      />
      {mostrarPrueba && (
        <Box display={'flex'}>
          {sizess.map((size, index) => (
            <Box key={index} border={'1px solid blue'} width={size}>
              Item {index + 1}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}
