import { useState, useEffect, useRef, useMemo } from 'react'
import { CKEditor } from '@ckeditor/ckeditor5-react'
import {
  ClassicEditor,
  Alignment,
  Autoformat,
  AutoLink,
  Autosave,
  BalloonToolbar,
  BlockQuote,
  Bold,
  Bookmark,
  Essentials,
  FindAndReplace,
  FontBackgroundColor,
  FontSize,
  FullPage,
  GeneralHtmlSupport,
  ImageBlock,
  ImageCaption,
  ImageInline,
  ImageResize,
  ImageStyle,
  ImageTextAlternative,
  ImageToolbar,
  ImageUpload,
  Indent,
  IndentBlock,
  Italic,
  Link,
  List,
  ListProperties,
  Markdown,
  PageBreak,
  Paragraph,
  PasteFromMarkdownExperimental,
  PasteFromOffice,
  RemoveFormat,
  ShowBlocks,
  SpecialCharacters,
  SpecialCharactersArrows,
  SpecialCharactersCurrency,
  SpecialCharactersEssentials,
  SpecialCharactersLatin,
  SpecialCharactersMathematical,
  SpecialCharactersText,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  TableCaption,
  TableCellProperties,
  TableColumnResize,
  TableProperties,
  TableToolbar,
  TextTransformation,
  TodoList,
  Underline,
  WordCount,
  EditorConfig,
  Clipboard,
  LinkImage,
  AutoImage,
} from 'ckeditor5'
import 'ckeditor5/ckeditor5.css'
// @ts-expect-error
import coreTranslations from 'ckeditor5/translations/es.js'
import { useDebouncedCallback } from 'use-debounce'
import { useTheme } from '@mui/material'
import { LineHeight } from '@rickx/ckeditor5-line-height'

import './styles.css'
import { imprimir } from '@/utils/imprimir'
import UploadAdapterCKeditor from './uploadAdapter'
import { useAlerts } from '@/hooks'
import { useAuth } from '@/context/AuthProvider'

type Props = {
  id: string
  onChange?: (value: string) => void
  disabled?: boolean
  value?: string
  defaultValue?: string
  ocultarToolbar?: boolean
  ocultarBordes?: boolean
  placeholder?: string
  mostrarCantidadPalabras?: boolean
}

