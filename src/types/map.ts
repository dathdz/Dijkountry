import type { Code } from './index'
export interface MapProps {
  start?: Code
  destination?: Code
  route?: Code[]
  alternative?: Code[]
  current?: Code
  onSelect?: (code: Code) => void
  hint?: string
}
