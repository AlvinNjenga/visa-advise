import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {LinkIcon} from '@sanity/icons/Link'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {slugField} from '../shared/slug-field'

const contentTypes = [
  {title: 'Blog', value: 'blog'},
  {title: 'Educational resource', value: 'resource'},
]

export const article = defineType({
  name: 'article',
  title: 'Article or resource',
  type: 'document',
  icon: DocumentTextIcon,
  initialValue: {featured: false},
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'publishing', title: 'Publishing'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    {...slugField('title', 'Generate a unique URL slug. Keep it unchanged after publication to preserve links.'), group: 'content'},
    defineField({
      name: 'contentType',
      type: 'string',
      group: 'content',
      description: 'Determines the public URL section. Keep this unchanged after publication.',
      options: {list: contentTypes, layout: 'radio'},
      validation: (rule) => rule.required().custom((value) => {
        return !value || contentTypes.some((contentType) => contentType.value === value)
          || 'Choose Blog or Educational resource.'
      }),
    }),
    defineField({
      name: 'excerpt',
      type: 'text',
      group: 'content',
      rows: 3,
      validation: (rule) => [rule.required(), rule.max(250).warning('Keep the summary concise.')],
    }),
    defineField({name: 'featuredImage', type: 'editorialImage', group: 'content'}),
    defineField({
      name: 'body',
      type: 'portableText',
      group: 'content',
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'faqs',
      title: 'FAQs',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'faq'})],
    }),
    defineField({
      name: 'sources',
      type: 'array',
      group: 'content',
      icon: LinkIcon,
      description: 'Cite official guidance and other authoritative public sources used in this article.',
      of: [defineArrayMember({type: 'articleSource'})],
      validation: (rule) => rule.required().min(1).warning('Add an authoritative source where applicable.'),
    }),
    defineField({
      name: 'author',
      type: 'reference',
      group: 'publishing',
      to: [{type: 'author'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'categories',
      type: 'array',
      group: 'publishing',
      of: [defineArrayMember({type: 'reference', to: [{type: 'category'}]})],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publication date',
      type: 'datetime',
      group: 'publishing',
      description: 'Set the original public release date. This field does not schedule publishing.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'lastReviewed',
      type: 'date',
      group: 'publishing',
      description: 'Date the immigration guidance and sources were most recently checked.',
      validation: (rule) => rule.required().warning('Record when the guidance was last reviewed.'),
    }),
    defineField({
      name: 'featured',
      type: 'boolean',
      group: 'publishing',
      description: 'Highlight this content in future website listings.',
    }),
    defineField({name: 'seo', title: 'SEO metadata', type: 'seo', group: 'seo'}),
  ],
  orderings: [
    {title: 'Publication date (newest first)', name: 'publishedAtDesc', by: [{field: 'publishedAt', direction: 'desc'}]},
    {title: 'Title (A–Z)', name: 'titleAsc', by: [{field: 'title', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', media: 'featuredImage', contentType: 'contentType', author: 'author.name'},
    prepare({title, media, contentType, author}) {
      const label = contentTypes.find(({value}) => value === contentType)?.title || 'Choose content type'
      return {title, media, subtitle: author ? `${label} · ${author}` : label}
    },
  },
})
