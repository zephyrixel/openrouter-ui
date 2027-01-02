import { CopyButton as CopyControl, type CopyButtonProps, toast } from '../ui'

export function CopyButton(props: CopyButtonProps) {
  return (
    <CopyControl
      onCopied={() => toast.add({type:'success',title:'Copied to clipboard'})}
      onCopyError={() => toast.add({type:'error',title:'Clipboard unavailable. Select the text to copy it.'})}
      {...props}
    />
  )
}
