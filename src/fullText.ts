const words = import.meta.glob<string>('/posts/**/*.md', { query: '?journal-words', eager: true, import: 'default' })
export default words
