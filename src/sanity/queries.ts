import { defineQuery } from 'groq';

// Works on an empty dataset and returns no document content.
export const connectivityQuery = defineQuery(`count(*[0...1])`);

const imageFields = /* groq */ `
  alt,
  asset{_ref},
  crop,
  hotspot,
  "dimensions": asset->metadata.dimensions{width, height}
`;

const categoryFields = /* groq */ `
  _id,
  name,
  "slug": slug.current,
  description
`;

export const editorialCategoriesQuery = defineQuery(/* groq */ `
  *[_type == "category"] | order(name asc, _id asc){${categoryFields}}
`);

export const articleBatchSize = 100;

// The cursor is a published document ID, and the slice is deliberately bounded.
export const editorialArticlesQuery = defineQuery(/* groq */ `
  *[_type == "article" && _id > $after] | order(_id asc)[0...${articleBatchSize}]{
    _id,
    title,
    "slug": slug.current,
    contentType,
    excerpt,
    publishedAt,
    lastReviewed,
    featured,
    featuredImage{${imageFields}},
    author->{
      _id,
      name,
      "slug": slug.current,
      professionalTitle,
      bio,
      photo{${imageFields}}
    },
    categories[]->{${categoryFields}},
    body[]{
      _key,
      _type,
      _type == "block" => {...},
      _type == "editorialImage" => {${imageFields}}
    },
    faqs[]{_key, question, answer},
    sources[]{_key, title, url},
    seo{
      metaTitle,
      metaDescription,
      socialImage{${imageFields}}
    }
  }
`);
