import { useCallback, useId, useRef, useState, type ReactNode } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { Button } from './Button.js'
import { Field } from './Field.js'
import styles from './upload.module.css'

export interface ImageUploadProps {
  label: string
  value: File | null
  onChange: (file: File | null) => void
  accept?: readonly string[]
  maxBytes?: number
  disabled?: boolean
  hint?: ReactNode
  error?: ReactNode
  className?: string
  chooseLabel?: string
  removeLabel?: string
  typeError?: string
  sizeError?: string
  onReject?: (reason: 'type' | 'size', file: File) => void
}

function Preview({ file }: { file: File }) {
  const preview = useCallback(
    (image: HTMLImageElement | null) => {
      if (!image) return
      const url = URL.createObjectURL(file)
      image.src = url
      return () => URL.revokeObjectURL(url)
    },
    [file],
  )
  return <img alt="" className={styles.preview} ref={preview} />
}

export function ImageUpload({
  label,
  value,
  onChange,
  accept = ['image/png', 'image/jpeg', 'image/webp'],
  maxBytes = 5 * 1024 * 1024,
  disabled,
  hint,
  error,
  className,
  chooseLabel = 'Choose image',
  removeLabel = 'Remove image',
  typeError = 'Unsupported image type.',
  sizeError = 'This image exceeds the size limit.',
  onReject,
}: ImageUploadProps) {
  const [dragging, setDragging] = useState(false)
  const [failure, setFailure] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const labelId = useId()
  function choose(file?: File) {
    if (!file || disabled) return
    const issue =
      !file.type.startsWith('image/') || !accept.includes(file.type)
        ? 'type'
        : file.size > maxBytes
          ? 'size'
          : null
    if (issue) {
      setFailure(issue === 'type' ? typeError : sizeError)
      onReject?.(issue, file)
      return
    }
    setFailure('')
    onChange(file)
  }
  return (
    <Field
      label={<span id={labelId}>{label}</span>}
      error={error || failure}
      className={className}
      hint={
        hint ??
        accept.map((type) => type.split('/')[1]?.toUpperCase()).join(', ') +
          ' · ' +
          maxBytes / 1048576 +
          ' MB max'
      }
    >
      {(control) => (
        <div
          className={styles.drop}
          data-slot="image-upload"
          data-dragging={dragging || undefined}
          data-disabled={disabled || undefined}
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled) setDragging(true)
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
          }}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            choose(e.dataTransfer.files[0])
          }}
        >
          <input
            type="file"
            hidden
            ref={input}
            accept={accept.join(',')}
            disabled={disabled}
            onChange={(e) => {
              choose(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <Button
            {...control}
            className={styles.choose}
            disabled={disabled}
            variant="ghost"
            onClick={() => input.current?.click()}
            aria-labelledby={labelId + ' ' + labelId + '-action'}
          >
            {value ? <Preview file={value} /> : <ImagePlus />}
            <span>
              <span id={labelId + '-action'}>{chooseLabel}</span>
              {value && <small>{value.name}</small>}
            </span>
          </Button>
          {value && (
            <Button
              size="icon"
              variant="ghost"
              aria-label={removeLabel}
              disabled={disabled}
              onClick={() => {
                setFailure('')
                onChange(null)
              }}
            >
              <Trash2 />
            </Button>
          )}
        </div>
      )}
    </Field>
  )
}
