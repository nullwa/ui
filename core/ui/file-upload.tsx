'use client'

import { type ChangeEvent, type ClipboardEvent, type DragEvent, type FC, type FormEvent, type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { tm, cva, type VariantProps } from '@/core/utils/tw-merge'

/**
 * // core/ui/file-upload.tsx
 * Figma source: → File upload;
 *
 * A file field, built like Input: a label, the field (a dropzone), and a hint or an error under it.
 * Drop files on it, click it (or press Enter or Space) to browse, or paste files while it has focus.
 * Each file gets a row: a preview or a type icon, its name and size, then its progress, a check when it's done,
 * or a reason when it can't be used.
 *
 * Files are checked against `accept`, `maxSize` and `maxFiles` as they arrive; a file that fails stays listed
 * with the reason, so the person sees what happened, and is never uploaded. Give `action` (a URL or a server action)
 * or `onUpload` to upload each good file as it's added; without them, the files are only collected, and with `name`
 * they're sent with the form like a plain `<input type='file'>`. `required` blocks the form until a good file is in.
 */
const FileUpload: FC<Props> = ({
  label,
  labels: labelsProp,
  description,
  error,
  placeholder,
  hint,
  variant,
  state,
  size,
  radius,
  id,
  name,
  accept,
  multiple = true,
  maxSize,
  maxFiles,
  required,
  disabled,
  value,
  defaultValue,
  onChange,
  action,
  onUpload,
  className,
  ...aria
}) => {
  const autoId = useId()
  const inputId = id ?? autoId
  const labelId = `${inputId}-label`
  const placeholderId = `${inputId}-placeholder`
  const t = { ...LABELS, ...labelsProp }
  const hintId = `${inputId}-hint`
  const descriptionId = `${inputId}-description`
  const messageId = `${inputId}-message`

  const inputRef = useRef<HTMLInputElement>(null)
  const zoneRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // the list: controlled through `value`, or kept here
  const [own, setOwn] = useState<FileUploadItem[]>(defaultValue ?? [])
  const items = value ?? own
  const latest = useRef(items)
  latest.current = items
  const commit = (next: FileUploadItem[]) => {
    latest.current = next
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }

  // upload progress, per file id
  const [uploads, setUploads] = useState<Record<string, Upload>>({})
  const controllers = useRef(new Map<string, AbortController>())
  const patch = (key: string, next: Partial<Upload>) => setUploads((all) => ({ ...all, [key]: { ...(all[key] ?? { status: 'uploading' }), ...next } }))

  // rows on their way out: they fold away before they leave the list
  const [leaving, setLeaving] = useState<Set<string>>(new Set())
  const [dragging, setDragging] = useState(false)
  const depth = useRef(0)
  // what the live region says: added, uploaded, failed, removed
  const [announcement, setAnnouncement] = useState('')
  // the browser's message for `required`, shown once the form was submitted, gone as soon as a good file is in
  const [message, setMessage] = useState<string>()

  // `onUpload` wins; else `action` posts each file, like a form's action
  const upload = onUpload ?? (action ? (file: File, helpers: UploadHelpers) => send(action, name ?? 'file', file, helpers) : undefined)

  // abort everything still running when the component goes
  useEffect(() => () => controllers.current.forEach((c) => c.abort()), [])

  // the hidden input carries the good files: `required` sees them, and with `name` a plain form submit sends them
  useEffect(() => {
    const input = inputRef.current
    if (!input || typeof DataTransfer === 'undefined') return
    const transfer = new DataTransfer()
    for (const item of items) if (!item.error) transfer.items.add(item.file)
    input.files = transfer.files
    if (transfer.files.length) setMessage(undefined)
  }, [items])

  // a form reset empties the list and clears the message, as it empties a file input
  useEffect(() => {
    const form = inputRef.current?.form
    if (!form) return
    const reset = () => {
      controllers.current.forEach((c) => c.abort())
      controllers.current.clear()
      setMessage(undefined)
      setUploads({})
      commit([])
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  })

  const start = (item: FileUploadItem) => {
    if (!upload) return
    controllers.current.get(item.id)?.abort()
    const controller = new AbortController()
    controllers.current.set(item.id, controller)
    // progress stays unknown until the upload reports some
    setUploads((all) => ({ ...all, [item.id]: { status: 'uploading' } }))

    let reported = 0
    const onProgress = (percent: number) => {
      if (controller.signal.aborted) return
      // clamped, and never backwards
      reported = Math.max(reported, Math.min(100, Math.max(0, percent)))
      patch(item.id, { progress: reported })
    }

    upload(item.file, { onProgress, signal: controller.signal }).then(
      () => {
        if (controller.signal.aborted) return
        controllers.current.delete(item.id)
        patch(item.id, { status: 'done', progress: 100 })
        setAnnouncement(`${item.file.name} uploaded.`)
      },
      () => {
        if (controller.signal.aborted) return
        controllers.current.delete(item.id)
        patch(item.id, { status: 'failed' })
        setAnnouncement(`${item.file.name} could not be uploaded.`)
      }
    )
  }

  const add = (list: FileList | File[] | null) => {
    if (disabled || !list?.length) return
    const incoming = multiple ? [...list] : [...list].slice(0, 1)

    // one file at a time: the new one replaces the old, and anything running stops
    const kept = multiple ? latest.current : []
    if (!multiple) {
      controllers.current.forEach((c) => c.abort())
      controllers.current.clear()
    }

    let room = maxFiles ? maxFiles - kept.filter((item) => !item.error).length : Infinity
    const added = incoming.map((file): FileUploadItem => {
      const reason =
        !matches(file, accept) ? t.wrongType
        : maxSize && file.size > maxSize ? t.tooLarge(formatSize(maxSize))
        : room <= 0 ? t.tooMany(maxFiles!)
        : undefined
      if (!reason) room--
      return { id: `${file.name}-${file.lastModified}-${++counter}`, file, error: reason }
    })

    commit([...kept, ...added])
    added.filter((item) => !item.error).forEach(start)

    const good = added.filter((item) => !item.error).length
    const bad = added.length - good
    setAnnouncement([good && `${good} file${good === 1 ? '' : 's'} added.`, bad && `${bad} file${bad === 1 ? '' : 's'} can’t be used.`].filter(Boolean).join(' '))
  }

  const remove = (item: FileUploadItem) => {
    controllers.current.get(item.id)?.abort()
    controllers.current.delete(item.id)

    // focus moves to the next row's ×, else the previous one's, else the dropzone, so the keyboard keeps its place
    const buttons = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('[data-remove]:not([data-leaving] *)') ?? [])]
    const at = buttons.findIndex((b) => b.dataset.remove === item.id)
    ;(buttons[at + 1] ?? buttons[at - 1] ?? zoneRef.current)?.focus({ preventScroll: true })

    setAnnouncement(`${item.file.name} removed.`)
    setLeaving((all) => new Set(all).add(item.id))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.setTimeout(
      () => {
        setLeaving((all) => {
          const next = new Set(all)
          next.delete(item.id)
          return next
        })
        commit(latest.current.filter((i) => i.id !== item.id))
        setUploads(({ [item.id]: _, ...rest }) => rest)
      },
      reduce ? 0 : 200
    )
  }

  // ─── the dropzone ─────────────────────────────────────────────────────────────
  const browse = () => !disabled && inputRef.current?.click()

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    browse()
  }

  // a depth count, so moving over the dropzone's own children doesn't flicker the highlight
  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    if (disabled || !e.dataTransfer.types.includes('Files')) return
    e.preventDefault()
    depth.current++
    setDragging(true)
  }
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (disabled || !e.dataTransfer.types.includes('Files')) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }
  const handleDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1)
    if (depth.current === 0) setDragging(false)
  }
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    if (disabled) return
    e.preventDefault()
    depth.current = 0
    setDragging(false)
    add(e.dataTransfer.files)
  }
  // pasting a screenshot or copied files, while the dropzone has focus
  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    if (!e.clipboardData.files.length) return
    e.preventDefault()
    add(e.clipboardData.files)
  }

  // the effect above puts the list back into the input after each pick
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => add(e.target.files)

  const handleInvalid = (e: FormEvent<HTMLInputElement>) => {
    // show our message instead of the browser's bubble, and focus the dropzone if it's the first field to fix
    e.preventDefault()
    const el = e.currentTarget
    setMessage(el.validationMessage)
    if (el.form?.querySelector(':invalid') === el) zoneRef.current?.focus()
  }

  const part = PARTS[size ?? 'md']
  const headline = dragging ? t.release : (placeholder ?? (multiple ? t.dropMany : t.drop))
  const shown = error ?? message

  return (
    <div data-slot='file-upload' className={tm('flex w-full min-w-0 flex-col gap-1.5', className)}>
      {label && (
        <label id={labelId} htmlFor={inputId} className={tm('w-fit font-medium text-foreground-primary first-letter:uppercase', size === 'sm' ? 'text-sm' : 'text-base', disabled && 'opacity-60')}>
          {label}
          {required && (
            <span aria-hidden='true' className='ms-0.5 text-error-alt-foreground'>
              *
            </span>
          )}
        </label>
      )}

      <div
        ref={zoneRef}
        role='button'
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-label={aria['aria-label']}
        aria-labelledby={[label ? labelId : aria['aria-labelledby'], !aria['aria-label'] && placeholderId].filter(Boolean).join(' ') || undefined}
        aria-describedby={[hint && hintId, shown ? messageId : description && descriptionId, aria['aria-describedby']].filter(Boolean).join(' ') || undefined}
        data-dragging={dragging || undefined}
        data-invalid={shown ? true : undefined}
        data-disabled={disabled || undefined}
        onClick={browse}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={zone({ variant, state, size, radius })}>
        <span aria-hidden='true' className={tm(ZONE_ICON, part.zoneIcon)}>
          <UploadIcon />
        </span>

        {/* the key remounts the headline when it changes, so the new words slide in */}
        <span className='flex min-w-0 flex-1 flex-col'>
          <span key={headline as string} id={placeholderId} className={tm('font-medium text-field-foreground', SWAP)}>
            {headline}
          </span>
          {hint && (
            <span id={hintId} className='text-foreground-muted wrap-anywhere'>
              {hint}
            </span>
          )}
        </span>

        {/* a cue, not a second button: the whole dropzone is the button */}
        <span aria-hidden='true' className={tm(CUE, part.cue, corner({ radius }))}>
          Browse
        </span>

        {/* the real input: the label's target, the form's value and its `required` check; the dropzone stands in for it */}
        <input
          ref={inputRef}
          id={inputId}
          type='file'
          name={name}
          accept={accept}
          multiple={multiple}
          required={required}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden='true'
          onChange={handleChange}
          onInvalid={handleInvalid}
          onClick={(e) => e.stopPropagation()}
          className='sr-only'
        />
      </div>

      {shown ?
        <p id={messageId} aria-live='polite' className={tm('flex items-start gap-1 text-error-alt-foreground', TEXT)}>
          <svg viewBox='0 0 16 16' fill='currentColor' aria-hidden='true' className='mt-[0.15em] size-[1.1em] shrink-0'>
            <path d='M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 3.25a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V5A.75.75 0 0 1 8 4.25ZM8 12a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z' />
          </svg>
          {shown}
        </p>
      : description && (
          <p id={descriptionId} className={tm('text-foreground-muted', TEXT)}>
            {description}
          </p>
        )
      }

      <ul ref={listRef} aria-label={t.list} hidden={items.length === 0} className='flex flex-col'>
        {items.map((item) => (
          <Row key={item.id} item={item} upload={uploads[item.id]} leaving={leaving.has(item.id)} retry={upload ? () => start(item) : undefined} remove={() => remove(item)} t={t} state={state} size={size} radius={radius} />
        ))}
      </ul>

      {/* read out, never shown: what just happened to the list */}
      <span aria-live='polite' aria-atomic='true' className='sr-only'>
        {announcement}
      </span>
    </div>
  )
}
FileUpload.displayName = 'FileUpload'
export { FileUpload }

