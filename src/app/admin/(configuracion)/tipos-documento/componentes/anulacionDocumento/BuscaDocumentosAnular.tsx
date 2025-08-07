import * as React from 'react'
import { useTheme, styled } from '@mui/material/styles'
import Popper from '@mui/material/Popper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import CloseIcon from '@mui/icons-material/Close'
import DoneIcon from '@mui/icons-material/Done'
import Autocomplete, {
  AutocompleteCloseReason,
  autocompleteClasses,
} from '@mui/material/Autocomplete'
import InputBase from '@mui/material/InputBase'
import Box from '@mui/material/Box'
import { useDebouncedCallback } from 'use-debounce'
import { useSession } from '@/hooks'
import { AnulacionDocItemType } from './types'
import { Constantes } from '@/config/Constantes'
import { Fragment } from 'react'

interface PopperComponentProps {
  anchorEl?: any
  disablePortal?: boolean
  open: boolean
}

const StyledAutocompletePopper = styled('div')(({ theme }) => ({
  [`& .${autocompleteClasses.paper}`]: {
    boxShadow: 'none',
    margin: 0,
    color: 'inherit',
    fontSize: 13,
  },
  [`& .${autocompleteClasses.listbox}`]: {
    backgroundColor: theme.palette.mode === 'light' ? '#fff' : '#1c2128',
    padding: 0,
    [`& .${autocompleteClasses.option}`]: {
      minHeight: 'auto',
      alignItems: 'flex-start',
      padding: 8,
      borderBottom: `1px solid  ${
        theme.palette.mode === 'light' ? ' #eaecef' : '#30363d'
      }`,
      '&[aria-selected="true"]': {
        backgroundColor: 'transparent',
      },
      [`&.${autocompleteClasses.focused}, &.${autocompleteClasses.focused}[aria-selected="true"]`]:
        {
          backgroundColor: theme.palette.action.hover,
        },
    },
  },
  [`&.${autocompleteClasses.popperDisablePortal}`]: {
    position: 'relative',
  },
}))

function PopperComponent(props: PopperComponentProps) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { disablePortal, anchorEl, open, ...other } = props
  return <StyledAutocompletePopper {...other} />
}

const StyledPopper = styled(Popper)(({ theme }) => ({
  border: `1px solid ${theme.palette.mode === 'light' ? '#e1e4e8' : '#30363d'}`,
  boxShadow: `0 8px 24px ${
    theme.palette.mode === 'light' ? 'rgba(149, 157, 165, 0.2)' : 'rgb(1, 4, 9)'
  }`,
  borderRadius: 6,
  width: 300,
  zIndex: theme.zIndex.modal,
  fontSize: 13,
  color: theme.palette.mode === 'light' ? '#24292e' : '#c9d1d9',
  backgroundColor: theme.palette.mode === 'light' ? '#fff' : '#1c2128',
}))

const StyledInput = styled(InputBase)(({ theme }) => ({
  padding: 10,
  width: '100%',
  borderBottom: `1px solid ${
    theme.palette.mode === 'light' ? '#eaecef' : '#30363d'
  }`,
}))

export type BuscaDocAnularOpciones = {
  onClose: (marcados: AnulacionDocItemType[]) => void
  marcados?: AnulacionDocItemType[]
}

export type BuscaDocAnularRef = {
  abrirSelector: (
    event: React.MouseEvent<HTMLElement>,
    opciones?: BuscaDocAnularOpciones
  ) => void
}

type ParamResponse = {
  filas: Array<AnulacionDocItemType>
  total: number
}

type Props = {
  multiple: boolean
}

