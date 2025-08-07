import React, { FC, useCallback, useEffect } from 'react'
import { IconoTooltip } from '../../botones/IconoTooltip'
import { imprimir } from '@/utils/imprimir'

interface PdfAccionesProps {
  archivo?: File | null
  currentPage: number
  pageHeight: number
  minHeight: number
  maxHeight: number
  incrementoAltura: number
  setPageHeight: (height: number) => void
  setPageWidth: (width: number) => void
  setLoading: (loading: boolean) => void
  actualizarDatos: () => void
  pageAnchoInicial: number
}
const PdfAcciones: FC<PdfAccionesProps> = ({
  archivo,
  currentPage,
  pageHeight,
  minHeight,
  maxHeight,
  incrementoAltura,
  setPageHeight,
  setPageWidth,
  setLoading,
  actualizarDatos,
  pageAnchoInicial,
}) => {
  const updatePageWidth = useCallback(() => {
    const targetPage = document.getElementById(`page_${currentPage}`)
    if (targetPage) {
      setPageWidth(targetPage.clientWidth)
    }
  }, [currentPage, setPageWidth])

  useEffect(() => {
    updatePageWidth()
  }, [pageHeight, updatePageWidth])

  const handleZoomOut = () => {
    if (pageHeight >= minHeight) {
      setPageHeight(pageHeight - incrementoAltura)
    }
  }

  const handleZoomIn = () => {
    if (pageHeight <= maxHeight) {
      setPageHeight(pageHeight + incrementoAltura)
    }
  }

  const handleDownloadPdf = async () => {
    try {
      if (!archivo) {
        imprimir('Archivo no disponible')
        setLoading(false)
        return
      }

      const blob = await fetch(URL.createObjectURL(archivo)).then((res) =>
        res.blob()
      )
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${archivo.name}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      setLoading(false)
    } catch (error) {
      imprimir(error)
      setLoading(false)
    }
  }

  return (
    <React.Fragment>
      <IconoTooltip
        disabled={archivo ? false : true}
        color={archivo ? 'primary' : 'disabled'}
        id={'zoom-out'}
        name={'zoom-out'}
        titulo={`Alejar`}
        icono={'zoom_out_icon'}
        accion={handleZoomOut}
        desactivado={pageHeight == minHeight}
      />

      <IconoTooltip
        disabled={archivo ? false : true}
        color={archivo ? 'primary' : 'disabled'}
        id={'zoom-in'}
        name={'zoom-in'}
        titulo={`Acercar`}
        icono={'zoom_in_icon'}
        accion={handleZoomIn}
        desactivado={pageHeight == maxHeight}
      />
      <IconoTooltip
        disabled={
          archivo ? (pageHeight === pageAnchoInicial ? true : false) : true
        }
        color={
          archivo
            ? pageHeight === pageAnchoInicial
              ? 'disabled'
              : 'primary'
            : 'disabled'
        }
        id={'Actualizar-datos'}
        name={'Actualizar'}
        titulo={'Actualizar vista'}
        icono={'restart_alt_icon'}
        accion={actualizarDatos}
      />

      <IconoTooltip
        disabled={archivo ? false : true}
        color={archivo ? 'primary' : 'disabled'}
        id={'download'}
        name={'download'}
        titulo={'Descargar'}
        icono={'download'}
        accion={handleDownloadPdf}
      />
    </React.Fragment>
  )
}

export default PdfAcciones
