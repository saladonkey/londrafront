import React, { ReactElement, useRef, useState } from 'react'
import { ConfirmDialog, ConfirmRef } from '@/components/modales/ConfirmDialog'
import { Box, IconButton, useTheme } from '@mui/material'
import { Icono } from '@/components/Icono'

type Props = {
  deleteMessage?: string | ReactElement
  onEditClick?: () => Promise<void>
  onLockOpenClick?: () => Promise<boolean>
  onDeleteClick?: () => Promise<boolean>
  onViewClick?: () => void
  onSeguimientoClick?: () => void
  onSendClick?: () => void
  onCommentClick?: () => void
  onLockOpenMessage?: string | ReactElement
  size?: 'small' | 'medium'
}

export const ActionColumn = ({
  deleteMessage,
  onEditClick,
  onLockOpenClick,
  onDeleteClick,
  onViewClick,
  onSeguimientoClick,
  onSendClick,
  onCommentClick,
  onLockOpenMessage,
  size,
}: Props): ReactElement => {
  const theme = useTheme()
  const [loading, setLoading] = useState<boolean>(false)

  const handleEvent = (fn?: () => Promise<void>) => () => {
    if (loading) return
    if (fn) {
      setLoading(true)
      fn()
        .then(() => setLoading(false))
        .catch(() => setLoading(false))
    }
  }

  const renderEditButton = (): ReactElement => {
    return (
      <IconButton
        color="primary"
        component="span"
        disabled={loading}
        onClick={handleEvent(onEditClick)}
        size={size}
      >
        <Icono>edit</Icono>
      </IconButton>
    )
  }

  const renderViewButton = (): ReactElement => {
    return (
      <IconButton
        color="primary"
        component="span"
        onClick={() => (onViewClick ? onViewClick() : false)}
        size={size}
      >
        <Icono>visibility</Icono>
      </IconButton>
    )
  }

  const renderSeguimientoButton = (): ReactElement => {
    return (
      <IconButton
        color="primary"
        component="span"
        onClick={() => (onSeguimientoClick ? onSeguimientoClick() : false)}
        size={size}
      >
        <Icono>timeline_icon</Icono>
      </IconButton>
    )
  }

  const renderCommentButton = (): ReactElement => {
    return (
      <IconButton
        color="default"
        component="span"
        onClick={() => (onCommentClick ? onCommentClick() : false)}
        size={size}
      >
        <Icono>comment</Icono>
      </IconButton>
    )
  }

  const renderSendButton = (): ReactElement => {
    return (
      <IconButton
        color="primary"
        component="span"
        onClick={() => (onSendClick ? onSendClick() : false)}
        size={size}
      >
        <Icono>send</Icono>
      </IconButton>
    )
  }

  const ref1 = useRef<ConfirmRef>(null)
  const renderLockOpenButton = (): ReactElement => {
    return (
      <>
        <ConfirmDialog
          ref={ref1}
          title={'Confirmar'}
          message={
            onLockOpenMessage ||
            '¿Quiere reestablecer la contraseña del usuario?'
          }
        />
        <IconButton
          color="primary"
          component="span"
          onClick={() => {
            ref1.current?.open({
              onAccept: async () => {
                if (onLockOpenClick) await onLockOpenClick()
              },
            })
          }}
          size={size}
        >
          <Icono>lock_open</Icono>
        </IconButton>
      </>
    )
  }

  const ref2 = useRef<ConfirmRef>(null)
  const renderDeleteButton = (): ReactElement => {
    return (
      <>
        <ConfirmDialog
          ref={ref2}
          title={'Confirmar'}
          message={deleteMessage || '¿Quiere eliminar el registro?'}
        />
        <IconButton
          color="error"
          component="span"
          onClick={() => {
            ref2.current?.open({
              onAccept: async () => {
                if (onDeleteClick) await onDeleteClick()
              },
            })
          }}
          size={size}
        >
          <Icono>delete</Icono>
        </IconButton>
      </>
    )
  }

  return (
    <Box
      display={'flex'}
      padding={theme.spacing(0, 1)}
      margin={theme.spacing(0, 2)}
    >
      {onEditClick && renderEditButton()}
      {onLockOpenClick && renderLockOpenButton()}
      {onDeleteClick && renderDeleteButton()}
      {onViewClick && renderViewButton()}
      {onSeguimientoClick && renderSeguimientoButton()}
      {onSendClick && renderSendButton()}
      {onCommentClick && renderCommentButton()}
    </Box>
  )
}
