import {defineField} from 'sanity'

export function slugField(source: 'title' | 'name', description: string) {
  return defineField({
    name: 'slug',
    type: 'slug',
    description,
    options: {source, maxLength: 96},
    validation: (rule) => rule.required().custom((slug) => {
      const value = slug?.current
      if (!value) return 'Generate or enter a slug.'
      if (value.length > 96) return 'Keep the slug within 96 characters.'
      return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
        || 'Use lowercase letters and numbers separated by single hyphens.'
    }),
  })
}
