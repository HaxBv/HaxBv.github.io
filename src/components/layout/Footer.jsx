import { site } from '../../data/site';
import { useLocale } from '../../lib/locale';
import { scrollToTop } from '../../lib/motion';
import { PixelSprite } from '../ui/PixelSprite';
import styles from './Footer.module.css';

export function Footer() {
  const { t } = useLocale();
  return (
    <footer className={styles.footer}>
      <div className={`${styles.inner} container`}>
        <div className={styles.brand}>
          <PixelSprite className={styles.mark} variant="star" />
          <div>
            <p className={styles.name}>{site.handle} — {site.name}</p>
            <p className={styles.note}>{t(site.role)}</p>
          </div>
        </div>

        <div className={styles.meta}>
          <nav aria-label={t('Professional profiles')} className={styles.links}>
            {site.contact.links.map(({ href, label }) => (
              <a href={href} key={href} rel="noopener noreferrer" target="_blank">{label}</a>
            ))}
          </nav>
          <button
            className={styles.topButton}
            onClick={scrollToTop}
            type="button"
          >
            {t('Back to top')} <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
