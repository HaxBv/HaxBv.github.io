import { site } from '../../data/site';
import { useLocale } from '../../lib/locale';
import { PixelSprite } from '../ui/PixelSprite';
import { SectionHeading } from '../ui/SectionHeading';
import styles from './About.module.css';

export function About() {
  const { t } = useLocale();
  const { about } = site;

  return (
    <section aria-labelledby="about-title" className="section" id="about">
      <div className={`${styles.inner} container`}>
        <div className={styles.copy}>
          <SectionHeading
            id="about-title"
            index="03"
            label={t('Player profile')}
            title={t('About Me')}
          >
            {t(about.lead)}
          </SectionHeading>

          <div className={styles.paragraphs}>
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{t(paragraph)}</p>
            ))}
          </div>

        </div>

        <aside aria-label={t('Profile card')} className={styles.cardWrap}>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span>{t('PLAYER CARD')}</span>
              <span>ID / HAXBV</span>
            </div>

            <div className={styles.avatar}>
              <div aria-hidden="true" className={styles.avatarHalo} />
              <PixelSprite className={styles.avatarSprite} variant="cross" />
              <span className={styles.avatarLabel}>{t('READY')}</span>
            </div>

            <dl className={styles.stats}>
              <div>
                <dt>{t('Name')}</dt>
                <dd>{site.name}</dd>
              </div>
              <div>
                <dt>{t('Role')}</dt>
                <dd>{t(site.role)}</dd>
              </div>
              <div>
                <dt>{t('Education')}</dt>
                <dd>{t('Tecsup · Fourth academic cycle')}</dd>
              </div>
              <div>
                <dt>{t('Level')}</dt>
                <dd>{t('Junior')} · {t('Personal and academic projects')}</dd>
              </div>
            </dl>

            <div className={styles.quest}>
              <span>{t('CURRENT QUEST')}</span>
              <strong>{t('Build a world worth exploring.')}</strong>
            </div>
          </div>

          <PixelSprite className={styles.floating} variant="spark" />
        </aside>
      </div>
    </section>
  );
}