// ─── one file ──────────────────────────────────────────────────────────────────
const Row: FC<RowProps> = ({ item, upload, leaving, retry, remove, t, state, size, radius }) => {
  const part = PARTS[size ?? 'md']
  const { file, error } = item
  const status = error ? 'invalid' : (upload?.status ?? 'ready')
  const progress = Math.round(upload?.progress ?? 0)
  // a server action can't report progress: the bar pulses instead of filling
  const known = upload?.progress !== undefined
  const meta =
    status === 'uploading' ?
      known ? t.uploadingPercent(progress)
      : t.uploading
    : status === 'done' ? t.uploaded
    : status === 'failed' ? t.failed
    : undefined

  return (
    // the grid folds the row open as it arrives and shut as it leaves, so the rows below slide
    <li
      data-leaving={leaving || undefined}
      className={tm(
        'grid grid-rows-[1fr] pt-1.5 motion-safe:transition-[grid-template-rows,opacity,padding] motion-safe:duration-200 motion-safe:ease-out motion-safe:starting:grid-rows-[0fr] motion-safe:starting:pt-0 motion-safe:starting:opacity-0',
        leaving && 'grid-rows-[0fr] pt-0 opacity-0 motion-safe:ease-in'
      )}>
      <div className={tm('min-h-0', leaving && 'overflow-hidden')}>
        <div data-status={status} className={tm(row({ size, radius }), status === 'invalid' || status === 'failed' ? 'border-error/40' : null)}>
          <Thumb file={file} broken={status === 'invalid' || status === 'failed'} className={tm(part.thumb, corner({ radius }))} />

          <div className='min-w-0 flex-1'>
            <p title={file.name} className='truncate font-medium text-foreground-primary'>
              {file.name}
            </p>
            <p className={tm('flex min-w-0 items-center tabular-nums', part.meta)}>
              <span className='shrink-0 text-foreground-muted'>{formatSize(file.size)}</span>
              {(meta || error) && (
                <>
                  <span aria-hidden='true' className='px-1.5 text-foreground-muted'>
                    ·
                  </span>
                  {/* the key slides each new status in */}
                  <span key={error ?? status} className={tm('truncate', error || status === 'failed' ? 'text-error-alt-foreground' : 'text-foreground-muted', SWAP)}>
                    {error ?? meta}
                  </span>
                </>
              )}
            </p>

            {/* the bar stays while uploading, then folds away a moment after it's full */}
            {upload && (
              <div
                className={tm(
                  'grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200 motion-safe:ease-out',
                  status === 'uploading' ? 'grid-rows-[1fr]' : tm('grid-rows-[0fr] opacity-0', status === 'done' && 'motion-safe:delay-300')
                )}>
                <div className='min-h-0 overflow-hidden'>
                  <div
                    role='progressbar'
                    aria-label={t.uploadingFile(file.name)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={known ? progress : undefined}
                    className={tm('relative mt-1.5 mb-0.5 overflow-hidden bg-separator-secondary', part.track, corner({ radius }))}>
                    {known || status !== 'uploading' ?
                      <div className={tm('absolute inset-y-0 inset-s-0 motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out', fill({ state }))} style={{ width: `${known ? progress : 100}%` }} />
                    : <div className={tm('absolute inset-0 opacity-60 motion-safe:animate-pulse', fill({ state }))} />}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* done: a check that draws itself; failed: try again */}
          {status === 'done' && (
            <span className={tm('grid shrink-0 place-items-center text-success-alt-foreground', part.button)}>
              <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.75' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path
                  d='m3.5 8.5 3 3 6-7'
                  pathLength={1}
                  className='[stroke-dasharray:1] motion-safe:transition-[stroke-dashoffset] motion-safe:delay-100 motion-safe:duration-300 motion-safe:ease-out motion-safe:starting:[stroke-dashoffset:1]'
                />
              </svg>
            </span>
          )}
          {status === 'failed' && retry && (
            <button type='button' aria-label={t.retry(file.name)} onClick={retry} className={tm(ICON_BUTTON, part.button, corner({ radius }))}>
              <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path d='M13.25 8A5.25 5.25 0 1 1 11.5 4.1' />
                <path d='M13.25 2.75V5.5H10.5' />
              </svg>
            </button>
          )}

          <button type='button' data-remove={item.id} aria-label={t.remove(file.name)} onClick={remove} className={tm(ICON_BUTTON, part.button, corner({ radius }))}>
            <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' aria-hidden='true'>
              <path d='m4.5 4.5 7 7m0-7-7 7' />
            </svg>
          </button>
        </div>
      </div>
    </li>
  )
}

/** an image shows itself; anything else shows an icon for its kind */
const Thumb: FC<{ file: File; broken: boolean; className?: string }> = ({ file, broken, className }) => {
  const image = !broken && file.type.startsWith('image/')
  const [src, setSrc] = useState<string>()

  // a preview URL for the row's life, released when it goes
  useEffect(() => {
    if (!image) return
    const url = URL.createObjectURL(file)
    setSrc(url)
    return () => URL.revokeObjectURL(url)
  }, [file, image])

  return (
    <span aria-hidden='true' className={tm('grid shrink-0 place-items-center overflow-hidden [&_svg]:size-4', broken ? 'bg-error-alt text-error-alt-foreground' : 'bg-surface-secondary text-foreground-muted', className)}>
      {image && src ?
        <img src={src} alt='' className='size-full object-cover' />
      : <KindIcon file={file} />}
    </span>
  )
}

// types
export type FileUploadItem = {
  id: string
  file: File
  /** why the file can't be used; it stays listed, and is never uploaded */
  error?: string
}

type UploadHelpers = {
  /** report progress, from 0 to 100 */
  onProgress: (percent: number) => void
  /** aborted when the file is removed, replaced, or the component goes */
  signal: AbortSignal
}

type Props = VariantProps<typeof zone> & {
  /** a hint under the field, such as what's allowed: "PDF or PNG, up to 10 MB"; an error takes its place while there is one */
  'description'?: string
  /** an error from outside, such as the server's "The file is damaged"; shown and announced at once */
  'error'?: string
  /** the dropzone's words, as an input's placeholder: "Drop files here" by default */
  'placeholder'?: string
  /** the words shown or read out by screen readers; pass the ones to change, such as a translation */
  'labels'?: Partial<typeof LABELS>
  /** a short line inside the dropzone, under its words: "or click to browse", "PNG, JPG or PDF" */
  'hint'?: string
  /** the hidden file input's id, which the label points at */
  'id'?: string
  /** like the input's: ".pdf,image/*,application/zip" */
  'accept'?: string
  /** more than one file; `false` keeps one, a new pick replaces it. Default `true` */
  'multiple'?: boolean
  /** the largest file, in bytes */
  'maxSize'?: number
  /** the most good files the list holds */
  'maxFiles'?: number
  /** sends the good files with the form, like `<input type='file' name>`; also the field name `action` posts under */
  'name'?: string
  /** blocks the form's submit until a good file is in, with the message under the field */
  'required'?: boolean
  'disabled'?: boolean
  /** the list, controlled */
  'value'?: FileUploadItem[]
  /** the list to start with, uncontrolled */
  'defaultValue'?: FileUploadItem[]
  /** the whole next list, on every add and remove (files that can't be used included, with their `error`) */
  'onChange'?: (items: FileUploadItem[]) => void
  /** uploads each good file as it's added, like a form's action: a URL gets a POST with real progress, a server action gets the FormData */
  'action'?: string | ((data: FormData) => Promise<unknown>)
  /** uploads one good file your way, in place of `action`: resolve when it's done, reject when it fails */
  'onUpload'?: (file: File, helpers: UploadHelpers) => Promise<void>
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  'className'?: string
} & ({ label: string } | { 'label'?: undefined; 'aria-label': string } | { 'label'?: undefined; 'aria-labelledby': string }) // without a label it needs a name

type Upload = { status: 'uploading' | 'done' | 'failed'; progress?: number }

type RowProps = Pick<Props, 'state' | 'size' | 'radius'> & {
  t: typeof LABELS
  item: FileUploadItem
  upload?: Upload
  leaving: boolean
  retry?: () => void
  remove: () => void
}

// functions
let counter = 0

/** checks a file against `accept`: ".ext" by name, "type/*" by family, else the exact type */
function matches(file: File, accept?: string) {
  if (!accept) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return accept
    .split(',')
    .map((rule) => rule.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) =>
      rule.startsWith('.') ? name.endsWith(rule)
      : rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1))
      : type === rule
    )
}

