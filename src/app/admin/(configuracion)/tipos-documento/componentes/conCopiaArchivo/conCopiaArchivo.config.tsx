import React from 'react'
import { ConfigItemLayout } from '../../[id]/ui/ConfigItemLayout'
import { RenderConfigProps } from '..'
import { Box, Typography } from '@mui/material'

type Props = RenderConfigProps

export function ConCopiaArchivoConfig(props: Props) {
  const { modoLectura } = props
  const renderFormEjemplo = () => {
    return (
      <>
        <Box mt={4} display={'flex'} flexDirection={'column'}>
          <Typography variant="caption">...</Typography>
          <Typography variant="caption">Cc.: archivo</Typography>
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
