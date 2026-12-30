import { useMemo, useRef, useState } from 'react'
import { Check, Link2, Upload } from 'lucide-react'
import Sheet, { SheetHeader } from '../components/ui/Sheet'
import { useToast } from '../context/ToastContext'
import { ASSET_LIBRARY, assetFolder } from './assets'
import { fileToDataUrl } from './ui'
import { cx } from '../utils/format'

const FOLDERS = ['all', 'men', 'women', 'kids', 'summer', 'winter', 'banners']

/** Choose images from /public/assets, paste a URL, or upload from the computer (stored as compressed data URLs). */
export default function ImagePicker({ open, onClose, onPick, selected = [], multiple = true, title = 'Image library' }) {
  const toast = useToast()
  const [folder, setFolder] = useState('all')
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  const list = useMemo(() => ASSET_LIBRARY.filter((src) => folder === 'all' || assetFolder(src) === folder), [folder])

  const pick = (src) => {
    onPick(src)
    if (!multiple) onClose()
  }

  const onFiles = async (files) => {
    setBusy(true)
    try {
      for (const f of Array.from(files)) {
        // eslint-disable-next-line no-await-in-loop
        const data = await fileToDataUrl(f)
        onPick(data)
      }
      toast({ title: `${files.length} image${files.length > 1 ? 's' : ''} uploaded` })
      if (!multiple) onClose()
    } catch (e) {
      toast({ tone: 'error', title: 'Upload failed', description: e.message })
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <Sheet open={open} onClose={onClose} side="right" title={title} className="!max-w-2xl">
      <SheetHeader title={title} onClose={onClose} />
      <div className="space-y-4 border-b border-greige px-6 py-5">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="btn btn-dark btn-sm"
          >
            <Upload size={14} /> {busy ? 'Processing…' : 'Upload from computer'}
          </button>
          <input ref={fileRef} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => e.target.files?.length && onFiles(e.target.files)} />
        </div>
        <form
          className="flex items-center gap-2 border border-greige bg-white px-3"
          onSubmit={(e) => {
            e.preventDefault()
            // rendered in a portal, but React still bubbles submit to a parent <form> (e.g. ProductForm)
            e.stopPropagation()
            if (!/^(https?:\/\/|\/)/.test(url.trim())) return toast({ tone: 'error', title: 'Enter an image URL starting with https:// or /' })
            pick(url.trim())
            setUrl('')
          }}
        >
          <Link2 size={14} className="text-stone" />
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL" className="h-10 flex-1 bg-transparent text-sm focus:outline-none" />
          <button type="submit" className="text-[10px] tracking-[0.2em] uppercase hover:text-bronze">
            Add
          </button>
        </form>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {FOLDERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFolder(f)}
              className={cx(
                'h-8 shrink-0 border px-3 text-[10px] tracking-[0.18em] uppercase',
                folder === f ? 'border-charcoal bg-charcoal text-ivory' : 'border-greige bg-white hover:border-charcoal',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <div className="grid flex-1 grid-cols-3 content-start gap-3 overflow-y-auto p-6 sm:grid-cols-4">
        {list.map((src) => {
          const on = selected.includes(src)
          return (
            <button
              key={src}
              type="button"
              onClick={() => pick(src)}
              className={cx('group relative overflow-hidden border-2 transition-colors', on ? 'border-charcoal' : 'border-transparent hover:border-stone')}
              title={src}
            >
              <img src={src} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
              {on && (
                <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full bg-charcoal text-ivory">
                  <Check size={13} />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </Sheet>
  )
}
