import {TagIcon} from '@sanity/icons/Tag'
import {defineField, defineType} from 'sanity'
import {slugField} from '../shared/slug-field'

export const category = defineType({
  name: 'category',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    slugField('name', 'Generate a unique URL slug and retain it once used publicly.'),
    defineField({name: 'description', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'name', subtitle: 'description'}},
})
