// Keep filter and page choices when the learner comes back from an activity.
// GitHub Pages uses hash routes, while Next serves the same paths directly.
export function rememberPractice(values: Record<string, string>) {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(values)) {
    if (value) query.set(name, value)
  }
  const prefix = window.location.hash.startsWith('#/') ? '#' : ''
  window.history.replaceState(null, '', prefix + '/practice?' + query.toString())
}
