// Runtime defaults for standalone deployments.
// Preserve settings injected by the backend when this file is also served there.
window.settings = window.settings || {}

if (!window.settings.title) window.settings.title = 'V2Board'
if (typeof window.settings.host !== 'string') window.settings.host = ''
if (!window.settings.description) window.settings.description = 'v2board is best'
if (typeof window.settings.background_url !== 'string') window.settings.background_url = ''

window.settings.theme = window.settings.theme || {}
if (!window.settings.theme.sidebar) window.settings.theme.sidebar = 'light'
if (!window.settings.theme.header) window.settings.theme.header = 'dark'
if (!window.settings.theme.color) window.settings.theme.color = 'default'
