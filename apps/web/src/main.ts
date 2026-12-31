import { mount } from 'svelte'
import App from './App.svelte'

// Links used to be <base>#YYYY-MM-DD.
const old = location.hash.match(/^#(\d{4}-\d{2}-\d{2})$/)
const target = document.getElementById('app')!
if (old) location.replace(`${import.meta.env.BASE_URL}${old[1]}/`)
else if (/^admin\/?$/.test(location.pathname.slice(import.meta.env.BASE_URL.length))) {
  import('./Admin.svelte').then(({ default: Admin }) => mount(Admin, { target }))
} else mount(App, { target })
