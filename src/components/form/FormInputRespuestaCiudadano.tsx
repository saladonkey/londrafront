import { Autocomplete, Box, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { IconoTooltip } from '@/components/botones/IconoTooltip'

export type RespuestaCiudadanoItem = {
  idUsuario: string
  idTipoParticipante: string
  nombre: string
  titulo: string
  tipoParticipante: string
  idSolicitud: string
  citeHojaRuta: string
}

export type SelectOption = {
  value: string
  label: string
  caption?: string
}

type Props = {
  id: string
  userList: RespuestaCiudadanoItem[]
  value: RespuestaCiudadanoItem[]
  disabled?: boolean
  onChange: (value: RespuestaCiudadanoItem[]) => void
  multiple?: boolean
  readOnly?: boolean
  placeholder?: string
}

export const FormInputRespuestaCiudadano = ({
  id,
  userList,
  value,
  disabled,
  onChange,
  multiple,
  readOnly,
  placeholder,
}: Props) => {
  const [itemSelected, setItemSelected] = useState<SelectOption | null>(null)

  const items: SelectOption[] = userList.map((x) => ({
    value: `${x.idUsuario}-${x.citeHojaRuta}`,
    label: x.nombre,
    caption: `${x.titulo}`,
  }))

  const agregarUsuario = (option: SelectOption) => {
    const newUser = value ? [...value] : []
    const item = userList.find(
      (u) => `${u.idUsuario}-${u.citeHojaRuta}` === option.value
    )
    if (!item) return
    newUser.push(item)
    onChange(newUser)
    setItemSelected(null)
  }

  const removerUsuario = (index: number) => {
    const newUser = value.filter((user, userIndex) => userIndex !== index)
    onChange(newUser)
  }

  return (
    <>
      <Box minWidth={'220px'}>
        {value?.map((userValue, index) => {
          const userKey = `${userValue.idUsuario}-${userValue.citeHojaRuta}`
          return (
            <Box key={userKey} display={'flex'}>
              <Box mb={1}>
                <Box display={'flex'} alignItems={'center'}>
                  <Typography variant="body1" color="primary">
                    {userValue.nombre}
                  </Typography>
                  {!readOnly && (
                    <IconoTooltip
                      id={`remover-ciudadano-${index}`}
                      titulo={'Remover destinatario'}
                      color={'primary'}
                      desactivado={disabled}
                      fontSize="small"
                      placement="top"
                      iconButtonProps={{ size: 'small' }}
                      accion={() => {
                        removerUsuario(index)
                      }}
                      icono={'close'}
                      name={'Remover ciudadano'}
                    />
                  )}
                </Box>
                <Typography variant="body2">{userValue.titulo}</Typography>
                <Typography variant="body1">Presente.-</Typography>
              </Box>
              {<Box ml={1}></Box>}
            </Box>
          )
        })}
        {!readOnly && (!value || value.length === 0 || multiple) && (
          <Autocomplete
            id={id}
            disablePortal
            options={items}
            disabled={disabled}
            value={itemSelected}
            getOptionLabel={(option: SelectOption) => {
              return option.caption
                ? `${option.label} - ${option.caption}`
                : `${option.label}`
            }}
            isOptionEqualToValue={(option, value) => {
              return option.value === value.value
            }}
            renderOption={(props, option) => {
              return (
                <li {...props} key={option.value}>
                  <Box
                    key={option.value}
                    display={'flex'}
                    flexDirection={'column'}
                    width={'100%'}
                  >
                    <Typography noWrap>{option.label}</Typography>
                    <Typography variant="caption" noWrap>
                      {option.caption}
                    </Typography>
                    <Typography variant="caption" noWrap>
                      Hoja de ruta: {option.value.split('-')[1]}
                    </Typography>
                  </Box>
                </li>
              )
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                fullWidth
                variant="standard"
                placeholder={placeholder}
              />
            )}
            noOptionsText="No se encontraron ciudadanos disponibles"
            onChange={(event, item) => {
              if (item) agregarUsuario(item)
            }}
            blurOnSelect
          />
        )}
      </Box>
    </>
  )
}
