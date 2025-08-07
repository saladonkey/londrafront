import {
  alpha,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Divider,
  Grid,
  Theme,
  Typography,
} from '@mui/material'
import { DocHRcompartidosType } from '../types/documentosCompartidosType'
import { CiteCustom } from '@/components/cite/CiteCustom'
import { AccionItem } from '@/types/hojaRutaTypes'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import { SelectorEstados } from '@/components/estados/SelectorEstado'
import { formatearFecha } from '@/utils/fechas'
import { GrupoAcciones } from '@/components/botones/GrupoAcciones'
import { TooltipOverflow } from '@/components/tooltip/TooltipOverflow'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
import { boxShadowCustom } from '@/components/botones/BotonCardConEstilo'

const TAB_BANDEJA_DOCUMENTOS = 0
const TAB_BANDEJA_HOJAS_RUTA = 1

type Props = {
  tabBandeja: number
  xs?: boolean
  theme: Theme
  data: DocHRcompartidosType
  loading?: boolean
  acciones: AccionItem[]
}
export const ModoCardCompartido = ({
  xs,
  data,
  theme,
  loading,
  tabBandeja,
  acciones = [],
}: Props) => {
  if (tabBandeja === TAB_BANDEJA_DOCUMENTOS) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          p: 1,
          aspectRatio: xs ? {} : '4 / 5',
        }}
      >
        <Card
          sx={{
            borderRadius: 0,
            width: xs ? '250px' : '100%',
            height: xs ? '310px' : '100%',
            boxShadow: boxShadowCustom(theme, 0.3),
            '&:hover': {
              boxShadow: `0px 4px 20px ${alpha(theme.palette.primary.main, 0.5)}`,
            },
            overflow: 'inherit',
          }}
        >
          <CardContent sx={{ m: 0, p: 0, height: '100%' }}>
            <Box
              height={'100%'}
              display={'flex'}
              flexDirection={'column'}
              justifyContent={'space-between'}
              sx={{
                border: `solid ${theme.palette.divider} 1px`,
                transition: 'all .5s ease',
              }}
            >
              <Box
                sx={{
                  transition: 'all .5s ease',
                  '&:hover .icono-copiar': { visibility: 'visible' },
                }}
                width={'100%'}
                height={'24px'}
                display={'flex'}
                alignItems={'center'}
                px={1}
              >
                <CiteCustom
                  maxWidth="100%"
                  tipo={'hojaRuta'}
                  cite={data.cite}
                  tieneBorde={false}
                  tipoCopia={'icono'}
                  color={'text.primary'}
                  textVariant={'subtitle2'}
                />
              </Box>

              <Divider
                sx={{
                  transition: 'all .5s ease',
                }}
              />

              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'start',
                  borderRadius: '5px',
                  '&:hover': {
                    cursor: 'pointer',
                    bgcolor: alpha(theme.palette.divider, 0.05),
                  },
                }}
              >
                <TextoTruncado
                  contenidoLineas={4}
                  text={data.asunto || ''}
                  textAlign="center"
                  label={'asunto'}
                />
              </Box>

              <Box
                sx={{
                  mt: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box px={2}>
                  <Typography variant={'caption'}>Compartido por</Typography>
                  <UsuarioCustomV2
                    id={data.compartidoPor.idUsuario}
                    titulo={data.compartidoPor.nombre}
                    titulo2={data.compartidoPor.cargo}
                    genero={data.compartidoPor.genero}
                    srcFotoPerfil={data.compartidoPor.srcFoto}
                  />
                </Box>

                <Box ml={'auto'} p={1}>
                  <TextoTruncado
                    text={
                      data.fechaCreacion
                        ? formatearFecha(data.fechaCreacion, 'DD/MM/YYYY')
                        : 'Indefinido'
                    }
                    variant={'caption'}
                    color={'text.secondary'}
                    contenidoLineas={1}
                    iconoTooltip={'event'}
                    label={'Fecha creación'}
                    textoTooltip={
                      data.fechaCreacion
                        ? formatearFecha(data.fechaCreacion)
                        : 'Indefinido'
                    }
                    mostrarSiempreTooltip={true}
                  />
                </Box>

                <Box
                  sx={{
                    marginTop: 'auto',
                    borderTop: `solid ${theme.palette.divider} 1px`,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Box mr="auto" pl={0.5}>
                    <SelectorEstados estadoActual={data.estado} />
                  </Box>
                  <Box
                    sx={{
                      height: '100%',
                      width: '70px',
                      display: 'flex',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                    }}
                  >
                    {acciones && acciones.length > 0 && (
                      <Box>
                        <GrupoAcciones
                          name={data.id}
                          acciones={acciones}
                          loading={loading}
                        />
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            </Box>
          </CardContent>
          <CardActionArea />
        </Card>
      </Box>
    )
  }

  if (tabBandeja === TAB_BANDEJA_HOJAS_RUTA) {
    return (
      <Grid
        container
        sx={{
          padding: '5px',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '180px',
          '&:hover .row-actions': {
            visibility: 'inherit',
          },
        }}
      >
        <Grid
          container
          sx={{
            display: 'flex',
            flexDirection: 'row',
            p: '0px',
            m: '0px',
          }}
        >
          <Box
            sx={{
              // color: theme.palette.primary.light,
              background: theme.palette.background.paper,
              pt: '2px',
              pb: '2px',
              pl: '5px',
              borderTopLeftRadius: '5px',
              borderTopRightRadius: '20px 5px',
              alignItems: 'center',
              width: '60%',
              display: 'flex',
            }}
          >
            <Box
              sx={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'row',
                width: 'fit-content',
                maxWidth: '100%',
                minWidth: '30px',
                alignItems: 'center',
                p: 0,
                m: 0,
              }}
            >
              <CiteCustom
                maxWidth="100%"
                tipo={'hojaRuta'}
                cite={data.cite}
                tieneBorde={false}
                tipoCopia={'icono'}
                color={'text.primary'}
                textVariant={'subtitle2'}
              />
            </Box>
          </Box>

          <Box
            sx={{
              background: theme.palette.background.paper,
              color: 'white',
              //maxWidth: '20%',
              minWidth: '30px',
              mt: '3px',
              ml: '-1px',
              pb: '10px',
              mb: '-5px',
              mr: '10px',
              clipPath: 'polygon(0 0, 0 0, 100% 100%, 80% 100%, 0% 100%)',
            }}
          ></Box>
        </Grid>
        <Grid
          container
          sx={{
            p: '5px 5px 0px 5px',
            position: 'relative',
            borderRadius: '0px 10px 10px 10px',
            backgroundColor: theme.palette.background.paper,
            boxShadow: boxShadowCustom(theme, 0.3),
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Grid
            container
            sx={{
              textAlign: 'center',
              p: '0px 3px 3px 3px',
              justifyContent: 'space-between',
            }}
            onClick={(event) => {
              event.stopPropagation()
            }}
          >
            <TooltipOverflow
              text={data.asunto || ''}
              fontSize={'14px'}
              mostrarIcono={true}
            />
          </Grid>

          <Grid
            container
            sx={{
              p: '10px',
              position: 'relative',
              borderRadius: '10px',
              backgroundColor: theme.palette.background.default,
              flexGrow: 1,
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Grid
              container
              sx={{
                flexGrow: 1,
                alignItems: 'center',
              }}
            >
              <Typography variant={'caption'}>Compartido por</Typography>
              <UsuarioCustomV2
                id={data.compartidoPor.idUsuario}
                titulo={data.compartidoPor.nombre}
                titulo2={data.compartidoPor.cargo}
                genero={data.compartidoPor.genero}
                srcFotoPerfil={data.compartidoPor.srcFoto}
              />
            </Grid>
          </Grid>

          <Grid
            container
            sx={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
            }}
          >
            <SelectorEstados estadoActual={data.estado} />

            <Box ml="auto">
              <GrupoAcciones
                name={data.id}
                acciones={acciones}
                loading={loading}
              />
            </Box>
          </Grid>
        </Grid>
      </Grid>
    )
  }
}
