import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ProjectSections } from '../components/project/ProjectSections';
import { exhibitionRooms, createExhibition } from '../data/museum';
import { localizeProject } from '../data/projectCopy';
import { projects } from '../data/projects';
import { site } from '../data/site';
import { useLocale } from '../lib/locale';
import { createOverworld, drawFox } from '../lib/overworldEngine';
import { OverworldDialog, OverworldPage } from './OverworldPage';
import styles from './MuseumPage.module.css';

const housePages = [
  { label: 'About Me', path: '/about' },
  { label: 'Skills', path: '/skills' },
  { label: 'Experience', path: '/experience' },
];

function ReadingFox() {
  const portraitRef = useRef(null);

  useEffect(() => {
    const context = portraitRef.current.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, 320, 224);
    context.save();
    context.scale(2.15, 2.15);
    drawFox(context, { x: 101, y: 88, facingX: 1 }, 0, true, true);
    context.restore();
  }, []);

  return (
    <div aria-hidden="true" className={styles.readingPortrait}>
      <canvas height={224} ref={portraitRef} width={320} />
    </div>
  );
}

function HouseContents({ pathname }) {
  const { t } = useLocale();

  return (
    <div className={styles.house}>
      <nav aria-label={t('Jeremy’s house')} className={styles.houseNav}>
        {housePages.map(({ label, path }) => (
          <Link aria-current={pathname === path ? 'page' : undefined} key={path} to={path}>
            {t(label)}
          </Link>
        ))}
      </nav>
      {pathname === '/skills' ? (
        <div className={styles.prose}>
          <p>{t(site.skills.lead)}</p>
          <div className={styles.skills}>
            {site.skills.groups.map(({ title, note, items }) => (
              <section key={title}>
                <h3>{t(title)}</h3>
                <p>{items.map((item) => t(item)).join(' · ')}</p>
                {note && <small>{t(note)}</small>}
              </section>
            ))}
          </div>
        </div>
      ) : pathname === '/experience' ? (
        <div className={styles.prose}>
          <h3>{t(site.experience.lead)}</h3>
          <div className={styles.jams}>
            {site.experience.games.map(({ title, year, description, roles, href }) => (
              <article key={title}>
                <h4><a href={href}>{title}</a> <span>{year}</span></h4>
                <p>{t(description)}</p>
                <p className={styles.lead}>{roles.map((role) => t(role)).join(' · ')}</p>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className={styles.prose}>
          <h3>{site.name}</h3>
          <p className={styles.lead}>{t(site.role)}</p>
          {site.about.paragraphs.map((paragraph) => <p key={paragraph}>{t(paragraph)}</p>)}
        </div>
      )}
    </div>
  );
}

function Mailbox() {
  const { t } = useLocale();
  return (
    <div className={styles.mail}>
      <div aria-hidden="true" className={styles.envelope}>✉</div>
      <div className={styles.prose}>
        <h3>{t(site.contact.heading)}</h3>
        <p>{t(site.contact.body)}</p>
        <a className={styles.primary} href={`mailto:${site.contact.email}`}>{t('Write an email')}</a>
        <p className={styles.address}>{site.contact.email}</p>
        <ul className={styles.socials}>
          {site.contact.links.map(({ label, href }) => <li key={label}><a href={href}>{label}</a></li>)}
        </ul>
      </div>
    </div>
  );
}

function ProjectDirectory() {
  const locale = useLocale();
  return (
    <ul className={styles.directory}>
      {projects.map((project) => (
        <li key={project.slug} style={{ '--ticket-color': project.theme.accent }}>
          <Link to={`/projects/${project.slug}?exhibit=about`}>
            <strong>{project.title}</strong>
            <span>{localizeProject(project, locale).genre}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Courtyard({ pathname }) {
  const navigate = useNavigate();
  const { t } = useLocale();
  const isMail = pathname === '/contact';
  const isDirectory = pathname === '/projects';
  const showPanel = pathname !== '/' && pathname !== '/portfolio';

  return (
    <>
      <OverworldPage covered={showPanel} />
      <OverworldDialog
        className={`${styles.courtyardDialog} ${isMail || isDirectory ? '' : styles.withCompanion}`}
        closeLabel={t('Return to the courtyard')}
        companion={showPanel && !isMail && !isDirectory ? <ReadingFox /> : null}
        onClose={() => navigate('/', { replace: true })}
        open={showPanel}
        title={t(isMail ? 'Mailbox' : isDirectory ? 'Project worlds' : 'Jeremy’s house')}
      >
        {showPanel && (isMail || isDirectory ? (
          isMail ? <Mailbox /> : <ProjectDirectory />
        ) : (
          <HouseContents pathname={pathname} />
        ))}
      </OverworldDialog>
    </>
  );
}

function Exhibition({ project }) {
  const locale = useLocale();
  const { t } = locale;
  const localizedProject = localizeProject(project, locale);
  const artwork = Object.entries(project.artwork ?? {}).filter(([, art]) => art?.src);
  const room = useMemo(() => createExhibition(exhibitionRooms[project.slug]), [project.slug]);
  const translateRef = useRef(t);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [nearby, setNearby] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const reading = room.stations.find((station) => station.id === searchParams.get('exhibit'));
  const [guideOpen, setGuideOpen] = useState(false);
  const overlayOpen = guideOpen || Boolean(reading);

  function setReading(station) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (station) next.set('exhibit', station.id);
      else next.delete('exhibit');
      return next;
    }, { replace: true });
  }

  useEffect(() => {
    translateRef.current = t;
  }, [t]);

  useEffect(() => {
    const engine = createOverworld(canvasRef.current, {
      room,
      getAreaLabel: (title) => translateRef.current(title),
      onAreaChange: setNearby,
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [room]);

  useEffect(() => {
    engineRef.current?.setInputEnabled(!overlayOpen);
  }, [overlayOpen]);

  function walkTo(station) {
    engineRef.current?.moveTo(station.entrance.x, station.entrance.y);
  }

  return (
    <section aria-labelledby="exhibition-title" className={styles.exhibition} data-room={room.kind}>
      <canvas
        aria-describedby="exhibition-controls"
        aria-label={t('Walkable exhibition')}
        className={styles.canvas}
        ref={canvasRef}
        role="application"
        tabIndex={0}
        onKeyDown={(event) => {
          if (nearby && event.key === 'Enter' && !event.repeat) {
            event.preventDefault();
            setReading(nearby);
          }
        }}
      />
      <div aria-hidden="true" className={styles.vignette} />
      <header className={styles.roomHeader}>
        <div className={styles.roomTitle}>
          <p>{t(room.label)}</p>
          <h1 id="exhibition-title">{project.title}</h1>
          <span>{localizedProject.genre}</span>
        </div>
        <nav aria-label={t('Exhibition navigation')} className={styles.roomNavigation}>
          <Link to="/">{t('Exit to courtyard')}</Link>
          <button onClick={() => setGuideOpen(true)} type="button">{t('Exhibit guide')}</button>
        </nav>
      </header>

      <div className={styles.roomFooter}>
        <p className={styles.instructions} id="exhibition-controls">{t('WASD or arrows · Click or tap to walk')}</p>
        {nearby && <button className={styles.primary} onClick={() => setReading(nearby)} type="button">
          {t('Inspect {exhibit}', { exhibit: t(nearby.title) })}
        </button>}
      </div>
      <span aria-live="polite" className={styles.srOnly}>
        {nearby ? t('You are near {area}.', { area: t(nearby.title) }) : ''}
      </span>
      <OverworldDialog
        className={styles.roomDialog}
        closeLabel={t('Close')}
        eyebrow={project.title}
        onClose={() => setGuideOpen(false)}
        open={guideOpen}
        title={t('Exhibit guide')}
      >
        <ul className={styles.guide}>
          {room.stations.map((station) => (
            <li key={station.id}>
              <button onClick={() => { setGuideOpen(false); setReading(station); }} type="button">{t(station.title)}</button>
              <button onClick={() => { setGuideOpen(false); walkTo(station); }} type="button">{t('Walk there')}</button>
            </li>
          ))}
        </ul>
      </OverworldDialog>
      <OverworldDialog
        className={`${styles.roomDialog} ${styles.withCompanion}`}
        closeLabel={t('Close')}
        eyebrow={project.title}
        onClose={() => setReading(null)}
        companion={reading ? <ReadingFox /> : null}
        open={Boolean(reading)}
        title={reading ? t(reading.title) : ''}
      >
        {reading && <>
          {reading.id === 'gallery' && artwork.length > 0 && (
            <div className={styles.artwork}>
              {artwork.map(([side, art]) => (
                <figure key={side}>
                  <img alt={t(art.label ?? 'Artwork')} src={art.src} />
                  <figcaption>{t(art.label ?? 'Artwork')}</figcaption>
                </figure>
              ))}
            </div>
          )}
          <ProjectSections project={localizedProject} exhibitSections={reading.sections} />
        </>}
      </OverworldDialog>
    </section>
  );
}

export function MuseumPage({ pathname, project }) {
  return project ? <Exhibition key={project.slug} project={project} /> : <Courtyard pathname={pathname} />;
}