/** posts one file under `field`: a URL through XHR, for its upload progress; a server action with the FormData */
function send(action: NonNullable<Props['action']>, field: string, file: File, { onProgress, signal }: UploadHelpers) {
  const data = new FormData()
  data.append(field, file)
  if (typeof action !== 'string') return action(data).then(() => undefined)
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', action)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100)
    xhr.onload = () => (xhr.status < 400 ? resolve() : reject(new Error(`${xhr.status}`)))
    xhr.onerror = () => reject(new Error('network'))
    signal.addEventListener('abort', () => xhr.abort())
    xhr.send(data)
  })
}

/** 512 B, 48 KB, 1 MB, 2.4 MB, 18 MB */
function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let n = bytes / 1024
  let unit = 0
  while (n >= 1024 && unit < units.length - 1) {
    n /= 1024
    unit++
  }
  return `${n >= 10 || unit === 0 ? Math.round(n) : Number(n.toFixed(1))} ${units[unit]}`
}

// consts
/** the words shown and read out, in English; pass `labels` to change them */
const LABELS = {
  drop: 'Drop a file here',
  dropMany: 'Drop files here',
  release: 'Release to add',
  list: 'Selected files',
  wrongType: 'This file type isn’t accepted.',
  tooLarge: (max: string) => `Larger than ${max}.`,
  tooMany: (max: number) => `You can add up to ${max} file${max === 1 ? '' : 's'}.`,
  uploading: 'Uploading…',
  uploadingPercent: (percent: number) => `Uploading ${percent}%`,
  uploadingFile: (name: string) => `Uploading ${name}`,
  uploaded: 'Uploaded',
  failed: 'Upload failed',
  retry: (name: string) => `Retry ${name}`,
  remove: (name: string) => `Remove ${name}`,
}
const PARTS = {
  sm: { text: 'text-sm', zoneIcon: '[&_svg]:size-4', cue: 'h-6 px-1.5 text-sm', thumb: 'size-8', meta: 'text-xs', track: 'h-1', button: 'size-6 [&_svg]:size-3.5' },
  md: { text: 'text-base', zoneIcon: '[&_svg]:size-5', cue: 'h-7 px-2 text-sm', thumb: 'size-9', meta: 'text-sm', track: 'h-1', button: 'size-7 [&_svg]:size-4' },
  lg: { text: 'text-base', zoneIcon: '[&_svg]:size-6', cue: 'h-8 px-2.5 text-base', thumb: 'size-10', meta: 'text-sm', track: 'h-1.5', button: 'size-8 [&_svg]:size-4.5' },
}

