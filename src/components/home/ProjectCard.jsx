import { Link } from 'react-router-dom';
import { themeToCssVars } from '../../lib/theme';
import { useLocale } from '../../lib/locale';
import { ProjectBackdrop } from '../project/ProjectBackdrop';
import { PixelSprite } from '../ui/PixelSprite';
import { StatusBadge } from '../ui/StatusBadge';
import styles from './ProjectCard.module.css';

export function ProjectCard({ project, index, summary }) {
  const { t } = useLocale();
  const projectVars = themeToCssVars(project.theme);

  return (
    <article className={styles.card}>
      <Link
        aria-label={t('Open the {project} project page', { project: project.title })}
        className={styles.link}
        to={`/projects/${project.slug}`}
      >
        <div className={styles.preview} style={projectVars}>
          <ProjectBackdrop compact project={project} />
          <span aria-hidden="true" className={styles.number}>
            {String(index + 1).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className={styles.sigil}>
            <PixelSprite variant={project.theme.motif} />
          </span>
          <span className={styles.previewLabel}>{t('ENVIRONMENT PREVIEW')}</span>
        </div>

        <div className={styles.body}>
          <div className={styles.topline}>
            <StatusBadge status={project.status} statusKey={project.statusKey} />
            <span aria-hidden="true" className={styles.arrow}>
              ↗
            </span>
          </div>

          <h3 className={styles.title}>{project.title}</h3>
          <p className={styles.note}>{summary || project.tagline}</p>

          <span className={styles.cta}>
            {t('Open project')} <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </article>
  );
}