const LICENSE_KEY = 'GPL'
const CKEditorComponente = ({
  id,
  value,
  defaultValue,
  onChange,
  disabled = false,
  ocultarToolbar = false,
  ocultarBordes = false,
  placeholder,
  mostrarCantidadPalabras = false,
}: Props) => {
  const editorContainerRef = useRef(null)
  const editorRef = useRef(null)
  const editorWordCountRef = useRef<HTMLDivElement>(null)
  const styleRef = useRef<HTMLStyleElement | null>(null)

  const { Alerta } = useAlerts()
  const { obtenerConfigGlobal } = useAuth()
  const configGlobal = obtenerConfigGlobal()

  const [html, setHtml] = useState(defaultValue || '')
  const theme = useTheme()

  const handleChange = (
    _event: unknown,
    editor?: { getData: () => string }
  ) => {
    if (onChange && editor) {
      onChange(editor.getData())
    }
  }

  // Debounce para evitar llamadas excesivas
  const debouncedHandleOnChange = useDebouncedCallback(handleChange, 500)

  // Sincroniza el estado con `value`
  useEffect(() => {
    if (typeof value === 'string') setHtml(value)
  }, [value])

  // Agregar estilos si ocultarBordes está activo
  useEffect(() => {
    if (ocultarBordes && !styleRef.current) {
      const style = document.createElement('style')
      style.innerHTML = `
				#${id}-div-CKeditor .ck.ck-editor__main > .ck-editor__editable:not(.ck-focused) { border: none; }
				#${id}-div-CKeditor .ck-widget__selection-handle { display: none; }
				#${id}-div-CKeditor .ck-rounded-corners .ck.ck-editor__top .ck-sticky-panel .ck-sticky-panel__content { border: none; }
			`
      document.head.appendChild(style)
      styleRef.current = style
    }

    return () => {
      if (styleRef.current) {
        document.head.removeChild(styleRef.current)
        styleRef.current = null
      }
    }
  }, [ocultarBordes, id])

  // Configuración del editor
  const editorConfig = useMemo<EditorConfig | null>(() => {
    return {
      toolbar: ocultarToolbar
        ? {}
        : {
            items: [
              // 'heading',
              // '|',
              'bold',
              'italic',
              'underline',
              'strikethrough',
              '|',
              'lineHeight',
              'alignment',
              'bulletedList',
              'numberedList',
              'todoList',
              '|',
              'insertTable',
              'insertImage',
              // 'mediaEmbed',
              'link',
              '|',
              'outdent',
              'indent',
              'undo',
              'redo',
              '|',
              'fontSize',
              // 'fontFamily',
              // 'fontColor',
              'fontBackgroundColor',
              // 'code',
              'selectAll',
              'removeFormat',
              '|',
              'specialCharacters',
              // 'horizontalLine',
              'pageBreak',
              'bookmark',
              // 'highlight',
              'blockQuote',
              // 'codeBlock',
              // 'htmlEmbed',
              '|',
              'subscript',
              'superscript',
              '|',
              // 'sourceEditing',
              'showBlocks',
              'findAndReplace',
              '|',
            ],
            shouldNotGroupWhenFull: false,
          },
      plugins: [
        Alignment,
        LineHeight,
        Autoformat,
        AutoImage,
        AutoLink,
        Autosave,
        BalloonToolbar,
        // Base64UploadAdapter,
        BlockQuote,
        Bold,
        Bookmark,
        // Code,
        // CodeBlock,
        Clipboard,
        Essentials,
        FindAndReplace,
        FontBackgroundColor,
        // FontColor,
        // FontFamily,
        FontSize,
        FullPage,
        GeneralHtmlSupport,
        // Heading, Highlight, HorizontalLine, HtmlComment, HtmlEmbed,
        ImageBlock,
        ImageCaption,
        ImageInline,
        // ImageInsert,
        // ImageInsertViaUrl,
        ImageResize,
        ImageStyle,
        ImageTextAlternative,
        ImageToolbar,
        ImageUpload,
        Indent,
        IndentBlock,
        Italic,
        Link,
        LinkImage,
        List,
        ListProperties,
        Markdown,
        // MediaEmbed,
        PageBreak,
        Paragraph,
        PasteFromMarkdownExperimental,
        PasteFromOffice,
        RemoveFormat,
        ShowBlocks,
        // SourceEditing,
        SpecialCharacters,
        SpecialCharactersArrows,
        SpecialCharactersCurrency,
        SpecialCharactersEssentials,
        SpecialCharactersLatin,
        SpecialCharactersMathematical,
        SpecialCharactersText,
        Strikethrough,
        Subscript,
        Superscript,
        Table,
        TableCaption,
        TableCellProperties,
        TableColumnResize,
        TableProperties,
        TableToolbar,
        TextTransformation,
        TodoList,
        Underline,
        WordCount,
      ],
      lineHeight: {
        options: [1, 1.15, 1.5, 2.0],
      },
      balloonToolbar: [
        'bold',
        'italic',
        'fontSize',
        '|',
        'link',
        '|',
        'bulletedList',
        'numberedList',
      ],
      fontFamily: { supportAllValues: true },
      fontSize: {
        options: [10, 12, 14, 'default', 18, 20, 22],
        supportAllValues: true,
      },
      heading: {
        options: [
          'paragraph',
          'heading1',
          'heading2',
          'heading3',
          'heading4',
          'heading5',
          'heading6',
        ].map((h) => ({
          model: h,
          view: h,
          title: `Heading ${h.slice(-1)}`,
          class: `ck-heading_${h}`,
        })),
      },
      htmlSupport: {
        allow: [
          { name: /^.*$/, styles: true, attributes: true, classes: true },
        ],
      },
      image: {
        toolbar: [
          'toggleImageCaption',
          'imageTextAlternative',
          '|',
          'imageStyle:inline',
          'imageStyle:wrapText',
          'imageStyle:breakText',
          '|',
          'resizeImage',
        ],
        upload: {
          showUploadError: false,
        },
      },
      licenseKey: LICENSE_KEY,
      link: {
        addTargetToExternalLinks: true,
        defaultProtocol: 'https://',
        decorators: {
          toggleDownloadable: {
            mode: 'manual',
            label: 'Downloadable',
            attributes: { download: 'file' },
          },
        },
      },
      list: { properties: { styles: true, startIndex: true, reversed: true } },
      placeholder,
      table: {
        contentToolbar: [
          'tableColumn',
          'tableRow',
          'mergeTableCells',
          'tableProperties',
          'tableCellProperties',
        ],
      },
      translations: [coreTranslations],
      language: {
        ui: 'es',
        content: 'es',
      },
      extraPlugins: [UploadAdapterCKeditor],
      removePlugins: ['Base64UploadAdapter'],
    } as unknown as EditorConfig
  }, [ocultarToolbar, placeholder])

  return (
    <div className="main-container">
      <div
        className="editor-container editor-container_classic-editor"
        ref={editorContainerRef}
      >
        <div
          id={`${id}-div-CKeditor`}
          className={
            theme.palette.mode === 'dark' ? 'ck-editor__link_dark' : ''
          }
          ref={editorRef}
          style={{ pointerEvents: disabled ? 'none' : undefined }}
        >
          {editorConfig && (
            <CKEditor
              id={id}
              onReady={(editor) => {
                const wordCount = editor.plugins.get('WordCount')
                editorWordCountRef.current?.appendChild(
                  wordCount.wordCountContainer
                )
                // Agregar el adaptador de carga de archivos
                editor.plugins.get('FileRepository').createUploadAdapter = (
                  loader
                ) => {
                  return new UploadAdapterCKeditor(
                    loader,
                    (props) => {
                      Alerta({
                        mensaje: props.mensaje,
                        variant: (props.variant as undefined) ?? 'default',
                      })
                    },
                    editor,
                    configGlobal.imagesEditorHTML.tamanioMaximo
                  )
                }

                imprimir('Editor CKeditor listo para usar 📃')
              }}
              onAfterDestroy={() => {
                editorWordCountRef.current?.replaceChildren()
              }}
              editor={ClassicEditor}
              config={editorConfig}
              data={html}
              onChange={debouncedHandleOnChange}
              disabled={disabled}
            />
          )}
          {mostrarCantidadPalabras && (
            <div
              className="editor_container__word-count"
              ref={editorWordCountRef}
            ></div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CKEditorComponente
