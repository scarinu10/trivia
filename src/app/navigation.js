export function getView() {
  return new URLSearchParams(window.location.search).get('view')
}

export function openView(name) {
  const url = new URL(window.location.href)
  url.searchParams.set('view', name)
  window.open(url.toString(), '_blank')
}

export function returnToDashboard() {
  const url = new URL(window.location.href)
  url.searchParams.delete('view')
  window.location.href = url.toString()
}
