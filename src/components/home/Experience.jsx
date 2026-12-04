import { site } from '../../data/site';
import { useLocale } from '../../lib/locale';
import { SectionHeading } from '../ui/SectionHeading';
import styles from './Experience.module.css';

export function Experience() {
  const { t } = useLocale();
  const { experience } = site;

  return (
    <section aria-labelledby="experience-title" className="section" id="experience">
      <div className={`${styles.inner} container`}>
        <div>
          <SectionHeading id="experience-title" index="04" label={t('Experience')} title={t('Experience & Collaboration')}>
            {t(experience.lead)}
          </SectionHeading>
          <div className={styles.copy}>
            {experience.games.map(({ title, year, description, href }) => (
              <article key={title}>
                <h3><a href={href}>{title}</a> · {year}</h3>
                <p>{t(description)}</p>
              </article>
            ))}
          </div>
        </div>
        <p className={styles.highlight}>
          <strong>{experience.games.length}</strong>{' '}
          <span>{t('Game Jam Participations')}</span>
        </p>
      </div>
    </section>
  );
}
