import { site } from '../../data/site';
import { useLocale } from '../../lib/locale';
import { PixelButton } from '../ui/PixelButton';
import { PixelSprite } from '../ui/PixelSprite';
import { SectionHeading } from '../ui/SectionHeading';
import styles from './Contact.module.css';

export function Contact() {
  const { t } = useLocale();
  const { contact } = site;

  return (
    <section aria-labelledby="contact-title" className="section" id="contact">
      <div className={`${styles.inner} container`}>
        <div className={styles.copy}>
          <SectionHeading
            id="contact-title"
            index="05"
            label={t('Connect')}
            title={t(contact.heading)}
          />

          <p className={styles.body}>{t(contact.body)}</p>

          <div className={styles.actions}>
            <PixelButton href={`mailto:${contact.email}`}>{t('Email Me')}</PixelButton>
            {contact.links.map((link) => (
              <PixelButton external href={link.href} key={link.href} variant="secondary">
                {link.label}
              </PixelButton>
            ))}
          </div>
        </div>

        <div aria-hidden="true" className={styles.terminal}>
          <div className={styles.terminalHeader}>
            <span className={styles.terminalDot} />
            <span>{t('CONTACT CHANNEL')}</span>
            <span>LOCAL</span>
          </div>

          <div className={styles.terminalBody}>
            <p>
              <span>&gt;</span> {site.handle} / {site.name}
            </p>
            <p>
              <span>&gt;</span> <em>{t('open to opportunities')}</em>
            </p>
            <p>
              <span>&gt;</span> <span className={styles.address}>{contact.email}</span>
            </p>
            <p className={styles.prompt}>
              <span>&gt;</span> <span className={styles.cursor}>_</span>
            </p>
          </div>

          <div className={styles.terminalFooter}>
            <PixelSprite className={styles.terminalSprite} variant="heart" />
            <span>{t('AVAILABLE FOR COLLABORATION')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
