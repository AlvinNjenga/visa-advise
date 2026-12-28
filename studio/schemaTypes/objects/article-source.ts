import {LinkIcon} from '@sanity/icons/Link'
import {defineField, defineType} from 'sanity'

export const articleSource = defineType({
  name: 'articleSource',
  title: 'Source',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Name of the publication, guidance or other authoritative source.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      validation: (rule) => rule.required().uri({scheme: ['http', 'https']}),
    }),
  ],
  preview: {select: {title: 'title', subtitle: 'url'}},
})
