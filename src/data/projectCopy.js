import { apocalypse } from './apocalypse';
import { galleryMedia } from './galleryMedia';

export function localizeProject(project, locale) {
  const { language, t } = locale;
  const withGallery = (copy) => copy.galleryFromFolder
    ? { ...copy, gallery: galleryMedia(copy.slug, locale) } : copy;
  if (project.slug === 'apocalypse-morphosis') return withGallery({ ...project, ...apocalypse[language] });
  if (language === 'en') return withGallery(project);

  const { about, gameplay } = project;
  const translateFields = (item, keys) => ({ ...item, ...Object.fromEntries(
    keys.filter(key => typeof item[key] === 'string').map(key => [key, t(item[key])]),
  ) });

  return withGallery({
    ...translateFields(project, ['genre', 'status', 'tagline', 'intro']),
    about: {
      ...translateFields(about, ['title', 'lead']),
      paragraphs: about.paragraphs.map(value => t(value)),
      facts: about.facts.map(fact => translateFields(fact, ['label', 'value'])),
    },
    gameplay: translateFields(gameplay, ['title', 'lead']),
    features: project.features.map(feature => ({
      ...translateFields(feature, ['title', 'description']),
      tags: feature.tags.map(tag => t(tag)),
    })),
    gallery: project.gallery.map(item => translateFields(item, ['label', 'category', 'caption', 'alt'])),
  });
}
