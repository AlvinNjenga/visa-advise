import {SearchIcon} from '@sanity/icons/Search'
import {defineField, defineType} from 'sanity'

export const seo = defineType({
  name: 'seo',
  title: 'SEO metadata',
  type: 'object',
  icon: SearchIcon,
  fields: [
    defineField({
      name: 'metaTitle',
      type: 'string',
      description: 'Optional search title. The article title is the fallback.',
      validation: (rule) => rule.max(60).warning('Aim for 60 characters or fewer.'),
    }),
    defineField({
      name: 'metaDescription',
      type: 'text',
      rows: 3,
      description: 'Optional search description. The article excerpt is the fallback.',
      validation: (rule) => rule.max(160).warning('Aim for 160 characters or fewer.'),
    }),
    defineField({
      name: 'socialImage',
      title: 'Social sharing image',
      type: 'editorialImage',
      description: 'Optional image for shared links. The featured image is the fallback.',
    }),
  ],
  preview: {select: {title: 'metaTitle', subtitle: 'metaDescription', media: 'socialImage'}},
})
