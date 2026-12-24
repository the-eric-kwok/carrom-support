const language = document.querySelector('.language')
const toc = document.querySelector('.toc')
if (toc) {
  const desktop = matchMedia('(min-width: 781px)')
  toc.open = desktop.matches
  desktop.addEventListener('change', event => { toc.open = event.matches })
}
document.addEventListener('click', event => {
  if (!language.contains(event.target)) language.open = false
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && language.open) {
    language.open = false
    language.querySelector('summary').focus()
  }
})
language.addEventListener('focusout', event => {
  if (event.relatedTarget && !language.contains(event.relatedTarget)) language.open = false
})