/** hint and error lines: always 12px, a step under the field, as on Input */
const TEXT = 'text-sm'

/** the upload arrow lifts 2px while files hover over the dropzone */
const ZONE_ICON =
  'grid shrink-0 place-items-center text-foreground-muted transition-[color,translate] duration-150 ease-out group-hover/zone:text-foreground-primary group-data-dragging/zone:-translate-y-0.5 group-data-dragging/zone:text-current motion-reduce:transition-none'
/** looks like a small outline Button; darkens with the dropzone's hover */
const CUE = 'inline-flex shrink-0 items-center border border-border bg-surface font-medium text-foreground-primary shadow-xs transition-colors duration-120 group-hover/zone:bg-surface-secondary group-data-disabled/zone:hidden'
/** new words fade in and settle 2px down */
const SWAP = 'motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out motion-safe:starting:-translate-y-0.5 motion-safe:starting:opacity-0'
/** remove and retry: ghost icon buttons, with Button's hover, press and focus ring */
const ICON_BUTTON = [
  'grid shrink-0 cursor-pointer place-items-center text-foreground-muted',
  'transition-[color,background-color,scale] duration-120 hover:bg-eclipse/10 hover:text-foreground-primary hover:duration-150 active:duration-90 dark:hover:bg-snow/10',
  'motion-safe:active:scale-95 motion-reduce:active:brightness-90',
  'focus-visible:text-foreground-primary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-current',
].join(' ')

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox='0 0 16 16' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    {children}
  </svg>
)

