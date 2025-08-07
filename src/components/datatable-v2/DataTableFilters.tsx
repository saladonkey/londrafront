import React, { ReactElement, useEffect, useState } from 'react'
import { DataTableHeaderProps, Filters } from './Types'
import { SelectFilter } from './filters/SelectFilter'
import { TextFilter } from './filters/TextFilter'
import { Box, useTheme } from '@mui/material'

export const DataTableFilters = (props: DataTableHeaderProps): ReactElement => {
  const { headers, updateParams, filterOpen, onFilterChange } = props
  const theme = useTheme()

  const [stateFilters, setStateFilters] = useState<Filters>(
    updateParams.filters || {}
  )

  const handleChangeFilterSelect = (name: string, value: string | number) => {
    const newFilters = { ...stateFilters, [name]: value }
    Object.keys(newFilters).forEach(
      (key) => newFilters[key] === '' && delete newFilters[key]
    )
    setStateFilters(newFilters)
    onFilterChange(newFilters)
  }

  useEffect(() => {
    setStateFilters(updateParams.filters || {})
  }, [updateParams.filters])

  const renderFilterRow = (): ReactElement => {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'left',
          height: filterOpen ? '80px' : theme.spacing(0),
          alignItems: 'center',
          overflow: 'hidden',
          transition: 'height .5s, marginTop .5s',
        }}
      >
        {headers.map((column, columnIndex) => {
          if (column.filter && column.filter.type === 'text') {
            return (
              <Box
                key={columnIndex}
                sx={{ minWidth: '120px', margin: theme.spacing(0, 2) }}
              >
                <TextFilter
                  name={column.id as string}
                  label={column.label}
                  onChange={handleChangeFilterSelect}
                  value={
                    stateFilters
                      ? (stateFilters[String(column.id)] as string)
                      : ''
                  }
                />
              </Box>
            )
          }
          if (column.filter && column.filter.type === 'select') {
            return (
              <Box
                key={columnIndex}
                sx={{ minWidth: '120px', margin: theme.spacing(0, 2) }}
              >
                <SelectFilter
                  name={column.id as string}
                  label={column.label}
                  options={column.filter.options || []}
                  onChange={handleChangeFilterSelect}
                  value={
                    stateFilters
                      ? (stateFilters[String(column.id)] as string)
                      : ''
                  }
                />
              </Box>
            )
          }
          return <Box key={columnIndex}></Box>
        })}
      </Box>
    )
  }

  return renderFilterRow()
}
