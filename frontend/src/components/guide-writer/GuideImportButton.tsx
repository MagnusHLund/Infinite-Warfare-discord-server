import { useRef, type ChangeEvent } from 'react'

interface Props {
  onFilesSelected: (files: FileList | null) => void
}

export default function GuideImportButton({ onFilesSelected }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)

  function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    onFilesSelected(event.currentTarget.files)
    event.currentTarget.value = ''
  }

  return (
    <>
      <button
        className="button button-secondary guide-import-button"
        type="button"
        onClick={() => fileInput.current?.click()}
      >
        Import guide
      </button>
      <input
        ref={fileInput}
        className="guide-image-input"
        type="file"
        accept=".md,text/markdown,image/*"
        multiple
        aria-hidden="true"
        tabIndex={-1}
        onChange={handleFileSelection}
      />
    </>
  )
}
