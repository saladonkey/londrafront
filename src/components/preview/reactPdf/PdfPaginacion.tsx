import { OutlinedInput, Typography } from '@mui/material'
import { IconoTooltip } from '../../botones/IconoTooltip'
import React, { FC } from 'react'

interface PdfPaginacionProps {
  archivo?: File | null
  numPages: number
  currentPage: number
  scrollBehavior?: 'auto' | 'instant' | 'smooth'
  pageDisplay: number
  setPageDisplay: (page: number) => void
}

const PdfPaginacion: FC<PdfPaginacionProps> = ({
  archivo,
  numPages,
  currentPage,
  pageDisplay,
  scrollBehavior,
  setPageDisplay,
}) => {
  const handlePaginaSiguiente = () => {
    currentPage < numPages && filterPage(currentPage + 1)
  }

  const handlePaginaAnterior = () => {
    currentPage > 1 && filterPage(currentPage - 1)
  }

  const filterPage = (numPage: number) => {
    const scrollContainer = document.getElementById('pdf-container')
    const targetPage = document.getElementById(`page_${numPage}`)
    if (targetPage && scrollContainer) {
      scrollContainer.scrollTo({
        top: targetPage.offsetTop,
        behavior: scrollBehavior,
      })
    }
  }

  const handleFiltarPagina = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPageDisplay(Number(e.currentTarget.value))
  }

  const handleKeyDow = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      (e.key >= '0' && e.key <= '9') || // Números
      e.key === 'Backspace' || // Tecla de borrar
      e.key === 'ArrowLeft' || // Flecha izquierda
      e.key === 'ArrowRight' || // Flecha derecha
      e.key === 'Enter' || // tecla enter
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    ) {
      if (e.key === 'Enter') {
        if (pageDisplay > numPages || pageDisplay === 0) {
          setPageDisplay(currentPage)
          return
        }
        filterPage(pageDisplay)
      }
      return
    }
    e.preventDefault()
  }

  return (
    <React.Fragment>
      <IconoTooltip
        disabled={archivo ? false : true}
        color={archivo ? 'primary' : 'disabled'}
        id="pagina-anterior"
        titulo="Página anterior"
        name="pagina-anterior"
        icono="keyboard_arrow_left"
        accion={handlePaginaAnterior}
        desactivado={currentPage <= 1}
      />
      <OutlinedInput
        id="input-page"
        sx={{ width: '3.2rem', height: '1.5rem', mr: '2px', fontSize: '11px' }}
        inputProps={{
          style: { textAlign: 'center', padding: '10px', fontWeight: 500 },
        }}
        value={pageDisplay}
        onChange={handleFiltarPagina}
        onKeyDown={handleKeyDow}
        onBlur={() => setPageDisplay(currentPage)}
        autoComplete="off"
      />
      <Typography color={'gray'} display={'inline'} fontSize={'12px'}>
        / {numPages}
      </Typography>
      <IconoTooltip
        disabled={archivo ? false : true}
        color={archivo ? 'primary' : 'disabled'}
        id="pag-siguiente"
        name="pagina-siguiente"
        titulo="Página siguiente"
        icono="keyboard_arrow_right"
        accion={handlePaginaSiguiente}
        desactivado={currentPage == numPages}
      />
      <IconoTooltip
        disabled={archivo ? false : true}
        color={
          archivo ? (pageDisplay === 1 ? 'disabled' : 'primary') : 'disabled'
        }
        id={'primara-pagina'}
        name={'primera-pagina'}
        titulo={'Ir a la primera página'}
        icono={'home'}
        accion={() => {
          pageDisplay !== 1 && filterPage(1)
        }}
      />
    </React.Fragment>
  )
}

export default PdfPaginacion
