# Architecture and design decisions

## Visual direction

The page uses an editorial split hero with a large serif headline on the left and an arched Westminster photograph on the right. The arch references the architecture in the photograph and gives the opening a recognisable silhouette. A single red action leads to enquiries, and a quieter link takes visitors to the visa routes. On smaller screens the copy leads, followed by the photograph.

| Token | Value | Role |
| --- | --- | --- |
| Navy | `#10294b` | Logo-derived headings and closing section |
| Red | `#bd1730` | Logo-derived primary actions and small accents |
| Paper | `#f6f7f4` | Hero and services background |
| Slate | `#4b5869` | Supporting copy |
| Line | `#d9dfe3` | Section and list dividers |

Palatino-style system serif headings bring a warmer editorial tone, while Segoe UI and system sans-serif handle navigation and body text. The page uses a ruled list for the principles, distinct accents for the visa routes, and a numbered sequence for the application process.

The supplied image was cropped and downsampled to extract the emblem. The name is set in live text using the brief’s spelling. The Westminster photo is presented with a responsive CSS crop. Photo © Colin / Wikimedia Commons, [original photograph](https://commons.wikimedia.org/wiki/File:Palace_of_Westminster_from_the_dome_on_Methodist_Central_Hall.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Architecture

- Vite serves and builds a single React and TypeScript page.
- `src/main.tsx` holds the semantic section components. React state controls the mobile navigation and passes the selected service to the enquiry section.
- `src/content.ts` holds editable content and public configuration.
- `src/styles.css` holds Tailwind CSS theme tokens, responsive layouts and component styles. Motion is limited to the hero entrance and interactive colour changes, with reduced-motion support.
- Native HTML anchors and disclosure controls handle section navigation and FAQ interaction. The enquiry opens a draft in the visitor’s email client when configured. No enquiry data is stored by the site.

## Kenya audience

The hero identifies applicants in Kenya and keeps the Westminster image as a visual reference to the UK. The About section pairs the confirmed Nairobi office location with a supplied street photograph of central Nairobi (nairobi-stock.jpg).

## Service photography

The visa cards use landscape photos that fill the card content width. A clipped lower corner gives each photo a consistent shape, and the focal point is set individually to keep the subject in frame. Each photo is a placeholder. To replace it, update the asset in public and revise the alternative text in src/content.ts if needed.

| Service | Local asset | Photo source |
| --- | --- | --- |
| Visitor | visa-visitor.jpg | User-supplied tourst-image.jpg |
| Spouse and partner | visa-partner.jpg | User-supplied couple-stock-image.jpg |
| Student | visa-student.jpg | [Ifeyinka Adeyemo](https://www.pexels.com/photo/29852930/) |

[Student photo licence](https://www.pexels.com/license/)
