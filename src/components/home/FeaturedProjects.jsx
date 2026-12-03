import { projects } from '../../data/projects';
import { localizeProject } from '../../data/projectCopy';
import { site } from '../../data/site';
import { useLocale } from '../../lib/locale';
import { SectionHeading } from '../ui/SectionHeading';
import { ProjectCard } from './ProjectCard';
import styles from './FeaturedProjects.module.css';

export function FeaturedProjects() {
  const locale = useLocale();
  const { t } = locale;
  return (
    <section aria-labelledby="projects-title" className="section" id="projects">
      <div className="container">
        <div className={styles.headingRow}>
          <SectionHeading
            id="projects-title"
            index="01"
            label={t('Selected work')}
            title={t('Featured Projects')}
          >
            {t('Personal and academic projects spanning action, shop management, and card strategy.')}
          </SectionHeading>

          <p className={styles.counter}>
            <span>{String(projects.length).padStart(2, '0')}</span>
            {t('projects')}
          </p>
        </div>

        <div className={styles.grid}>
          {projects.map((project, index) => (
            <ProjectCard
              index={index}
              key={project.slug}
              project={localizeProject(project, locale)}
              summary={site.featured[project.slug] && t(site.featured[project.slug])}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
