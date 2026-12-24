import type { Api } from '../../shared/item'

declare global {
  interface Window {
    api: Api
  }
}
