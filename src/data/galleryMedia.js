import galleries from 'virtual:project-galleries';

// Key by project slug and exact filename. Text can be a string or { en, es }.
// Fields: title, description, category, alt, order (number), aspect (CSS ratio).
const metadata = {};

export function galleryMedia(slug, { language, t }) {
  const text = (value) => typeof value === 'string' ? value : value?.[language] ?? value?.en ?? value?.es;
  return (galleries[slug] ?? []).map((file) => {
    const details = metadata[slug]?.[file] ?? {};
    const name = file.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]+/, '')
      .replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
    const label = text(details.title) || (name ? name[0].toUpperCase() + name.slice(1) : t('Image'));
    return {
      id: file, src: `${import.meta.env.BASE_URL}images/projects/${slug}/gallery/${encodeURIComponent(file)}`,
      label, caption: text(details.description), category: text(details.category) || t('Image'),
      alt: text(details.alt) || label, order: details.order ?? Infinity, aspect: details.aspect || '4 / 3',
    };
  }).sort((a, b) => a.order - b.order);
}
