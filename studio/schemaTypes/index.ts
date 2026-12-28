import type {SchemaTypeDefinition} from 'sanity'
import {article} from './documents/article'
import {author} from './documents/author'
import {category} from './documents/category'
import {articleSource} from './objects/article-source'
import {editorialImage} from './objects/editorial-image'
import {faq} from './objects/faq'
import {portableText} from './objects/portable-text'
import {seo} from './objects/seo'

export const schemaTypes: SchemaTypeDefinition[] = [
  article,
  author,
  category,
  editorialImage,
  portableText,
  faq,
  articleSource,
  seo,
]