const UploadIcon = () => (
  <Svg>
    <path d='M4.5 11.25H4a2.75 2.75 0 0 1-.4-5.47 4.25 4.25 0 0 1 8.3-.78A3.25 3.25 0 0 1 12 11.25h-.5' />
    <path d='M8 13.75V7.75M5.75 9.75 8 7.5l2.25 2.25' />
  </Svg>
)

/** a page with a folded corner, marked for its kind: image, text, archive, audio, video, or plain */
const KindIcon: FC<{ file: File }> = ({ file }) => {
  const type = file.type
  const name = file.name.toLowerCase()
  const mark =
    type.startsWith('image/') ? <path d='m5.5 11.5 1.75-2 1.25 1.25 1.75-2.25 1.25 3' />
    : type.startsWith('video/') ? <path d='M6.75 8v3.5L9.75 9.75z' />
    : type.startsWith('audio/') ? <path d='M7 11.25V8l3-.75v3M7 11.25a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm3-.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z' />
    : /zip|compressed|tar|rar|7z/.test(type) || /\.(zip|gz|tgz|rar|7z)$/.test(name) ? <path d='M7.5 7h1M7.5 9h1M7.5 11h1' />
    : type.startsWith('text/') || type === 'application/pdf' || /\.(md|txt|pdf|docx?)$/.test(name) ? <path d='M5.75 8.25h4.5M5.75 10.5h4.5M5.75 12.75h2.5' />
    : null
  return (
    <Svg>
      <path d='M9.25 1.75H4.5a1.25 1.25 0 0 0-1.25 1.25v10a1.25 1.25 0 0 0 1.25 1.25h7a1.25 1.25 0 0 0 1.25-1.25V5.25z' />
      <path d='M9.25 1.75v3.5h3.5' />
      {mark}
    </Svg>
  )
}

