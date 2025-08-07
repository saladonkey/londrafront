import { Box, Typography, useTheme } from '@mui/material'
import { Constantes } from '@/config/Constantes'
import { Icono } from '../Icono'
import { TooltipCustom } from '../tooltip/TooltipCustom'

type Props = {
  id: string
  cite: string
  asunto?: string
}

export const CiteDocumento = ({ id, cite, asunto }: Props) => {
  const theme = useTheme()
  const esCiteExterno = id.startsWith('plantillas')
  const queryCite = esCiteExterno ? `?citeExterno=${cite}` : ''
  return (
    <Box display={'flex'}>
      <Box
        display={'flex'}
        overflow={'hidden'}
        sx={{
          color: theme.palette.text.primary,
          ':hover': { textDecoration: 'underline' },
        }}
      >
        <Icono color="inherit">arrow_right</Icono>
        <Box display={'flex'} overflow={'hidden'}>
          {asunto ? (
            <TooltipCustom title={asunto}>
              <Typography
                color={'inherit'}
                noWrap
                sx={{ textDecoration: 'none' }}
                component={'a'}
                href={
                  esCiteExterno
                    ? `${Constantes.frontendUrl}admin/documentos-externos/${id}${queryCite}`
                    : `${Constantes.frontendUrl}admin/documentos/${id}`
                }
                target="_blank"
              >
                {cite}
              </Typography>
            </TooltipCustom>
          ) : (
            <Typography
              color={'inherit'}
              noWrap
              sx={{ textDecoration: 'none' }}
              component={'a'}
              href={
                esCiteExterno
                  ? `${Constantes.frontendUrl}admin/documentos-externos/${id}${queryCite}`
                  : `${Constantes.frontendUrl}admin/documentos/${id}`
              }
              target="_blank"
            >
              {cite}
            </Typography>
          )}
        </Box>
        <Box
          ml={1}
          sx={{ cursor: 'pointer' }}
          onClick={() => {
            window.open(
              esCiteExterno
                ? `${Constantes.frontendUrl}admin/documentos-externos/${id}${queryCite}`
                : `${Constantes.frontendUrl}admin/documentos/${id}`
            )
          }}
        >
          <Icono fontSize="small" color="inherit">
            open_in_new
          </Icono>
        </Box>
      </Box>
    </Box>
  )
}
