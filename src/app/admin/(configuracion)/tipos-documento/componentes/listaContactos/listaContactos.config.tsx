import { Box, Typography } from '@mui/material'
import React from 'react'
import { RenderConfigProps } from '..'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { FormInputDestinatario } from '@/components/form/FormInputDestinatario'

type Props = RenderConfigProps

export function ListaContactosConfig(props: Props) {
  const { componente, posicion, modoLectura } = props
  const renderFormEjemplo = () => {
    return (
      <>
        <Box>
          <table>
            <tbody>
              <tr>
                <th
                  align="left"
                  style={{
                    width: '80px',
                    minWidth: '80px',
                    verticalAlign: 'top',
                    paddingTop: '16px',
                  }}
                >
                  <Typography fontWeight={500}>Destinatario:</Typography>
                </th>
                <td style={{ width: '100%' }}>
                  <FormInputDestinatario
                    id={`${componente.etiqueta}_${posicion}`}
                    userList={[]}
                    value={[]}
                    disabled
                    onChange={() => ({})}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </Box>
      </>
    )
  }

  if (modoLectura) return <>{renderFormEjemplo()}</>

  return (
    <>
      <ConfigItemLayout {...props} formEjemplo={renderFormEjemplo()} />
    </>
  )
}
