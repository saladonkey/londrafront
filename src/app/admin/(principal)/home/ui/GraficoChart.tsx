'use client'
import { useThemeContext } from '@/themes/ThemeRegistry'
import { useTheme, alpha, Box, useMediaQuery } from '@mui/material'
import * as React from 'react'

import dynamic from 'next/dynamic'
const ApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })

export type PropsGraficoCharts = {
  type: 'area' | 'bar' | 'line' | 'radialBar'
  graficoSeries: ApexAxisChartSeries | ApexNonAxisChartSeries
  titulo: {
    aling: 'left' | 'center' | 'right'
    texto: string
    textoMinimizado: string
  }
  categorias?: string[] // ['ENERO', 'FEBRERO']
  labels?: string[]
}

export default function GraficoChart({
  type,
  graficoSeries,
  titulo,
  categorias,
  labels,
}: PropsGraficoCharts) {
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  const sm = useMediaQuery(theme.breakpoints.down('sm'))
  const md = useMediaQuery(theme.breakpoints.down('md'))
  const { themeMode } = useThemeContext()

  const graficoOpciones: ApexCharts.ApexOptions = {
    chart: {
      type: type,
      height: 350,
      foreColor: themeMode === 'dark' ? 'white' : 'black',
      fontFamily: 'inherit',
      toolbar: {
        show: false,
      },
    },
    title: {
      text: xs ? titulo.textoMinimizado : titulo.texto,
      align: titulo.aling,
      margin: 10,
      offsetX: 0,
      offsetY: 0,
      floating: false,
      style: {
        fontSize: '14px',
        fontWeight: 'normal',
        color: theme.palette.text.primary,
      },
    },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '55%',
      },
    },
    dataLabels: {
      enabled: false,
    },
    stroke: {
      show: true,
      width: 2,
      colors: ['transparent'],
    },
    grid: {
      borderColor: alpha(theme.palette.divider, 0.1),
    },
    xaxis: {
      ...(categorias && categorias?.length > 1 && { categories: categorias }),
      axisBorder: {
        color: 'transparent',
      },
      axisTicks: {
        color: 'transparent',
      },
      labels: {
        rotate: xs || sm ? -45 : md ? -30 : 0,
        rotateAlways: xs || sm || md,
      },
    },
    yaxis: {
      labels: {
        formatter: (val) => {
          if (val % 1 === 0) {
            return Math.round(val).toString()
          } else {
            return ''
          }
        },
      },
    },
    tooltip: {
      theme: themeMode,
    },
    fill: {
      opacity: 1,
    },
    colors: graficoSeries.map((_, index) => {
      const valor = graficoSeries.length < 3 ? 0.3 : 0.1
      return alpha(theme.palette.primary.main, 0.9 - index * valor)
    }),
    ...(labels && {
      labels: labels,
    }),
  }

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 4,
        boxShadow: `0 2px 4px ${
          theme.palette.mode === 'dark'
            ? alpha('#000000', 0.5)
            : alpha('#000000', 0.2)
        }`,
        overflow: 'hidden',
        backgroundColor: theme.palette.background.paper,
        padding: 2,
        minHeight: 335,
      }}
    >
      <ApexChart
        options={graficoOpciones}
        series={graficoSeries}
        type={type}
        width={'100%'}
        height={335}
      />
    </Box>
  )
}
