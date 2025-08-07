import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'
import { Icono } from '@/components/Icono'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { TooltipCustom } from '@/components/tooltip/TooltipCustom'
import { ConfiguracionCompartirType } from '@/types/compartirTypes'
import {
  alpha,
  Box,
  Collapse,
  IconButton,
  Typography,
  useTheme,
} from '@mui/material'
import { useRef, useState } from 'react'
import { FormCompartir } from './FormCompartir'

type Props = {
  data: ConfiguracionCompartirType
  setData: (value: ConfiguracionCompartirType) => void
  setLoading: (value: boolean) => void
  loading: boolean
  actualizarPermisos: () => Promise<void>
}

export const AlertaPermisoCompartir = () => {
  return (
    <AlertCustomV2
      mensaje={`Los participantes seleccionados tendrán permiso para compartir este documento con otros usuarios.`}
      variant="info"
    />
  )
}

export const DrawerPermisoCompartir = ({
  actualizarPermisos,
  setLoading,
  loading,
}: Props) => {
  const [hasChanges, setHasChanges] = useState(false)
  const [openModal, setOpenModal] = useState(true)
  const confirmRef = useRef<ConfirmRef>(null)
  const [dismount, setDismount] = useState(false)
  const theme = useTheme()
  const [mostrarDrawConfig, setMostrarDrawConfig] = useState(false)

  const abrirDrawer = () => {
    setMostrarDrawConfig(true)
    setDismount(true)
  }

  const cerrarDrawer =
    (
      callbackCancel: () => Promise<void> | void,
      callbackAccept: () => Promise<void> | void
    ) =>
    () => {
      if (hasChanges && openModal) {
        confirmRef.current?.open({
          title: 'Cerrar configuración',
          message: (
            <Typography>
              Has realizado cambios en la configuración de permisos para
              compartir. ¿Deseas guardarlos?
            </Typography>
          ),

          onAccept: async () => {
            await callbackAccept()
            setMostrarDrawConfig(false)
            setTimeout(() => setDismount(false), 300)
          },
          onCancel: () => {
            callbackCancel()
          },
          acceptLabel: 'Sí, guardar cambios',
          cancelLabel: 'No, cerrar sin guardar',
        })
      } else {
        if (openModal) {
          setMostrarDrawConfig(false)
          setTimeout(() => setDismount(false), 300)
        } else {
          setOpenModal(true)
        }
      }
    }
  const correctAction = () => {
    setMostrarDrawConfig(false)
    setTimeout(() => setDismount(false), 300)
  }

  return (
    <>
      <ConfirmDialog ref={confirmRef} />

      <Box
        sx={{
          mt: 5,
          width: 'auto',
          height: 'auto',
          position: 'absolute',
          alignItems: 'flex-end',
          left: 'auto',
          zIndex: 999999,
          right: 0,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            position: 'relative',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
        >
          {!dismount && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'end',
                mt: 2,
              }}
            >
              <TooltipCustom title={'Configuración de documento'}>
                <IconButton
                  sx={{
                    pr: 1,
                    bgcolor: theme.palette.background.paper,
                    border: `solid 1px ${theme.palette.divider}`,
                    color: theme.palette.text.primary,
                    borderRadius: '10px 0px 0px 10px',
                    boxShadow: theme.shadows[3],
                    '&:hover': {
                      bgcolor:
                        theme.palette.mode === 'dark'
                          ? alpha(theme.palette.grey[700], 0.3)
                          : alpha(theme.palette.grey[500], 0.1),
                    },
                  }}
                  onClick={abrirDrawer}
                >
                  <Icono fontSize={'medium'} sx={{ color: 'inherit' }}>
                    settings
                  </Icono>
                </IconButton>
              </TooltipCustom>
            </Box>
          )}

          <Collapse
            in={mostrarDrawConfig}
            unmountOnExit
            orientation={'horizontal'}
          >
            {dismount && (
              <FormCompartir
                mostrarDrawConfig={mostrarDrawConfig}
                actualizarPermisos={actualizarPermisos}
                cerrarDrawer={cerrarDrawer}
                edit
                loading={loading}
                correctAction={correctAction}
                setLoading={setLoading}
                hasChanges={hasChanges}
                setHasChanges={setHasChanges}
              />
            )}
          </Collapse>
        </Box>
      </Box>
    </>
  )
}
