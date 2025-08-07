import {
  Autocomplete,
  Box,
  TextField,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useState } from 'react'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { DestinatarioItem } from '@/types/hojaRutaTypes'
import { UsuarioCustomV2 } from '../etiquetaContenido/UsuarioCustomV2'
import { esDispositivoTactil } from '@/utils'

export type SelectOption = {
  value: string
  label: string
  caption?: string
  fotoPerfil?: string | null
  tipoParticipante?: string | null
  srcFoto?: string | null
  genero?: string | null
}

type Props = {
  id: string
  userList: DestinatarioItem[]
  value: DestinatarioItem[]
  disabled?: boolean
  onChange: (value: DestinatarioItem[]) => void
  multiple?: boolean
  readOnly?: boolean
  placeholder?: string
  unicoInput?: boolean
  error?: boolean
  disablePortal?: boolean
  ocultarFoto?: boolean
}

export const FormInputDestinatario = ({
  id,
  userList,
  value,
  disabled,
  onChange,
  multiple,
  readOnly,
  placeholder,
  unicoInput,
  error,
  disablePortal = true,
  ocultarFoto,
}: Props) => {
  const [itemSelected, setItemSelected] = useState<SelectOption | null>(null)

  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const items: SelectOption[] = userList.map((x) => ({
    caption: `${x.titulo}${x.cargoInterino ? ' (AI)' : ''}`,
    value: `${x.tipo}_${x.idTipo}_${x.idUsuario}`,
    tipoParticipante: x.tipo,
    fotoPerfil: x.fotoPerfil,
    srcFoto: x.srcFoto,
    genero: x.genero,
    label: x.nombre,
  }))

  const agregarUsuario = (option: SelectOption) => {
    const newUser = value ? [...value] : []
    const item = userList.find(
      (u) => `${u.tipo}_${u.idTipo}_${u.idUsuario}` === option.value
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

  const moverUsuarioArriba = (index: number) => {
    if (index === 0) return
    const newUserList = [...value]
    const temp = newUserList[index]
    newUserList[index] = newUserList[index - 1]
    newUserList[index - 1] = temp
    onChange(newUserList)
  }
  const moverUsuarioAbajo = (index: number) => {
    if (index === value.length - 1) return
    const newUserList = [...value]
    const temp = newUserList[index]
    newUserList[index] = newUserList[index + 1]
    newUserList[index + 1] = temp
    onChange(newUserList)
  }

  return (
    <>
      <Box
        minWidth={'190px'}
        sx={{ pointerEvents: disabled ? 'none' : undefined }}
      >
        {value?.map((userValue, index) => {
          const userKey = `${userValue.tipo}_${userValue.idTipo}_${userValue.idUsuario}`
          return (
            <Box
              key={userKey}
              display={'flex'}
              className="parentBox"
              sx={{
                pl: 1,
                pt: 1,
                '&:hover': {
                  cursor: 'pointer',
                  bgcolor: alpha(theme.palette.background.default, 0.6),
                  borderRadius: 2,
                },
              }}
            >
              <Box
                mb={1}
                display={'flex'}
                width={'100%'}
                maxWidth={'100%'}
                flexDirection={xs || sm ? 'column' : 'row'}
                justifyContent={'space-between'}
              >
                {ocultarFoto ? (
                  <Box
                    display={'flex'}
                    flexDirection={'column'}
                    alignItems={'start'}
                  >
                    <Typography variant="body1" color="primary">
                      {userValue.nombre}
                    </Typography>
                    <Typography variant="body2">
                      {userValue.titulo}
                      {userValue.cargoInterino ? ' (AI)' : ''}
                    </Typography>
                  </Box>
                ) : (
                  <UsuarioCustomV2
                    id={`user-selected-${userKey}`}
                    colorTitulo="primary.main"
                    fontWeightTitulo={450}
                    titulo={userValue.nombre}
                    titulo2={`${userValue.titulo}${userValue.cargoInterino ? ' (AI)' : ''}`}
                    genero={userValue.genero}
                    srcFotoPerfil={userValue.srcFoto}
                    tipoIcono={userValue.tipo}
                  />
                )}

                {!readOnly && (
                  <Box
                    visibility={esDispositivoTactil() ? 'visible' : 'hidden'}
                    justifyContent={sm || xs ? 'right' : 'center'}
                    className="referencedClass"
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {/*flechas*/}
                    {!unicoInput && (
                      <>
                        {index !== 0 ? (
                          <IconoTooltip
                            id={`mover-arriba-usuario-${index}`}
                            titulo={'Mover hacia arriba'}
                            color={'primary'}
                            fontSize="small"
                            placement="left"
                            disabled
                            iconButtonProps={{ size: 'small' }}
                            desactivado={disabled || index === 0}
                            accion={() => {
                              moverUsuarioArriba(index)
                            }}
                            icono={'arrow_upward'}
                            name={'Mover usuario hacia arriba'}
                          />
                        ) : (
                          <Box style={{ width: 28 }} />
                        )}
                        {index !== value.length - 1 ? (
                          <IconoTooltip
                            id={`mover-abajo-usuario-${index}`}
                            titulo={'Mover hacia abajo'}
                            color={'primary'}
                            fontSize="small"
                            placement="left"
                            disabled
                            iconButtonProps={{ size: 'small' }}
                            desactivado={disabled || index === value.length - 1}
                            accion={() => {
                              moverUsuarioAbajo(index)
                            }}
                            icono={'arrow_downward'}
                            name={'Mover usuario hacia abajo'}
                          />
                        ) : (
                          <Box style={{ width: 28.5 }} />
                        )}
                      </>
                    )}

                    {/* botón remover */}
                    <IconoTooltip
                      id={`remover-usuario-${index}`}
                      titulo={'Remover'}
                      color={'primary'}
                      fontSize="small"
                      placement="right"
                      iconButtonProps={{ size: 'small' }}
                      desactivado={disabled}
                      accion={() => {
                        removerUsuario(index)
                      }}
                      icono={'close'}
                      name={'Remover usuario'}
                    />
                  </Box>
                )}
              </Box>
              {<Box ml={1}></Box>}
            </Box>
          )
        })}
        {!readOnly && (!value || value.length === 0 || multiple) && (
          <Autocomplete
            id={id}
            disablePortal={disablePortal}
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
                  <Box display={'flex'} flexDirection={'column'} width={'100%'}>
                    <UsuarioCustomV2
                      id={option.value}
                      titulo={option.label}
                      titulo2={option.caption}
                      genero={option.genero}
                      srcFotoPerfil={option.srcFoto}
                      tipoIcono={option.tipoParticipante}
                    />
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
                error={error}
              />
            )}
            noOptionsText="No se encontraron usuarios disponibles"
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
