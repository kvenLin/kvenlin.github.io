export type TocItem = { id: string; text: string; level: number }

export const slugify = (text: string) =>
  text.trim().toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section'
