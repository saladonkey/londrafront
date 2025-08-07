import React, { useMemo } from 'react'
import {
  ClassicEditor,
  Alignment,
  Autoformat,
  AutoImage,
  AutoLink,
  Autosave,
  BalloonToolbar,
  Base64UploadAdapter,
  BlockQuote,
  Bold,
  Bookmark,
  Essentials,
  FindAndReplace,
  FontBackgroundColor,
  FontSize,
  FullPage,
  GeneralHtmlSupport,
  Heading,
  Highlight,
  HorizontalLine,
  HtmlComment,
  HtmlEmbed,
  ImageBlock,
  ImageCaption,
  ImageInline,
  ImageInsert,
  ImageInsertViaUrl,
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
  MediaEmbed,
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
} from 'ckeditor5'
import 'ckeditor5/ckeditor5.css'
import { CKEditor } from '@ckeditor/ckeditor5-react'
import { imprimir } from '@/utils/imprimir'
import {
  Box,
  CircularProgress,
  FormHelperText,
  InputLabel,
} from '@mui/material'
import { Control, Controller, FieldValues, FieldPath } from 'react-hook-form'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import Typography from '@mui/material/Typography'
import { Variant } from '@mui/material/styles/createTypography'
// @ts-expect-error
import coreTranslations from 'ckeditor5/translations/es.js'

type ICKEditorProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  onChange?: (value: any) => void
  onBlur?: (value: any) => void
  onFocus?: (value: any) => void
  loading?: boolean
  disabled?: boolean
  name: TName
  control: Control<TFieldValues>
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  label?: string
  labelVariant?: Variant
  placeholder: string
}

const LICENSE_KEY = 'GPL'

const FormInputEditor = <
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  onChange,
  onBlur,
  onFocus,
  rules,
  loading = false,
  disabled = false,
  label,
  labelVariant = 'subtitle2',
  placeholder = '',
}: ICKEditorProps<TFieldValues, TName>) => {
  const editorConfig = useMemo<EditorConfig | null>(() => {
    return {
      toolbar: {
        items: [
          'heading',
          'lineHeight',
          '|',
          'bold',
          'italic',
          'underline',
          'strikethrough',
          'subscript',
          'superscript',
          '|',
          'alignment',
          'bulletedList',
          'numberedList',
          'todoList',
          'outdent',
          'indent',
          '|',
          'undo',
          'redo',
          '|',
          'insertImage',
          'mediaEmbed',
          'insertTable',
          'link',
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
          'horizontalLine',
          'pageBreak',
          'bookmark',
          'highlight',
          'blockQuote',
          // 'codeBlock',
          'htmlEmbed',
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
        Autoformat,
        AutoImage,
        AutoLink,
        Autosave,
        BalloonToolbar,
        Base64UploadAdapter,
        BlockQuote,
        Bold,
        Bookmark,
        // Code,
        // CodeBlock,
        Essentials,
        FindAndReplace,
        FontBackgroundColor,
        // FontColor,
        // FontFamily,
        FontSize,
        FullPage,
        GeneralHtmlSupport,
        Heading,
        Highlight,
        HorizontalLine,
        HtmlComment,
        HtmlEmbed,
        ImageBlock,
        ImageCaption,
        ImageInline,
        ImageInsert,
        ImageInsertViaUrl,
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
        MediaEmbed,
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
        options: [0.5, 1, 1.5, 2, 2.5],
      },
      balloonToolbar: [
        'bold',
        'italic',
        '|',
        'link',
        'insertImage',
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
    } as EditorConfig
  }, [placeholder])

  return (
    <>
      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="40vh"
        >
          <CircularProgress />
        </Box>
      ) : (
        <div>
          <InputLabel htmlFor={id}>
            <Typography variant={labelVariant} sx={{ color: 'text.primary' }}>
              {label}
            </Typography>
          </InputLabel>
          <Controller
            name={name}
            control={control}
            render={({ field, fieldState: { error } }) => (
              <>
                {editorConfig && (
                  <CKEditor
                    id={id}
                    editor={ClassicEditor}
                    config={editorConfig}
                    data={field.value}
                    onReady={(editor) => {
                      imprimir('CKEditor está listo para usarse!', editor)
                    }}
                    onChange={(event, editor) => {
                      const data = editor.getData()
                      onChange && onChange(event)
                      imprimir({ event, editor, data })
                      field.onChange(editor.getData())
                    }}
                    onBlur={(event, editor) => {
                      imprimir('Blur CKEditor.', editor)
                      onBlur && onBlur(editor)
                    }}
                    onFocus={(event, editor) => {
                      imprimir('Focus CKEditor.', editor)
                      onFocus && onFocus(editor)
                    }}
                    disabled={disabled}
                  />
                )}
                {!!error && (
                  <FormHelperText error>{error?.message}</FormHelperText>
                )}
              </>
            )}
            rules={rules}
          />
        </div>
      )}
    </>
  )
}

export default FormInputEditor
