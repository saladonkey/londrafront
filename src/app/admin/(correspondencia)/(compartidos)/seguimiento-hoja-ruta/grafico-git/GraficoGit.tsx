import { Box, Grid, useTheme } from '@mui/material'
import { useEffect, useState } from 'react'
import {
  Gitgraph,
  templateExtend,
  TemplateName,
  Orientation,
} from '@gitgraph/react'
import { delay } from '@/utils'
import {
  hojaRuta,
  itemSeguimientoHojaRuta,
} from '@/types/seguimientoHojaRutaType'
import ItemCompacto from './ItemCompacto'
import Image from 'next/image'
import { Constantes } from '@/config/Constantes'

type ramaItem = {
  cite: string
  instancia: any
  color: string
  proveido: string
  asunto?: string
  coloresRama?: (ramas: any) => void
}

interface GraficoGitProps {
  datosSeguimiento: itemSeguimientoHojaRuta[]
  hojasRutaExternas?: hojaRuta[]
  reverse?: boolean
  expand: boolean
  verPanel?: boolean
  seleccionadoItem?: { idHojaRuta: string; color: string }
  returnDetalle: (
    item: itemSeguimientoHojaRuta,
    colorSeleccinado: string
  ) => void
}
// Evitar el color amarillo, debido a que cuando hay un elemento cerrado, no contrastaría con el icono 🔒
const coloresItem = [
  '#1e7e93',
  '#EE6C4D',
  '#713f8f',
  '#00A896',
  '#C17C98',
  '#74B3CE',
  '#735665',
  '#3498DB',
  '#E94E63',
  '#03a38D',
  '#5D5B82',
  '#88842B',
  '#00A896',
]
const defaultColor = '#EE6C4D'

