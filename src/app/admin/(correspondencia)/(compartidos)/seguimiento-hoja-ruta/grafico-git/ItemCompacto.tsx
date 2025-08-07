import { Box, Card, Typography, useMediaQuery, useTheme } from '@mui/material'
import {
  documentoItem,
  itemSeguimientoHojaRuta,
} from '@/types/seguimientoHojaRutaType'
import { obtenerFecha } from '@/utils/fechas'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
interface itemCompactoProps {
  datos: itemSeguimientoHojaRuta
  color: string
  asunto?: string
  verDetalle: (documentos: documentoItem[]) => void
}

export const ItemCompacto = ({
  datos,
  color,
  verDetalle,
}: itemCompactoProps) => {
  const verDetalleHojaRuta = (documentos: documentoItem[]) => {
    verDetalle(documentos)
  }
  const theme = useTheme()
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  //color inicial de baground del card
  const colorInicial = `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.05)`

  //al seleccionar o hacer click a un card
  const handleClick = () => {
    verDetalleHojaRuta(datos?.documentos)
  }
  // verifica si el navegador es Safari

  return (
    <Box sx={{ p: '0px 0px 10px 10px' }}>
      <Card
        id={`item-compacto-${datos.id}`}
        //elevation={5}
        variant="elevation"
        sx={{
          padding: '5px',
          zIndex: '9999 !important',
          margin: '0rem',
          maxWidth: xs ? '270px' : '320px',
          cursor: 'pointer',
          mt: '-13px',
          mb: '-10px',
          borderRadius: '0px 15px 15px 15px',
          border: `1px solid ${color}`,
          borderColor: color,
          borderTop: `7px solid ${color}`,
          background: colorInicial,
          transition: 'transform 0.3s ease-in-out, background-color 1s ease',
          boxShadow: '3px 3px 10px rgba(0, 0, 0, 0.3)',
        }}
        onClick={handleClick}
        onTouchStart={handleClick}
      >
        <UsuarioCustomV2
          tipoIcono={datos.tipoParticipante}
          colorTitulo2="inherit"
          colorTitulo="inherit"
          titulo={datos.nombre}
          titulo2={datos.titulo}
          genero={datos.genero || undefined}
          id={datos.id || 'src-foto'}
          srcFotoPerfil={datos.srcFoto}
        />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {datos.tieneAgrupaciones && (
            <IconoTooltip
              id={'mostrar-estado-regional'}
              titulo={'Se agruparon hojas de ruta'}
              color={'primary'}
              accion={() => {}}
              desactivado={false}
              icono={'bookmark'}
              name={'Se agruparon hojas de ruta'}
            />
          )}
          <Box
            justifyContent={
              datos.estado === 'CERRADO' ? 'space-between' : 'flex-end'
            }
            sx={{ display: 'flex', width: '100%' }}
          >
            {datos?.estado === 'CERRADO' && (
              <Box
                sx={{
                  background: color,
                  width: '80px',
                  textAlign: 'center',
                  borderRadius: '7px',
                  padding: '1px 3px',
                  fontSize: '10px',
                  fontWeight: '600',
                  fontFamily: 'system-ui, serif',
                  color: '#fff',
                  border: `1px solid #fff`,
                }}
              >
                CERRADO
              </Box>
            )}
            <Typography
              sx={{
                m: '2px',
                fontSize: '10px',
                transition: 'color 1s ease',
              }}
              noWrap
            >
              {datos.fechaRecepcion &&
                obtenerFecha(
                  datos.fechaRecepcion,
                  'D [de] MMMM [de] YYYY [a las] HH:mm'
                )}
            </Typography>
          </Box>
        </Box>
      </Card>
    </Box>
  )
}

export default ItemCompacto
