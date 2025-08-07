import { ValidezLegal } from '@/app/admin/(configuracion)/tipos-documento/constants'
import { Icono } from '@/components/Icono'
import LogoCiudadniaSvg from '@/components/LogoCiudadniaSvg'
import { IconoTooltip } from '@/components/botones/IconoTooltip'
import { useAuth } from '@/context/AuthProvider'
import { Box, Divider, Grid, Typography } from '@mui/material'
import React, { useEffect } from 'react'

export const CambiarValidezLegal = () => {
  const {
    accionCambiarValidezLegal,
    procesandoAccion,
    consultaListaPlantillasVentanilla,
    plantillasVentanilla,
  } = useAuth()

  useEffect(() => {
    consultaListaPlantillasVentanilla()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <Box>
        <Typography variant="h6" gutterBottom>
          Validez Legal
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {plantillasVentanilla.map((plantilla) => {
          const esTipoAprobacionCD =
            plantilla.validezLegalCodigo === ValidezLegal.CIUDADANIA_DIGITAL
          return (
            <Grid key={`plantilla-${plantilla.id}`} container mb={2}>
              <Grid item>
                <Box>
                  <Box>
                    <Typography color={'primary'}>
                      {plantilla.nombre}
                    </Typography>
                  </Box>
                  <Box display={'flex'} alignItems={'center'}>
                    <Box width={'32px'}>
                      {esTipoAprobacionCD ? (
                        <LogoCiudadniaSvg />
                      ) : (
                        <Icono fontSize="medium">verified_user</Icono>
                      )}
                    </Box>
                    <Typography sx={{ mx: 1, minWidth: '140px' }}>
                      {plantilla.validezLegal}
                    </Typography>
                    <Typography>
                      <IconoTooltip
                        id={`editar-para-${plantilla.sigla}`}
                        desactivado={procesandoAccion}
                        accion={async () => {
                          const success = await accionCambiarValidezLegal(
                            plantilla.id
                          )
                          if (success) {
                            consultaListaPlantillasVentanilla()
                          }
                        }}
                        icono="import_export"
                        name="editar-para-DED"
                        titulo="Cambiar"
                      />
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          )
        })}
      </Box>
    </>
  )
}
