import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'

export const editorialImage = defineType({
  name: 'editorialImage',
  title: 'Editorial image',
  type: 'image',
  icon: ImageIcon,
  options: {hotspot: true, storeOriginalFilename: false},
  fields: [
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'string',
      description: 'Describe the image for people who cannot see it.',
      validation: (rule) => rule.required(),
    }),
  ],
  validation: (rule) => rule.custom((value) => {
    if (!value) return true
    return Boolean(value.asset?._ref) || 'Select an image or remove this image field.'
  }),
})
