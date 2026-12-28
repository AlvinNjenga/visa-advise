import {UserIcon} from '@sanity/icons/User'
import {defineField, defineType} from 'sanity'
import {slugField} from '../shared/slug-field'

export const author = defineType({
  name: 'author',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    slugField('name', 'Generate a unique URL slug and retain it once used publicly.'),
    defineField({name: 'photo', title: 'Profile photograph', type: 'editorialImage'}),
    defineField({name: 'professionalTitle', type: 'string'}),
    defineField({
      name: 'bio',
      title: 'Short biography',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.max(600).warning('Keep the biography concise.'),
    }),
  ],
  preview: {select: {title: 'name', subtitle: 'professionalTitle', media: 'photo'}},
})
