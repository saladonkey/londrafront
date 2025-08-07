import React, { Ref, forwardRef, useImperativeHandle, useState } from 'react'
import {
  Box,
  Button,
  CardActionArea,
  DialogActions,
  DialogContent,
  Typography,
  useTheme,
} from '@mui/material'
import { delay } from '@/utils'
import { CustomDialog } from '@/components/modales/CustomDialog'
import ProgresoLineal from '@/components/progreso/ProgresoLineal'
import { AlertCustomV2 } from '@/components/alerts/AlertCustomV2'

export type HojaRutaItem = {
  id: string
  cite: string
  asunto: string
  estado: string
}

export type FormOptions = {
  hojaRutaList: Array<HojaRutaItem>
  onComplete?: (
    todas: Array<HojaRutaItem>,
    principal: HojaRutaItem
  ) => Promise<boolean>
}

export type AgruparHojaRutaRef = { open: (opt: FormOptions) => void }

type Props = {
  // nada
}

const FormDialogComponent = (props: Props, ref: Ref<AgruparHojaRutaRef>) => {
  const theme = useTheme()
  const [open, setOpen] = useState(false)
  const [formOptions, setFormOptions] = useState<FormOptions>({
    hojaRutaList: [],
  })
  const [principal, setPrincipal] = useState<HojaRutaItem | null>(null)
  const [procesando, setProcesando] = useState(false)

  const clickConfirmar = async () => {
    if (!principal) return
    if (formOptions.onComplete) {
      setProcesando(true)
      const success = await formOptions.onComplete(
        formOptions.hojaRutaList,
        principal
      )
      setProcesando(false)
      if (success) {
        await cerrarModalModulo()
      }
    }
  }

  const cerrarModalModulo = async () => {
    setOpen(false)
    await delay(500)
    setPrincipal(null)
  }

  const refHandler: () => AgruparHojaRutaRef = () => ({
    open: (options) => {
      setFormOptions(options)
      setOpen(true)
    },
  })
  useImperativeHandle(ref, refHandler, [])

  return (
    <>
      <CustomDialog
        isOpen={open}
        handleClose={cerrarModalModulo}
        title={'Agrupar Hojas de ruta'}
        icon="post_add"
      >
        <>
          <DialogContent style={{ margin: 0, padding: 0 }}>
            <Box height={2}>
              <ProgresoLineal mostrar={procesando} />
            </Box>
            <Box p={2}>
              <AlertCustomV2
                mensaje={
                  'Por favor, selecciona la hoja de ruta principal; las demás se cerrarán automaticamente al agruparse con la principal.'
                }
                variant="info"
              />
            </Box>
            <Box p={3}>
              {formOptions.hojaRutaList
                .sort((a, b) => a.cite.localeCompare(b.cite))
                .map((hojaRuta) => {
                  const esPrincipal = principal && hojaRuta.id === principal.id
                  return (
                    <Box key={hojaRuta.id} mb={1}>
                      <CardActionArea
                        onClick={() => {
                          setPrincipal(hojaRuta)
                        }}
                      >
                        <Box
                          width={'100%'}
                          p={2}
                          sx={{
                            backgroundColor: theme.palette.background.default,
                          }}
                        >
                          <Box display={'flex'} alignItems={'center'}>
                            <Typography variant="body1" color="primary">
                              {hojaRuta.cite}
                            </Typography>
                            {esPrincipal && (
                              <Box
                                ml={2}
                                sx={{
                                  borderRadius: 2,
                                  px: 1,
                                  backgroundColor: theme.palette.primary.main,
                                  color: theme.palette.getContrastText(
                                    theme.palette.primary.main
                                  ),
                                }}
                              >
                                <Typography variant="caption">
                                  PRINCIPAL
                                </Typography>
                              </Box>
                            )}
                          </Box>
                          <Typography variant="body2">
                            {hojaRuta.asunto}
                          </Typography>
                        </Box>
                      </CardActionArea>
                    </Box>
                  )
                })}
            </Box>
          </DialogContent>
          <DialogActions
            sx={{
              my: 1,
              mx: 2,
              justifyContent: {
                lg: 'flex-end',
                md: 'flex-end',
                xs: 'center',
                sm: 'center',
              },
            }}
          >
            <Button
              variant={'outlined'}
              disabled={procesando}
              onClick={cerrarModalModulo}
            >
              Cancelar
            </Button>
            <Button
              variant={'contained'}
              disabled={procesando || !principal}
              onClick={clickConfirmar}
            >
              Agrupar
            </Button>
          </DialogActions>
        </>
      </CustomDialog>
    </>
  )
}

export const FormArguparHojaRuta = forwardRef(FormDialogComponent)
