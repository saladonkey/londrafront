import React, { useRef, useState } from 'react'
import {
  Box,
  Collapse,
  IconButton,
  List,
  Theme,
  Typography,
  useTheme,
} from '@mui/material'
import { ListadoEtiquetaType } from '@/types/etiquetasType'
import { Icono } from '@/components/Icono'
import { EtiquetaHR } from './renderizadoEtiqueta/EtiquetaHR'
import { TooltipCustom } from '../tooltip/TooltipCustom'
import ModaEtiquetaHR, { ModalAbrirEtiqueta } from './ModaEtiquetaHR'
import { useEtiquetas } from '@/context/EtiquetasProvider'

type ListadoProps = {
  data: ListadoEtiquetaType
  nivel: number
  theme: Theme
  ocultarAcciones?: boolean
}

export const RenderListaEtiquetas = ({
  data,
  nivel,
  theme,
  ocultarAcciones,
}: ListadoProps) => {
  const [expandir, setExpandir] = useState(true)
  const existeHijo =
    data.subetiquetas && data.subetiquetas?.length > 0 ? true : false
  const accionCollapse = () => {
    existeHijo && setExpandir(!expandir)
  }
  return (
    <Box key={data.id}>
      <EtiquetaHR
        data={data}
        nivel={nivel}
        theme={theme}
        expandir={expandir}
        accionCollapse={accionCollapse}
        ocultarAcciones={ocultarAcciones}
        existeHijo={existeHijo}
      />

      <Collapse in={expandir}>
        {data.subetiquetas &&
          data.subetiquetas.map((hijo) => (
            <RenderListaEtiquetas
              ocultarAcciones={ocultarAcciones}
              key={hijo.id}
              nivel={nivel + 1}
              theme={theme}
              data={hijo}
            />
          ))}
      </Collapse>
    </Box>
  )
}

export const ListadoEtiquetas = () => {
  const theme = useTheme()
  const { etiquetas } = useEtiquetas()
  const modalRef = useRef<ModalAbrirEtiqueta>(null)

  const accionAbrirModal = (value: string) => {
    if (modalRef.current) {
      modalRef.current.abrirModaEtiquetaHR(value)
    }
  }

  if (!etiquetas) {
    return <></>
  }

  return (
    <>
      <>
        <div>
          <Box
            id={`seccion-etiquetas`}
            sx={{
              display: 'flex',
              m: 0,
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'row',
                m: 0,
                borderRadius: 1,
                alignItems: 'center',
                margin: '16px 6px 6px 6px',
                width: '100%',
              }}
            >
              <Box width={'20px'} />
              <Typography
                variant={'body1'}
                sx={{ fontWeight: 'medium' }}
                color={theme.palette.text.secondary}
              >
                Etiquetas
              </Typography>
              <Box sx={{ flexGrow: 1 }} />

              {etiquetas?.adicionar && (
                <TooltipCustom title={'Adicionar nueva etiqueta'}>
                  <IconButton
                    sx={{ ml: 'auto' }}
                    key={'nueva-etiqueta'}
                    id={'nueva-etiqueta'}
                    onClick={() => accionAbrirModal('NUEVO')}
                  >
                    <Icono>add</Icono>
                  </IconButton>
                </TooltipCustom>
              )}
            </Box>
          </Box>

          <Box>
            <List
              key={`listado-etiquetas`}
              component="ul"
              sx={{ pt: 0, pb: 0, userSelect: 'none' }}
            >
              {etiquetas?.etiquetas &&
                etiquetas.etiquetas.map((x) => (
                  <RenderListaEtiquetas
                    key={x.id}
                    data={x}
                    nivel={0}
                    theme={theme}
                  />
                ))}
            </List>
          </Box>
        </div>
      </>
      <ModaEtiquetaHR ref={modalRef} theme={theme} />
    </>
  )
}
