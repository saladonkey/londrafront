import { UsuariosCompartirType } from '@/types/compartirTypes'
import { alpha, Box, Theme, useMediaQuery } from '@mui/material'
import { UsuarioCustomV2 } from '@/components/etiquetaContenido/UsuarioCustomV2'
import { TextoTruncado } from '@/components/etiquetaContenido/TextoTruncado'
import TituloCompartir from '../titulo-compartir/TituloCompartir'

type PropsUsuarioCompartido = {
  theme: Theme
  idUsuario?: string | null
  participantes?: UsuariosCompartirType[]
}

export const UsuariosCompartidos = ({
  theme,
  idUsuario,
  participantes,
}: PropsUsuarioCompartido) => {
  const xs = useMediaQuery(theme.breakpoints.only('xs'))
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {participantes && (
        <>
          <TituloCompartir titulo="Participantes" theme={theme} />
          {participantes.map((user, index) => (
            <Box
              key={`participante-${index}-${user.idUsuario}`}
              sx={{
                px: 2,
                py: 0.5,
                display: 'flex',
                '&:hover': {
                  bgcolor: alpha(theme.palette.grey[500], 0.1),
                },
              }}
            >
              <UsuarioCustomV2
                id={`participante-${index}-${user.idUsuario}`}
                eresTu={user.idUsuario === idUsuario}
                fontWeightTitulo={user.idUsuario === idUsuario ? 500 : 400}
                srcFotoPerfil={user.srcFoto}
                titulo2={user.cargo}
                genero={user.genero}
                titulo={user.nombre}
                tipoIcono={user.tipoParticipante}
                {...(!xs && {
                  tituloReact: (
                    <Box ml={'auto'}>
                      <TextoTruncado
                        text={
                          user.tipoParticipante === 'De, Propietario'
                            ? 'Propietario'
                            : user.tipoParticipante || ''
                        }
                        variant={'caption'}
                        color={'text.secondary'}
                        contenidoLineas={1}
                      />
                    </Box>
                  ),
                })}
              />
            </Box>
          ))}
        </>
      )}
    </Box>
  )
}