// styles
const zone = cva(
  [
    'group/zone relative flex w-full cursor-pointer items-center border border-dashed text-start outline-none',
    // 150ms in on hover, 120ms out; the focus ring comes in with the border, as on Input
    'transition-[background-color,border-color,box-shadow] duration-120 hover:duration-150 focus-visible:ring-3',
    // files over it: the border goes solid in the state colour
    'data-dragging:border-solid',
    'data-invalid:border-error data-invalid:ring-error/20',
    'data-disabled:cursor-not-allowed data-disabled:opacity-60',
  ],
  {
    variants: {
      variant: {
        outline: 'bg-field-background',
        filled: 'bg-surface-secondary hover:bg-field-hover focus-visible:bg-field-focus',
      },
      // `state` colours the border while focused and while files are over it; `success`, `warning` and `info` also colour it at rest
      state: { default: null, brand: null, error: null, success: null, warning: null, info: null },
      size: {
        sm: 'min-h-14 gap-2.5 px-3 py-2.5 text-sm',
        md: 'min-h-16 gap-3 p-3 text-base',
        lg: 'min-h-20 gap-3 p-4 text-base',
      },
      radius: { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg' },
    },
    compoundVariants: [
      // a neutral field: a grey dashed border that darkens on hover (outline), or a quieter one (filled)
      { variant: 'outline', state: ['default', 'brand'], class: 'border-separator-tertiary hover:not-data-disabled:not-data-invalid:not-data-dragging:not-focus-visible:border-foreground-muted' },
      { variant: 'filled', state: ['default', 'brand'], class: 'border-separator-secondary' },
      // ─── states that also colour the resting border ───────────────────────────
      { state: 'error', class: 'border-error ring-error/20 hover:not-data-dragging:not-focus-visible:border-error-hover' },
      { state: 'success', class: 'border-success hover:not-data-invalid:not-data-dragging:not-focus-visible:border-success-hover' },
      { state: 'warning', class: 'border-warning hover:not-data-invalid:not-data-dragging:not-focus-visible:border-warning-hover' },
      { state: 'info', class: 'border-info hover:not-data-invalid:not-data-dragging:not-focus-visible:border-info-hover' },
      // ─── focus and drag colours, by state ─────────────────────────────────────
      {
        state: 'default',
        class:
          'ring-eclipse/15 focus-visible:not-data-invalid:border-eclipse data-dragging:border-eclipse data-dragging:bg-eclipse/5 dark:ring-snow/20 dark:focus-visible:not-data-invalid:border-snow dark:data-dragging:border-snow dark:data-dragging:bg-snow/5',
      },
      { state: 'brand', class: 'ring-brand/20 focus-visible:not-data-invalid:border-brand data-dragging:border-brand data-dragging:bg-brand-alt data-dragging:text-brand-alt-foreground' },
      { state: 'error', class: 'data-dragging:bg-error-alt data-dragging:text-error-alt-foreground' },
      { state: 'success', class: 'ring-success/20 focus-visible:not-data-invalid:border-success data-dragging:border-success data-dragging:bg-success-alt data-dragging:text-success-alt-foreground' },
      { state: 'warning', class: 'ring-warning/20 focus-visible:not-data-invalid:border-warning data-dragging:border-warning data-dragging:bg-warning-alt data-dragging:text-warning-alt-foreground' },
      { state: 'info', class: 'ring-info/20 focus-visible:not-data-invalid:border-info data-dragging:border-info data-dragging:bg-info-alt data-dragging:text-info-alt-foreground' },
    ],
    defaultVariants: { variant: 'outline', state: 'default', size: 'md', radius: 'none' },
  }
)

/** a file's row: the quiet card the library uses for items */
const row = cva('flex items-center border border-border bg-surface shadow-xs', {
  variants: {
    size: {
      sm: 'gap-2.5 p-2 text-sm',
      md: 'gap-3 p-2 text-base',
      lg: 'gap-3 p-2.5 text-base',
    },
    radius: { none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg' },
  },
  defaultVariants: { size: 'md', radius: 'none' },
})

/** the progress fill, in the state colour (as on Slider) */
const fill = cva('', {
  variants: {
    state: {
      default: 'bg-eclipse dark:bg-snow',
      brand: 'bg-brand',
      error: 'bg-error',
      success: 'bg-success',
      warning: 'bg-warning',
      info: 'bg-info',
    },
  },
  defaultVariants: { state: 'default' },
})

/** inner corners: a step tighter than the outer ones, so they nest */
const corner = cva('', {
  variants: { radius: { none: 'rounded-none', sm: 'rounded-xs', md: 'rounded-sm', lg: 'rounded-md' } },
  defaultVariants: { radius: 'none' },
})
