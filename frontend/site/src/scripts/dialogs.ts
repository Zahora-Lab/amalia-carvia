/**
 * Diálogos nativos (`<dialog>`) sin framework:
 * - `data-open-dialog="<id>"` en cualquier botón abre el diálogo con ese id.
 * - `data-close-dialog` dentro de un diálogo lo cierra; también Escape y el clic en el fondo.
 * Un único listener delegado sirve para toda la página.
 */
function onClick(event: MouseEvent) {
  const target = event.target instanceof Element ? event.target : null
  if (!target) return

  const opener = target.closest<HTMLElement>('[data-open-dialog]')
  if (opener) {
    const dialog = document.getElementById(opener.dataset.openDialog ?? '')
    if (dialog instanceof HTMLDialogElement) {
      event.preventDefault()
      dialog.showModal()
    }
    return
  }

  const closer = target.closest('[data-close-dialog]')
  if (closer) {
    closer.closest('dialog')?.close()
    return
  }

  // Clic en el fondo: el propio <dialog> recibe el clic fuera de su contenido.
  if (target instanceof HTMLDialogElement && target.open) target.close()
}

document.addEventListener('click', onClick)
