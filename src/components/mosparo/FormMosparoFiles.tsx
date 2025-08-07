import React, { FC, useCallback, useEffect, useRef, useState } from 'react'
import { Mosparo } from '@/config/Constantes'
import { imprimir } from '@/utils/imprimir'
import { Box } from '@mui/material'
import { delay } from '@/utils'
import { v4 as uuid } from 'uuid'
import { useAlerts } from '@/hooks'

type FormMosparoFilesProps = {
  origenValue: string
  id: string
  children?:
    | React.ReactNode
    | ((props: { resetMosparo: () => void }) => React.ReactNode)
  onSubmit: (
    transactionId: string,
    submitToken: string,
    validationToken: string
  ) => void | Promise<void>
}

/**
 * Para usar el componente evitar envolver el componente Mosparo dentro de un formulario padre, ya que esta superposición
 * puede generar conflictos entre los dos elementos <form>. Mosparo requiere su propio formulario sin anidamientos para funcionar correctamente.
 */
const FormMosparoFiles: FC<FormMosparoFilesProps> = ({
  children,
  origenValue,
  id,
  onSubmit,
}: FormMosparoFilesProps) => {
  const [transactionId, setTransactionId] = useState(uuid())
  const [mosparoInitialized, setMosparoInitialized] = useState(false)

  const [mosparoKey, setMosparoKey] = useState(0)

  const mosparoRef = useRef<any>(null)
  const { Alerta } = useAlerts()

  const resetMosparo = useCallback(() => {
    regenerarTokens()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Regenerar tokens y resetear Mosparo
  const regenerarTokens = useCallback(() => {
    const newTransactionId = uuid()
    setTransactionId(newTransactionId)

    if (mosparoRef.current) {
      if (typeof mosparoRef.current.reset === 'function') {
        imprimir('🔄 Reseteando Mosparo con reset()...')
        mosparoRef.current.reset()
      } else if (typeof mosparoRef.current.resetForm === 'function') {
        imprimir('🔄 Reseteando Mosparo con resetForm()...')
        mosparoRef.current.resetForm()
      } else if (typeof mosparoRef.current.clear === 'function') {
        imprimir('🔄 Reseteando Mosparo con clear()...')
        mosparoRef.current.clear()
      } else {
        imprimir('🔄 Re-renderizando Mosparo...')
        setMosparoKey((prev) => prev + 1)
        // Eliminamos la referencia que existe del contenedor de Mosparo
        const mosparoBox = document.getElementById('mosparo-box')
        if (mosparoBox) mosparoBox.innerHTML = ''
        setMosparoInitialized(false)

        // Destruir la instancia actual si existe destroy
        if (typeof mosparoRef.current.destroy === 'function') {
          mosparoRef.current.destroy()
        }
        mosparoRef.current = null
      }
    }

    imprimir('✅ Tokens regenerados')
  }, [])

  const validarFormulario = () => {
    if (!transactionId.trim()) {
      const newTransactionId = uuid()
      setTransactionId(newTransactionId)
      return newTransactionId
    }
    return transactionId
  }

  const capturarTokens = async () => {
    await delay(200)
    const selector = id.startsWith('#') ? id : `#${id}`
    const form = document.querySelector(selector)

    if (!form) {
      return { submitToken: '', validationToken: '' }
    }

    const submitTokenElement = form.querySelector(
      'input[name="_mosparo_submitToken"]'
    ) as HTMLInputElement

    const validationTokenElement = form.querySelector(
      'input[name="_mosparo_validationToken"]'
    ) as HTMLInputElement

    const submitToken = submitTokenElement?.value || ''
    const validationToken = validationTokenElement?.value || ''

    return { submitToken, validationToken }
  }

  const validarYObtenerTokens = async () => {
    imprimir('📝 Validando formulario con Mosparo...')
    const currentTransactionId = validarFormulario()

    if (!mosparoInitialized) {
      Alerta({
        mensaje:
          'Mosparo aún no está inicializado. Por favor espera un momento.',
        variant: 'error',
      })
      return
    }

    if (mosparoRef.current && mosparoRef.current.validate) {
      imprimir('Verificando si formulario es válido...')
      const isValid = await mosparoRef.current.validate()

      if (!isValid) {
        Alerta({
          mensaje: 'Por favor completa el captcha primero.',
          variant: 'error',
        })
        return
      }
    }

    let tokensActuales = await capturarTokens()

    if (!tokensActuales.submitToken || !tokensActuales.validationToken) {
      await delay(500)
      const tokensReintento = await capturarTokens()

      if (!tokensReintento.submitToken || !tokensReintento.validationToken) {
        imprimir('❌ No se pudieron obtener los tokens de validación')
        Alerta({
          mensaje:
            'No se pudieron obtener los tokens de validación. Por favor completa el captcha.',
          variant: 'error',
        })
        return
      }

      tokensActuales = tokensReintento
    }

    await onSubmit(
      currentTransactionId,
      tokensActuales.submitToken,
      tokensActuales.validationToken
    )

    regenerarTokens()
  }

  // Inicializar Mosparo
  const initializeMosparo = useCallback(() => {
    const script = document.createElement('script')
    script.src = `${Mosparo.mosparoHost}/build/mosparo-frontend.js`
    script.defer = true

    script.onload = async () => {
      if ((window as any)['mosparo']) {
        imprimir('🚀 Inicializando Mosparo...')

        await delay(500)

        const selector = id.startsWith('#') ? id : `#${id}`
        const form = document.querySelector(selector)

        if (!form) {
          imprimir('❌ No se encontró el formulario')
          return
        }

        mosparoRef.current = (window as any)['mosparo'](
          `mosparo-box`,
          Mosparo.mosparoHost,
          Mosparo.mosparoUuid,
          Mosparo.mosparoPublicKey,
          {
            loadCssResource: true,
            locale: 'es',
            onSuccess: () => {
              imprimir('✅ Mosparo validado exitosamente')

              const formData = new FormData(form as HTMLFormElement)
              const data = Object.fromEntries(formData.entries())
              imprimir('📋 Campos validados por Mosparo:', data)

              capturarTokens()
            },
            onReset: () => {
              imprimir('🔄 Mosparo reseteado (evento onReset)')
            },
            includeFields: ['transactionId', 'origen'],
            inputFieldNames: ['transactionId', 'origen'],
            ignoreHiddenFields: false,
            allowMinimalForm: true,
          }
        )

        imprimir('✅ Mosparo inicializado')
        setMosparoInitialized(true)
      }
    }

    document.head.appendChild(script)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, mosparoKey])

  useEffect(() => {
    initializeMosparo()

    return () => {
      if (mosparoRef.current?.destroy) {
        mosparoRef.current.destroy()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mosparoKey])

  return (
    <Box
      component={'form'}
      id={id}
      data-ignore-form-provider="true"
      onSubmit={async (e) => {
        e.preventDefault()
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()
        await validarYObtenerTokens().finally()
        return false
      }}
    >
      <input
        type="text"
        name="origen"
        style={{ display: 'none' }}
        value={origenValue}
        data-mosparo-required="true"
        readOnly
      />

      <div id="mosparo-box" style={{ display: 'none' }} />

      {typeof children === 'function' ? children({ resetMosparo }) : children}
    </Box>
  )
}

export default FormMosparoFiles
