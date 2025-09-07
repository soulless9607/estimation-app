/// <reference types="vite/client" />

// Declare module for Vue single file components
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ImportMetaEnv {
  readonly VITE_HASURA_ENDPOINT: string
  readonly VITE_HASURA_WS_ENDPOINT: string
  readonly VITE_HASURA_ADMIN_SECRET: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}