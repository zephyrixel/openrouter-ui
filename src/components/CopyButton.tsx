import { toast } from 'sonner'
import { CopyButton as CopyControl, type CopyButtonProps } from '../ui'

export function CopyButton(props: CopyButtonProps) {
  return (
    <CopyControl
      onCopied={() => toast.success('Copied to clipboard')}
      onCopyError={() => toast.error('Clipboard unavailable. Select the text to copy it.')}
      {...props}
    />
  )
}
