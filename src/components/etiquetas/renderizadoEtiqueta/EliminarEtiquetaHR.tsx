import { Icono } from '@/components/Icono'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { Box, Button, Theme, Typography } from '@mui/material'
import { ListadoEtiquetaType } from '@/types/etiquetasType'
import { RenderListaEtiquetas } from '../ListadoEtiquetas'

export type EliminarEtiquetaType = {
  idEtiquetaPadre?: string | null
  id: string
}

type Props = {
  data: ListadoEtiquetaType
  loading: boolean
  theme: Theme
  accionCorrecta: (value: EliminarEtiquetaType) => void
  accionCancelar: () => void
}

export const EliminarEtiquetaHR = ({
  loading,
  theme,
  data,
  accionCancelar,
  accionCorrecta,
}: Props) => {
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          p: 1.5,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box p={1}>
          <Typography variant={'body1'}>
            ¿Estás seguro de que deseas eliminar la etiqueta{' '}
            <strong>{data.nombre}</strong>?{' '}
            {data.subetiquetas &&
              data.subetiquetas.length > 0 &&
              'También se eliminarán las subetiquetas. '}{' '}
            Esta acción no afectará las hojas de ruta asociadas a la etiqueta.
          </Typography>
        </Box>

        {data.subetiquetas && data.subetiquetas.length > 0 && (
          <Box sx={{ overflow: 'auto', px: 1 }}>
            <RenderListaEtiquetas
              key={data.id}
              data={data}
              nivel={0}
              theme={theme}
              ocultarAcciones={true}
            />
          </Box>
        )}
      </Box>
      <ProgresoLineal mostrar={loading} />
      <Box
        sx={{
          display: 'flex',
          flexShrink: 0,
          borderTop: `1px solid ${theme.palette.divider}`,
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
        }}
      >
        <Button
          id={`cancelar-etiqueta-${data.id}`}
          variant={'outlined'}
          disabled={loading}
          sx={{ mr: 1, my: 1 }}
          size={'small'}
          onClick={accionCancelar}
          startIcon={<Icono color="inherit">close</Icono>}
        >
          <Typography noWrap>CANCELAR</Typography>
        </Button>

        <Button
          id={`id-accion-eliminar-${data.id}`}
          variant={'contained'}
          disabled={loading}
          sx={{ mr: 1, my: 1 }}
          size={'small'}
          onClick={() =>
            accionCorrecta({
              id: data.id,
              idEtiquetaPadre: data.idEtiquetaPadre,
            })
          }
          startIcon={<Icono color="inherit">check</Icono>}
        >
          <Typography noWrap>SI, CONTINUAR</Typography>
        </Button>
      </Box>
    </Box>
  )
}
