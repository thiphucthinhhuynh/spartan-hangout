/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" shows "Continue as Demo User" in a production build (open question Q28). */
  readonly VITE_DEMO_LOGIN?: string;
}