export function GraficoGit({
  datosSeguimiento,
  reverse = true,
  hojasRutaExternas,
  returnDetalle,
  seleccionadoItem,
}: GraficoGitProps) {
  const [templateVista] = useState<TemplateName | null>(TemplateName.Metro)

  const [itemSeleccionado, setItemSeleccionado] = useState<{
    idHojaRuta: string
    color: string
  }>()

  const theme = useTheme()
  const crearRama = (
    item: itemSeguimientoHojaRuta,
    ramas: ramaItem[],
    gitgraph: any,
    color: string
  ) => {
    if (!item.hojaRutaPadre) {
      return gitgraph.branch({
        name: item.hojaRuta.cite,
        style: {
          color: color,
          label: {
            bgColor: color,
            color: '#fff',
            strokeColor: color,
          },
        },
      })
    }
    if (item?.hojaRutaPadre?.cite) {
      const ramaPadre = buscarRama(item.hojaRutaPadre.cite, ramas)

      return ramaPadre?.instancia.branch({
        name: item.hojaRuta.cite,
        style: {
          color: color,
          label: {
            bgColor: color,
            color: '#fff',
            strokeColor: color,
          },
        },
      })
    }
  }

  const buscarRama = (cite: string, ramas: ramaItem[]) => {
    return ramas.find((item) => {
      return item.cite === cite
    })
  }

  var withoutHash = templateVista
    ? templateExtend(templateVista, {
        commit: {
          spacing: 20,
          message: {
            displayHash: false,
            displayAuthor: false,
            color: `${theme.palette.secondary.main}`,
          },
        },
        branch: {
          label: {
            display: false,
          },
          lineWidth: 8,
        },
      })
    : undefined

  useEffect(() => {}, [templateVista, itemSeleccionado])

  useEffect(() => {
    if (seleccionadoItem?.idHojaRuta === '') {
      setItemSeleccionado({
        idHojaRuta: '',
        color: '',
      })
    }
  }, [seleccionadoItem])

  useEffect(() => {
    //recopilamos todos los id's que empiezan por item-compacto-
    const cards = document.querySelectorAll<HTMLElement>(
      '[id^="item-compacto-"]'
    )
    cards.forEach((card) => {
      //sacamos el numero ID
      if (card.id === `item-compacto-${itemSeleccionado?.idHojaRuta}`) {
        //por verdad
        card.style.backgroundColor = itemSeleccionado?.color || ''
        card.style.color = '#fff'
      } else {
        //por false seteamos todos los valores excepto el seleccionado
        card.style.backgroundColor = ''
        card.style.color = ''
      }
    })
  }, [itemSeleccionado])

  return (
    <Grid
      container
      sx={{
        display: 'flex',
        flex: '1',
        height: { xs: 'calc(100vh - 150px)', sm: 'calc(100vh - 200px)' },
        width: {
          xs: 'calc(100vw + 300px)',
          sm: 'calc(100vw - 0px)',
          lg: 'calc(100vw - 300px)',
        },
        justifyContent: 'center',
        right: 1,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          overflow={'hidden'}
          sx={{
            mr: '-10px',
            transform: reverse ? 'rotate(0deg)' : 'rotate(180deg)',
            filter:
              theme.palette.mode === 'dark' ? 'contrast(5%)' : 'opacity(0.2)',
          }}
        >
          <Image
            src={`${Constantes.sitePath}/img/arrow.png`}
            alt={'Londra'}
            width="80"
            height="100"
            priority
          />
        </Box>
        <Gitgraph
          options={{
            template: withoutHash,
            orientation: reverse ? Orientation.VerticalReverse : undefined,
          }}
        >
          {(gitgraph) => {
            const ramas: ramaItem[] = []

            let i = 0

            hojasRutaExternas?.forEach((hr) => {
              const ramaExterna: any = gitgraph.branch({
                name: hr.cite,
                style: {
                  color: coloresItem[i] || defaultColor,
                  label: {
                    bgColor: coloresItem[i] || defaultColor,
                    color: '#fff',
                    strokeColor: coloresItem[i] || defaultColor,
                  },
                },
              })

              ramas.push({
                cite: hr?.cite,
                instancia: ramaExterna,
                proveido: '',
                color: coloresItem[i] || defaultColor,
                asunto: hr?.asunto,
              })
              i++
            })

            // ramas para la cabecera
            let ramasHeader = []

            for (const [index, item] of datosSeguimiento.entries()) {
              let colorItem = coloresItem[i] || defaultColor

              if (item.git === 'CREATE') {
                const r1 = crearRama(item, ramas, gitgraph, colorItem)
                ramas.push({
                  cite: item.hojaRuta.cite,
                  instancia: r1,
                  proveido: item.proveido,
                  color: coloresItem[i] || defaultColor,
                })
                ramasHeader.push({
                  cite: item.hojaRuta.cite,
                  color: coloresItem[i] || defaultColor,
                  proveido: datosSeguimiento[index + 1]?.proveido || '',
                })
                i++
                if (i > 12) i = 0
              }

              // Commit
              if (item.git === 'COMMIT') {
                let instLocal = buscarRama(item.hojaRuta.cite, ramas)
                if (instLocal?.instancia) {
                  instLocal?.instancia.commit({
                    subject: '',
                    dotText: `${item.estado === 'CERRADO' ? '🔒' : ''}`,
                    body: (
                      <ItemCompacto
                        datos={item}
                        color={instLocal.color}
                        verDetalle={async () => {
                          returnDetalle(item, instLocal?.color || '#123456')
                          setItemSeleccionado({
                            idHojaRuta: item.id || '',
                            color: instLocal.color || '',
                          })
                          await delay(300)
                        }}
                      />
                    ),
                    style: {
                      dot: {
                        color: instLocal.color,
                      },
                    },
                  })
                }
              }
              if (item.git === 'MERGE') {
                let instLocal = buscarRama(item.hojaRuta.cite, ramas)
                if (instLocal?.instancia) {
                  if (item.hojaRutaAgrupada) {
                    instLocal?.instancia.merge(
                      item.hojaRutaAgrupada.cite,
                      `Se agrupo con: ${item.hojaRutaAgrupada.cite}`
                    )
                  }
                }
              }
            }
          }}
        </Gitgraph>
      </Box>
    </Grid>
  )
}
export default GraficoGit
