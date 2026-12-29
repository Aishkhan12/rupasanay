// Feature flags for the website shell.
//
// Starline is replaced by a WhatsApp group link that the admin sets under
// Settings > Help and Support. All Starline pages, routes and redux wiring are
// still in place — flip this back to `true` to restore them.
export const STARLINE_ENABLED = false

// Fallback used when the admin has not saved a WhatsApp group link yet.
// Leave empty so the link always comes from the admin panel.
export const DEFAULT_WHATSAPP_GROUP_LINK = ''
