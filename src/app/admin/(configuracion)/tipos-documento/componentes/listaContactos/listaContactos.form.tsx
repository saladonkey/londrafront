import React, { useEffect, useState } from 'react'
import { ListaContactosValorType, ListaContactosParamsType } from './types'
import { Box, Typography } from '@mui/material'
import { DocumentoForm } from '@/types/hojaRutaTypes'
import { useController, useFormContext } from 'react-hook-form'
import { ItemName, RenderFormProps } from '..'
import { actualizarOpcionesContactos } from './listaContactos.utils'
import {
  ContactoItem,
  FormInputContacto,
} from '@/components/form/FormInputContacto'

type Props = RenderFormProps<
  unknown,
  ListaContactosValorType,
  ListaContactosParamsType
>

export function ListaContactosForm({ name, disabled, params }: Props) {
  const { control } = useFormContext<DocumentoForm>()
  const { field: fieldContactos } = useController({
    name: `doc.valores.${name}.items`,
    control,
  })

  const [opcionesContactos, setOpcionesContactos] = useState<ContactoItem[]>([])

  useEffect(() => {
    if (!params) return
    const { nuevasOpciones: nuevasOpcionesContactos } =
      actualizarOpcionesContactos(params, fieldContactos.value || [])
    setOpcionesContactos(nuevasOpcionesContactos)

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, fieldContactos.value])

  return (
    <>
      <Box id={`${ItemName.listaContactos}-form`}>
        <table>
          <tbody>
            <tr>
              <th
                align="left"
                style={{
                  width: '110px',
                  minWidth: '110px',
                  verticalAlign: 'top',
                  paddingTop: '16px',
                }}
              >
                <Typography fontWeight={500}>Destinatario:</Typography>
              </th>
              <td style={{ width: '100%' }}>
                <FormInputContacto
                  id={`${name}-items`}
                  // multiple
                  userList={opcionesContactos}
                  value={(fieldContactos.value as ContactoItem[]) || []}
                  disabled={disabled}
                  onChange={fieldContactos.onChange}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </Box>
    </>
  )
}