function BuscaDocAnular(
  { multiple }: Props,
  ref: React.Ref<BuscaDocAnularRef>
) {
  const { sesionPeticionDatos } = useSession()
  const [opciones, setOpciones] = React.useState<BuscaDocAnularOpciones>()
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)
  const [value, setValue] = React.useState<AnulacionDocItemType[]>([])
  const [pendingValue, setPendingValue] = React.useState<
    AnulacionDocItemType[]
  >([])
  const [todosItems, setTodosItems] = React.useState<AnulacionDocItemType[]>([])
  const theme = useTheme()

  const handleClick = (
    event: React.MouseEvent<HTMLElement>,
    initialValue: AnulacionDocItemType[]
  ) => {
    setPendingValue(initialValue)
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setValue(pendingValue)
    if (anchorEl) {
      anchorEl.focus()
    }
    setAnchorEl(null)
    if (opciones?.onClose) {
      opciones.onClose(pendingValue)
    }
  }

  const peticionBuscarOpciones = async (filtro: string) => {
    const { esCorrecto, datos } = await sesionPeticionDatos<ParamResponse>({
      url: `${Constantes.baseUrl}/componentes/anulacion-documento/documentos`,
      params: { filtro: filtro || undefined },
    })
    if (!esCorrecto || !datos) return
    const nuevosIds = datos.filas.map((x) => x.idDocumento)
    const nuevosItems: AnulacionDocItemType[] = datos.filas.concat(
      value.filter((m) => !nuevosIds.includes(m.idDocumento))
    )
    setTodosItems(nuevosItems)
  }

  const debouncedInputChange = useDebouncedCallback(
    (filtroBusqueda: string) => {
      if (filtroBusqueda) peticionBuscarOpciones(filtroBusqueda)
    },
    1000
  )

  const open = Boolean(anchorEl)
  const id = open ? 'github-label' : undefined

  const refHandler: () => BuscaDocAnularRef = () => ({
    abrirSelector: (event, opciones) => {
      setOpciones(opciones)
      setTodosItems(opciones?.marcados || [])
      handleClick(event, opciones?.marcados || [])
    },
  })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  React.useImperativeHandle(ref, refHandler, [])

  return (
    <React.Fragment>
      <StyledPopper
        id={id}
        open={open}
        anchorEl={anchorEl}
        placement="bottom-start"
      >
        <ClickAwayListener onClickAway={handleClose}>
          <div>
            <Autocomplete
              open
              multiple
              // cuando no haya items ponemos un mensaje
              onClose={(
                event: React.ChangeEvent<{}>,
                reason: AutocompleteCloseReason
              ) => {
                if (reason === 'escape') {
                  handleClose()
                }
              }}
              value={pendingValue}
              onChange={(event, newValue, reason) => {
                if (
                  event.type === 'keydown' &&
                  ((event as React.KeyboardEvent).key === 'Backspace' ||
                    (event as React.KeyboardEvent).key === 'Delete') &&
                  reason === 'removeOption'
                ) {
                  return
                }
                if (pendingValue.length > 0 && !multiple) {
                  const newPendingItemValue = newValue[newValue.length - 1]
                  setPendingValue(
                    newPendingItemValue ? [newPendingItemValue] : []
                  )
                  return
                }
                setPendingValue(newValue)
              }}
              disableCloseOnSelect
              PopperComponent={PopperComponent}
              renderTags={() => null}
              noOptionsText="Sin resultados"
              renderOption={(props, option, { selected }) => (
                <li {...props} key={option.idDocumento}>
                  <Fragment>
                    <Box
                      key={option.idDocumento}
                      component={DoneIcon}
                      sx={{ width: 17, height: 17, mr: '5px', ml: '-2px' }}
                      style={{
                        visibility: selected ? 'visible' : 'hidden',
                      }}
                    />
                    <Box
                      component="span"
                      sx={{
                        width: 14,
                        height: 14,
                        flexShrink: 0,
                        borderRadius: '3px',
                        mr: 1,
                        mt: '2px',
                      }}
                    />
                    <Box
                      sx={{
                        flexGrow: 1,
                        '& span': {
                          color:
                            theme.palette.mode === 'light'
                              ? '#586069'
                              : '#8b949e',
                        },
                      }}
                    >
                      {option.cite}
                    </Box>
                    <Box
                      component={CloseIcon}
                      sx={{ opacity: 0.6, width: 18, height: 18 }}
                      style={{
                        visibility: selected ? 'visible' : 'hidden',
                      }}
                    />
                  </Fragment>
                </li>
              )}
              isOptionEqualToValue={(option, value) =>
                option.idDocumento === value?.idDocumento
              }
              options={[...todosItems].sort((a, b) => {
                let ai = value.indexOf(a)
                ai = ai === -1 ? value.length + todosItems.indexOf(a) : ai
                let bi = value.indexOf(b)
                bi = bi === -1 ? value.length + todosItems.indexOf(b) : bi
                return ai - bi
              })}
              getOptionLabel={(option) => option.cite}
              renderInput={(params) => (
                <StyledInput
                  ref={params.InputProps.ref}
                  inputProps={params.inputProps}
                  autoFocus
                  placeholder="Buscar por CITE"
                />
              )}
              onInputChange={(event, value) => {
                debouncedInputChange(value)
              }}
            />
          </div>
        </ClickAwayListener>
      </StyledPopper>
    </React.Fragment>
  )
}

export default React.forwardRef(BuscaDocAnular)

export interface LabelType {
  name: string
  color: string
  description?: string
}
