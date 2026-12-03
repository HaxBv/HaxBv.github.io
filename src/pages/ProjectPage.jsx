import { useParams } from 'react-router-dom';
import { ProjectHero } from '../components/project/ProjectHero';
import { ProjectNeighbors } from '../components/project/ProjectNeighbors';
import { ProjectSections } from '../components/project/ProjectSections';
import { getProjectBySlug, getProjectNeighbors, projects } from '../data/projects';
import { localizeProject } from '../data/projectCopy';
import { useLocale } from '../lib/locale';
import { NotFoundPage } from './NotFoundPage';
import styles from './ProjectPage.module.css';

export function ProjectPage() {
  const { slug } = useParams();
  const locale = useLocale();
  const baseProject = getProjectBySlug(slug);

  if (!baseProject) {
    return <NotFoundPage />;
  }
  const project = localizeProject(baseProject, locale);

  const projectIndex = projects.findIndex((item) => item.slug === project.slug);
  const { next, previous } = getProjectNeighbors(project.slug);

  return (
    <article className={styles.page} data-frame={project.theme.frameVariant}>
      <div className={styles.content}>
        <ProjectHero index={projectIndex} project={project} total={projects.length} />
        <ProjectSections project={project} />
        {project.sections.moreProjects !== false ? (
          <ProjectNeighbors next={next && localizeProject(next, locale)} previous={previous && localizeProject(previous, locale)} />
        ) : null}
      </div>
    </article>
  );
}
