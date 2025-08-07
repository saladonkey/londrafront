'use client'
import React, { useEffect, useState } from 'react'

import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  Grid,
  List,
  ListItem,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useSession } from '@/hooks'
import { Constantes, IdRolEnum } from '@/config/Constantes'
import {
  RolType,
  UsuarioInternoCRUDType,
} from '../../../types/usuariosCRUDTypes'
import { DestinatarioItemType } from '../../../types/tranferenciaTypes'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'
import { useController, useForm } from 'react-hook-form'
import { Icono } from '@/components/Icono'
import { AlertCustom } from '@/components/alerts/AlertCustom'

interface SelectUsuarios {
  usuarioDestino: DestinatarioItemType[]
}

interface ResponseTransferencia {
  hojaDeRutaEstaConUsuario: boolean
  hojasDeRutaTransferidas: number
  totalDocumentosFinalizados: number
  citesHojasRutaConUsuario: string[]
}

export interface ModalUsuarioType {
  usuario?: UsuarioInternoCRUDType | undefined | null
  idUsuario?: string | undefined | null
  roles: RolType[]
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalTransferencia = ({
  Idstransferencias,
  idUsuarioPropietario,
  idRolUsuarioPropietario,
  accionCorrecta,
  accionCancelar,
  idUsuario,
}: any) => {
  const theme = useTheme()
  const sm = useMediaQuery(theme.breakpoints.only('sm'))
  const xs = useMediaQuery(theme.breakpoints.only('xs'))

  const { control, watch } = useForm<SelectUsuarios>()

  const { field } = useController({
    name: 'usuarioDestino',
    control: control,
  })

  const usuarioDestinoWatch = watch('usuarioDestino')

  // Flag que índica que hay un proceso en ventana modal cargando visualmente
  const [procesandoAccion, setProcesandoAccion] = useState<boolean>(false)
  const [listaUsuarios, setListaUsuarios] = useState<DestinatarioItemType[]>([])

  const [mostrarResumenTransferencia, setMostrarResumenTransferencia] =
    useState<boolean>(false)
  const [datosResumenTransferencia, setDatosResumenTransferencia] =
    useState<ResponseTransferencia | null>(null)

  // Proveedor de la sesión
  const { sesionPeticionDatos } = useSession()

  const obtenerUsuariosDestinatarios = async () => {
    const { esCorrecto, datos } = await sesionPeticionDatos<
      DestinatarioItemType[]
    >({
      url: `${Constantes.baseUrl}/admin/transferencias/buscar-destinatarios`,
      params: {
        idRolDestinatario: IdRolEnum.FUNCIONARIO,
      },
    })

    if (!esCorrecto || !datos) return
    const usuariosFiltrados = datos.filter(
      (usuario: DestinatarioItemType) => usuario.idUsuario !== idUsuario
    )
    setListaUsuarios(usuariosFiltrados)
  }

  useEffect(() => {
    const init = async () => {
      await obtenerUsuariosDestinatarios()
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const transferirPeticion = async () => {
    setProcesandoAccion(true)
    const { esCorrecto, datos } = await sesionPeticionDatos({
      url: `${Constantes.baseUrl}/admin/transferencias`,
      tipo: 'post',
      body: {
        idsHojasRuta: Idstransferencias,
        usuarioPropietario: {
          idUsuario: idUsuarioPropietario,
          idRol: idRolUsuarioPropietario,
        },
        usuarioDestino:
          usuarioDestinoWatch && usuarioDestinoWatch.length > 0
            ? {
                idUsuario: usuarioDestinoWatch[0].idUsuario,
                idCargo: usuarioDestinoWatch[0].idTipo,
                idRol: idRolUsuarioPropietario,
              }
            : undefined,
      },
      mostrarMensajeExito: true,
    })
    setProcesandoAccion(false)
    if (!esCorrecto) return

    if (
      datos &&
      typeof datos === 'object' &&
      'hojaDeRutaEstaConUsuario' in datos &&
      'hojasDeRutaTransferidas' in datos &&
      'totalDocumentosFinalizados' in datos &&
      'citesHojasRutaConUsuario' in datos
    ) {
      setDatosResumenTransferencia(datos as ResponseTransferencia)
    }
    setMostrarResumenTransferencia(true)
  }

  const mensajeInformativo = `NOTA.- Solo se transferirán las Hojas de Ruta que se encuentren con este usuario, para el resto de hojas de ruta seleccionadas solo se cancelarán las revisiones de documento pendientes.`

  return (
    <>
      <DialogContent dividers>
        {!mostrarResumenTransferencia ? (
          <>
            <Grid container padding={2}>
              <Grid item xs={12} sm={12} md={12}>
                <Box mb={2}>
                  <Typography
                    variant={sm || xs ? 'body2' : 'body1'}
                    fontSize={15}
                  >
                    {Idstransferencias.length === 1
                      ? `Se transferirá 1 hoja de ruta a:`
                      : `Se transferirán ${Idstransferencias.length} hojas de ruta a:`}
                  </Typography>
                </Box>
                <Box position={'relative'}>
                  <FormInputDestinatario
                    id={`usuarioDestino`}
                    userList={listaUsuarios}
                    value={field.value || []}
                    placeholder="Seleccione un destinatario"
                    unicoInput={true}
                    onChange={(value) => {
                      field.onChange(value)
                    }}
                  />
                </Box>
              </Grid>
            </Grid>
            {mensajeInformativo && <AlertCustom mensaje={mensajeInformativo} />}
          </>
        ) : (
          <Grid container>
            <List sx={{ width: '100%' }}>
              <ListItem>
                <Typography variant="h6">
                  Resumen transferencia hojas de ruta{' '}
                  {usuarioDestinoWatch
                    ? `a usuario ${usuarioDestinoWatch[0]?.nombre}`
                    : ''}
                </Typography>
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="- Total hojas de Ruta transferidas:"
                  secondary={
                    datosResumenTransferencia?.hojasDeRutaTransferidas || 0
                  }
                  style={{ display: 'flex', alignItems: 'center' }}
                  primaryTypographyProps={{ style: { marginRight: '8px' } }}
                  secondaryTypographyProps={{ style: { display: 'inline' } }}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="- Total de documentos finalizados:"
                  secondary={
                    datosResumenTransferencia?.totalDocumentosFinalizados || 0
                  }
                  style={{ display: 'flex', alignItems: 'center' }}
                  primaryTypographyProps={{ style: { marginRight: '8px' } }}
                  secondaryTypographyProps={{ style: { display: 'inline' } }}
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="- Hojas de ruta con usuario transferidas:"
                  secondary={
                    datosResumenTransferencia &&
                    datosResumenTransferencia.citesHojasRutaConUsuario?.length >
                      0
                      ? datosResumenTransferencia?.citesHojasRutaConUsuario.join(
                          ', '
                        )
                      : 'Ninguna hoja de ruta se encontraba con el usuario.'
                  }
                />
              </ListItem>
            </List>
          </Grid>
        )}
      </DialogContent>
      <DialogActions
        sx={{
          justifyContent: {
            lg: 'flex-end',
            md: 'flex-end',
            xs: 'center',
            sm: 'center',
          },
          p: 2,
        }}
      >
        {!mostrarResumenTransferencia ? (
          <>
            <Button
              variant={'outlined'}
              disabled={procesandoAccion}
              onClick={accionCancelar}
              startIcon={<Icono color="inherit">close</Icono>}
            >
              Cancelar
            </Button>
            <Button
              variant={'contained'}
              disabled={procesandoAccion}
              onClick={transferirPeticion}
              startIcon={<Icono color="inherit">send</Icono>}
            >
              Transferir
            </Button>
          </>
        ) : (
          <Button
            variant={'outlined'}
            disabled={procesandoAccion}
            onClick={accionCorrecta}
            startIcon={<Icono color="inherit">close</Icono>}
          >
            Cerrar
          </Button>
        )}
      </DialogActions>
    </>
  )
}
