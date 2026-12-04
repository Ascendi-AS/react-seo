<picture>
    <img alt="structured data explainer from google.com" width="100%" src="https://raw.githubusercontent.com/Ascendi-AS/react-seo/main/.github/docs/structured-data-explainer.png.webp" />
</picture>

# Rich SEO Results
Type-safe React components for schema.org structured data (JSON-LD) and Google rich results that helps search engines understand your websites better.

## Basic Usage
A good place to start is [google's guide](https://developers.google.com/search/docs/appearance/structured-data/search-gallery) to see recommended

```javascript
import { NewsArticle, person } from '@ascendi/seo'

function App() {
    // Example equivalent to https://developers.google.com/search/docs/appearance/structured-data/article
    return (
        <>
            <title>Title of a News Article</title>
            <NewsArticle
                headline={"Title of a News Article"}
                image={[
                    "https://example.com/photos/1x1/photo.jpg",
                    "https://example.com/photos/4x3/photo.jpg",
                    "https://example.com/photos/16x9/photo.jpg"
                ]}
                datePublished={"2024-01-05T08:00:00+08:00"}
                dateModified={"2024-01-05T08:00:00+08:00"}
                author={[
                    person({ name: "Jane Doe", url: "https://example.com/profile/janedoe123"}),
                    person({ name: "John Doe", url: "https://example.com/profile/johndoe123"}),
                ]}
            />
            <h1>My Website</h1>
        </>
    )
}
```

## Future Work
- Zero-cost warnings for missing recommended props (NODE_ENV === "development" only)
- Handle multiple breadcrumb paths: https://developers.google.com/search/docs/appearance/structured-data/breadcrumb#html_example
- Two or more types on one object, e.g. ["Product", "Car"] for ratings on cars
- Support the math solver type
- Support all subtypes (NewsArticle, Plumber, OnlineStore etc.) -> as extra prop or as separate components
- Enforce "one of" rules
- Describe in CONTRIBUTING.md how to use schema.yml
- Refactor and clean up