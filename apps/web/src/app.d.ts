declare global {
  namespace App {
    interface PageState {
      /** Open a finished day as practice, without showing its answer first. */
      practise?: boolean
    }
  }
}

export {}
