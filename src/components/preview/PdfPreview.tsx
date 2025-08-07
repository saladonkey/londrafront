import { FC } from 'react'
import { ArchivoType } from '@/types/fileType'

interface PdfProp {
  archivo: ArchivoType | undefined | null
  width?: string
  height?: string
}

const PdfPreview: FC<PdfProp> = ({
  archivo,
  width = '100%',
  height = '600px',
}) => {
  return (
    <>
      {archivo?.imgUrlLocal && (
        <iframe
          title={archivo.nombre}
          src={archivo.imgUrlLocal}
          width={width}
          height={height}
        />
      )}
    </>
  )
}

export default PdfPreview
