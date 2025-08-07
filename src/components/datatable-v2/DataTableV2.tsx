import React, {
  ReactElement,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react'
import { ActionBar } from './ActionBar'
import { DataTableHeader } from './DataTableHeader'
import { DataTableBody } from './DataTableBody'
import {
  DataTablePropsV2,
  DataTableRefPropsV2,
  Filters,
  UpdateParams,
} from './Types'
import { DataList } from './DataList'
import { DataTableFilters } from './DataTableFilters'
import {
  Box,
  LinearProgress,
  Paper,
  Table,
  TableContainer,
  TablePagination,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { DataCard } from './DataCard'

const tableParamsInitialize: UpdateParams<{}> = {
  rows: [],
  count: 0,
  rowsPerPage: 50,
  page: 1,
}

const DataTableComponent = (
  props: DataTablePropsV2,
  ref: React.Ref<DataTableRefPropsV2>
): ReactElement => {
  const {
    headers,
    showActionBar,
    showFilters,
    showRefresh,
    showSearch,
    hiddenPagination,
    refresh,
    rowStyles,
    onRowClick,
    onActionAddClick,
    collapsableComponent,
    mobileComponent,
    cardComponent,
  } = props
  const [tableParams, setTableParams] = useState<UpdateParams<{}>>(
    tableParamsInitialize
  )
  const {
    rows,
    count,
    rowsPerPage,
    page,
    order,
    orderBy,
    searchText,
    filters,
    data,
  } = tableParams
  const theme = useTheme()
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'))

  const [modoCardActivado, setModoCardActivado] = useState(true)
  const [filterOpen, setFilterOpen] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)

  const [currentFilters, setCurrentFilters] = useState<Filters | undefined>(
    filters
  )
  const [currentSearchtext, setCurrentSearchtext] = useState<
    string | undefined
  >(searchText)

  const actionBarEnable = typeof showActionBar === 'undefined' || showActionBar

  const handleChangePage = (event: unknown, newPage: number) => {
    const refreshParams = {
      rows,
      count,
      rowsPerPage,
      page: newPage + 1,
      order,
      orderBy,
      searchText,
      filters: currentFilters,
      data,
    }

    setLoading(true)
    refresh(refreshParams).then((result) => {
      setLoading(false)
      if (result) setTableParams(result)
    })
  }

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const refreshParams = {
      rows,
      count,
      rowsPerPage: Number(event.target.value),
      page: 1,
      order,
      orderBy,
      searchText: currentSearchtext,
      filters: filterOpen ? currentFilters : {},
      data,
    }

    setLoading(true)
    refresh(refreshParams).then((result) => {
      setLoading(false)
      if (result) setTableParams(result)
    })
  }

  const handleClickFilter = () => {
    setFilterOpen(!filterOpen)
  }

  const handleClickRefresh = () => {
    const refreshParams = {
      rows,
      count,
      rowsPerPage,
      page: 1,
      order,
      orderBy,
      searchText: currentSearchtext,
      filters: filterOpen ? currentFilters : {},
      data,
    }

    setLoading(true)
    refresh(refreshParams).then((result) => {
      setLoading(false)
      if (result) setTableParams(result)
    })
  }

  const handleChangeFilter = (newFilters: Filters) => {
    setCurrentFilters(newFilters)
  }

  const handleChangeOrder = (newOrder: 'asc' | 'desc', newOrderBy: string) => {
    const refreshParams = {
      rows,
      count,
      rowsPerPage,
      page: 1,
      order: newOrder,
      orderBy: newOrderBy,
      searchText: currentSearchtext,
      filters: filterOpen ? currentFilters : {},
      data,
    }

    setLoading(true)
    refresh(refreshParams).then((result) => {
      setLoading(false)
      if (result) setTableParams(result)
    })
  }

  const handleClickActionAdd = () => {
    if (onActionAddClick) {
      onActionAddClick()
    }
  }

  const handleClickSearch = () => {
    const refreshParams = {
      rows,
      count,
      rowsPerPage,
      page: 1,
      order,
      orderBy,
      searchText: currentSearchtext,
      filters: filterOpen ? currentFilters : {},
      data,
    }

    setLoading(true)
    refresh(refreshParams).then((result) => {
      setLoading(false)
      if (result) setTableParams(result)
    })
  }

  const handleClickCardMode = () => {
    setModoCardActivado(false)
  }

  const handleClickTableMode = () => {
    setModoCardActivado(true)
  }

  const handleChangeSearchText = (newSearchText: string) => {
    setCurrentSearchtext(newSearchText)
  }

  const refHandler: () => DataTableRefPropsV2 = () => ({
    handleUpdateTable: (params) => {
      const refreshParams = params || tableParams

      setLoading(true)
      refresh(refreshParams).then((result) => {
        setLoading(false)
        if (result) setTableParams(result)
      })
    },
    tableParams: tableParams,
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, refHandler, [tableParams])

  const actionBarHeight = actionBarEnable ? 70 : 0
  const paginationHeight = hiddenPagination ? 0 : 52
  const filterHeight = filterOpen ? 64 : 0
  const tableHeightStyle = `calc(100% - ${actionBarHeight + paginationHeight + filterHeight}px)`

  const renderTableData = () => {
    if (mobileComponent && isSmallScreen) {
      const dataList = (
        <DataList
          updateParams={tableParams}
          mobileComponent={mobileComponent}
          loading={loading}
        />
      )
      return (
        <Box
          sx={{
            overflowY: 'auto',
            transition: 'height .5s, marginTop .5s',
          }}
          style={{ height: tableHeightStyle }}
        >
          {dataList}
        </Box>
      )
    }

    if (cardComponent && modoCardActivado) {
      const dataCard = (
        <DataCard
          updateParams={tableParams}
          cardComponent={cardComponent}
          loading={loading}
        />
      )
      return (
        <Box
          sx={{
            overflowY: 'auto',
            transition: 'height .5s, marginTop .5s',
          }}
        >
          {dataCard}
        </Box>
      )
    }

    const table = (
      <Table stickyHeader>
        <DataTableHeader
          headers={headers}
          updateParams={tableParams}
          filterOpen={filterOpen}
          onFilterChange={handleChangeFilter}
          onOrderChange={handleChangeOrder}
        />
        <DataTableBody
          headers={headers}
          updateParams={tableParams}
          rowStyles={rowStyles}
          onRowClick={onRowClick}
          collapsableComponent={collapsableComponent}
          loading={loading}
        />
      </Table>
    )

    return (
      <>
        <DataTableFilters
          headers={headers}
          updateParams={tableParams}
          filterOpen={filterOpen}
          onFilterChange={handleChangeFilter}
          onOrderChange={handleChangeOrder}
        />
        <TableContainer
          sx={{
            overflowY: 'auto',
            transition: 'height .5s, marginTop .5s',
          }}
          style={{ height: tableHeightStyle }}
        >
          {table}
        </TableContainer>
      </>
    )
  }

  return (
    <Paper
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
      }}
      variant="outlined"
      square
    >
      {actionBarEnable && (
        <ActionBar
          loading={loading}
          onFilterClick={
            isSmallScreen ||
            (typeof showFilters !== 'undefined' && !showFilters)
              ? undefined
              : handleClickFilter
          }
          onResfreshClick={
            typeof showRefresh !== 'undefined' && !showRefresh
              ? undefined
              : handleClickRefresh
          }
          onSearchClick={
            typeof showSearch !== 'undefined' && !showSearch
              ? undefined
              : handleClickSearch
          }
          onCardModeClick={
            cardComponent && !modoCardActivado ? undefined : handleClickCardMode
          }
          onTableModeClick={
            cardComponent && modoCardActivado ? undefined : handleClickTableMode
          }
          onSearchTextChange={handleChangeSearchText}
          onActionAddClick={onActionAddClick ? handleClickActionAdd : undefined}
          updateParams={tableParams}
          headers={headers}
        />
      )}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          zIndex: 9,
        }}
      >
        {loading && !actionBarEnable && (
          <LinearProgress
            color="secondary"
            variant="indeterminate"
            sx={{
              height: '4px',
              background: '#e0e0e0',
            }}
          />
        )}
      </Box>
      {renderTableData()}
      {!hiddenPagination && (
        <Box
          sx={{
            height: '52px',
            overflowX: 'auto',
            overflowY: 'hidden',
          }}
        >
          <TablePagination
            sx={{
              overflow: 'unset',
            }}
            component={'div'}
            count={count}
            onPageChange={handleChangePage}
            page={page - 1}
            rowsPerPage={rowsPerPage}
            rowsPerPageOptions={[50, 100, 250]}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Box>
      )}
    </Paper>
  )
}

export const DataTableV2 = forwardRef(DataTableComponent)
