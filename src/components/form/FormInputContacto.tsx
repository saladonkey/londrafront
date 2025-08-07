import { Autocomplete, Box, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { TextoTruncado } from '../etiquetaContenido/TextoTruncado'

export type ContactoItem = {
  id: string
  nombre: string
  nombreEntidad: string
  cargo: string
  direccion: string
  tipo: string
}

export type SelectOption = {
  value: string
  label: string
  caption?: string
  entidad?: string
  tipo?: string
}

type Props = {
  id: string
  userList: ContactoItem[]
  value: ContactoItem[]
  disabled?: boolean
  onChange: (value: ContactoItem[]) => void
  multiple?: boolean
  readOnly?: boolean
  placeholder?: string
}

export const FormInputContacto = ({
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
    value: `${x.id}`,
    label: x.nombre,
    caption: `${x.cargo || ''}`,
    entidad: `${x.nombreEntidad || ''}`,
  }))

  const agregarUsuario = (option: SelectOption) => {
    const newUser = value ? [...value] : []
    const item = userList.find((u) => `${u.id}` === option.value)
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
          const userKey = `${userValue.id}`
          return (
            <Box key={userKey} display={'flex'}>
              <Box mb={1}>
                <Box display={'flex'} alignItems={'center'}>
                  <Typography variant="body1" color="primary">
                    {userValue.nombre}
                  </Typography>
                  {!readOnly && (
                    <Box sx={{ ml: 1 }}>
                      <IconoTooltip
                        id={`remover-contacto-${index}`}
                        titulo={'Remover'}
                        color={'primary'}
                        desactivado={disabled}
                        fontSize="small"
                        placement="top"
                        iconButtonProps={{ size: 'small' }}
                        accion={() => {
                          removerUsuario(index)
                        }}
                        icono={'close'}
                        name={'Remover contacto'}
                      />
                    </Box>
                  )}
                </Box>
                <Typography variant="body2">{userValue.cargo}</Typography>
                <Typography variant="body2">
                  {userValue.nombreEntidad}
                </Typography>
                <Typography variant="caption">{userValue.direccion}</Typography>
                <Typography variant="body1" sx={{ mt: '7px' }}>
                  Presente.-
                </Typography>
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
                <li {...props}>
                  <Box
                    display={'flex'}
                    flexDirection={'column'}
                    width={'100%'}
                    sx={{ justifyContent: 'center' }}
                  >
                    <Typography color={'primary.main'} noWrap>
                      {option.label}
                    </Typography>

                    {option.caption && (
                      <Typography variant={'body2'} noWrap>
                        {option.caption}
                      </Typography>
                    )}

                    {option.entidad && (
                      <TextoTruncado
                        text={option.entidad}
                        variant={'caption'}
                        color={'text.secondary'}
                        icono={'apartment'}
                        contenidoLineas={1}
                        flexDirectionColum={true}
                        iconoTooltip={'apartment'}
                        label={'Entidad'}
                      />
                    )}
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
            noOptionsText="No se encontraron contactos disponibles"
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
