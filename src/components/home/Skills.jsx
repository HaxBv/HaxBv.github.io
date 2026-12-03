import { site } from '../../data/site';
import { useLocale } from '../../lib/locale';
import { SectionHeading } from '../ui/SectionHeading';
import styles from './Skills.module.css';

export function Skills() {
  const { t } = useLocale();
  const { groups } = site.skills;

  return (
    <section aria-labelledby="skills-title" className="section" id="skills">
      <div className="container">
        <SectionHeading id="skills-title" index="02" label={t('Toolkit')} title={t('Skills and tools.')} />
        <div className={styles.grid}>
          {groups.map((group) => (
            <article className={styles.group} key={group.title}>
              <h3>{t(group.title)}</h3>
              {group.note && <p className={styles.note}>{t(group.note)}</p>}
              <ul>
                {group.items.map((item) => <li key={item}>{t(item)}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
