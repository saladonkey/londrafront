import { nodoType } from '@/components/baseTree/base-tree-types'
import { CustomDialog } from '@/components/modales/CustomDialog'
import { Box } from '@mui/material'
import dynamic from 'next/dynamic'
import React, { useState } from 'react'
import { VistaModalUnidadOrganizacional } from '../ModalUnidadOrganizacional'
import { CrearEditarUnidadOrganizacionalType } from '../../types/unidadOrganizacionalCRUDType'
import { TablaCargos } from '@/app/admin/(administracion)/cargos/ui/TablaCargos'
import { RegionalItem } from '@/components/baseTree/MapInteraction'

const BaseTree = dynamic(() => import('@/components/baseTree/Organigrama'), {
  ssr: false,
})

export type OrganigramaProps = {
  mostrarUnidades: string
  dependencias: nodoType | undefined
  loading: boolean
  actualizarOrganigrama: (mostrarPreload: boolean) => void
  regionales?: Array<RegionalItem>
  accionActivarInactivar: (organismo: nodoType) => void
}

export const VistaOrganigrama = ({
  mostrarUnidades,
  dependencias,
  actualizarOrganigrama,
  loading,
  regionales,
  accionActivarInactivar,
}: OrganigramaProps) => {
  const [modalOrganismo, setModalOrganismo] = useState<boolean>(false)

  const [organismoPadre, setOrganismoPadre] = useState<nodoType | null>(null)
  const [organismoEditar, setOrganismoEditar] =
    useState<CrearEditarUnidadOrganizacionalType | null>(null)

  const [organismoListarCargos, setOrganismoListarCargos] =
    useState<CrearEditarUnidadOrganizacionalType | null>(null)

  const editarOrganismoModal = (organismo: nodoType) => {
    setOrganismoEditar({
      id: organismo.id,
      nombre: organismo.nombre,
      sigla: organismo.sigla,
      estado: organismo.estado,
      padre: organismo.padre,
      idOrganismoPadre: {
        key: organismo?.id,
        label: organismo?.nombre,
        value: organismo?.id,
      },
      idRegional: {
        key: organismo?.idRegional,
        label: organismo?.nombreRegional,
        value: organismo?.idRegional,
      },
    })
    setModalOrganismo(true)
  }

  //ventana modal nueva organismo
  const agregarOrganismoModal = () => {
    setModalOrganismo(true)
  }
  /// Método que cierra una ventana modal
  const cerrarModalOrganismo = () => {
    setModalOrganismo(false)
    setOrganismoPadre(null)
    setOrganismoEditar(null)
  }

  const listarCargosOrganismo = (organismo: nodoType) => {
    if (organismo?.id === organismoEditar?.id) {
      setOrganismoListarCargos(null)
    }
    setOrganismoListarCargos({
      id: organismo.id,
      idRegional: {
        key: organismo?.idRegional,
        label: organismo?.nombreRegional,
        value: organismo?.idRegional,
      },
      nombre: organismo.nombre,
      sigla: organismo.sigla,
      estado: organismo.estado,
    })
  }

  return (
    <>
      <CustomDialog
        maxWidth={'md'}
        isOpen={modalOrganismo}
        handleClose={cerrarModalOrganismo}
        icon={organismoEditar ? 'edit' : 'add'}
        title={
          organismoEditar
            ? 'Editar unidad organizacional'
            : 'Nueva unidad organizacional'
        }
      >
        <VistaModalUnidadOrganizacional
          organismo={organismoEditar}
          organismoPadre={organismoPadre}
          accionCorrecta={() => {
            cerrarModalOrganismo()
            setOrganismoEditar(null)
            actualizarOrganigrama(false)
          }}
          accionCancelar={cerrarModalOrganismo}
        />
      </CustomDialog>
      <Box>
        {dependencias?.nombre && (
          <BaseTree
            loading={loading}
            mostrarUnidades={mostrarUnidades}
            data={dependencias}
            agregarDependencia={(organismoPadre: nodoType) => {
              setOrganismoPadre(organismoPadre)
              agregarOrganismoModal()
            }}
            editarDependencia={(organismo: nodoType) => {
              editarOrganismoModal(organismo)
            }}
            inactivarDependencia={(organismo: nodoType) => {
              accionActivarInactivar(organismo)
            }}
            onClickItem={(organismo: nodoType) => {
              setOrganismoListarCargos({
                id: organismo.id,
                idRegional: {
                  key: organismo?.idRegional,
                  label: organismo?.nombreRegional,
                  value: organismo?.idRegional,
                },
                nombre: organismo.nombre,
                sigla: organismo.sigla,
                estado: organismo.estado,
              })
              listarCargosOrganismo(organismo)
            }}
            actualizarVista={() => actualizarOrganigrama(true)}
            componenteSplitPane={
              <TablaCargos
                flexDirectionColumn={true}
                mostrarFiltroOrganismo={false}
                mostrarFiltroRegional={false}
                organismo={organismoListarCargos}
                mostrarCardsEnTabla={true}
                mensajeSinRegistros={
                  'Esta unidad organizacional aún no tiene cargos registrados.'
                }
              />
            }
            regionales={regionales}
          />
        )}
      </Box>
    </>
  )
}
