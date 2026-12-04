import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { homeLandmarks, overworldAreas, overworldPaths, overworldWorld, smoothPathD } from '../data/overworld';
import { useLocale } from '../lib/locale';
import { createOverworld } from '../lib/overworldEngine';
import dialogMotion from '../styles/dialogMotion.module.css';
import styles from './OverworldPage.module.css';

const mapPathData = overworldPaths.map((path) => smoothPathD(path.points));
const destinations = [...overworldAreas, ...homeLandmarks];

function GateGlyph({ variant = 'star' }) {
  return (
    <svg aria-hidden="true" fill="currentColor" focusable="false" viewBox="0 0 24 24">
      {variant === 'diamond' ? <path d="M12 2 20 12 12 22 4 12Z" /> : null}
      {variant === 'drop' ? (
        <path d="M12 2c4 4.8 7 8.1 7 12a7 7 0 0 1-14 0c0-3.9 3-7.2 7-12Z" />
      ) : null}
      {variant === 'house' ? <path d="m2 11 10-9 10 9-2 2-2-2v10h-5v-6h-3v6H6V11l-2 2z" /> : null}
      {variant === 'mail' ? <path d="M2 5h20v14H2zm2 2 8 6 8-6h-3l-5 4-5-4z" fillRule="evenodd" /> : null}
      {variant === 'star' ? (
        <path d="m12 2 2.4 7.1H22l-6.1 4.4 2.3 7.1-6.2-4.4-6.2 4.4 2.3-7.1L2 9.1h7.6Z" />
      ) : null}
    </svg>
  );
}

function MapIcon() {
  return (
    <svg aria-hidden="true" fill="none" focusable="false" viewBox="0 0 24 24">
      <path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" />
      <path d="M9 4v14m6-12v14" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function ControlsIcon() {
  return (
    <svg aria-hidden="true" fill="none" focusable="false" viewBox="0 0 24 24">
      <rect height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" width="6" x="3" y="3" />
      <rect height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" width="6" x="15" y="3" />
      <rect height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" width="6" x="3" y="15" />
      <path d="M15 18h6M18 15v6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
    </svg>
  );
}

function MouseIcon() {
  return (
    <svg aria-hidden="true" fill="none" focusable="false" viewBox="0 0 32 40">
      <rect height="32" rx="12" stroke="currentColor" strokeWidth="2" width="22" x="5" y="4" />
      <path d="M16 4v12" stroke="currentColor" strokeWidth="2" />
      <path d="M16 8v4" stroke="currentColor" strokeLinecap="round" strokeWidth="3" />
    </svg>
  );
}

export function OverworldDialog({ children, className = '', closeLabel, companion, eyebrow, onClose, open, title }) {
  const dialogRef = useRef(null);
  const lastContent = useRef({ children, companion, eyebrow, title });
  const titleId = useId();

  useEffect(() => {
    if (open) lastContent.current = { children, companion, eyebrow, title };
  }, [children, companion, eyebrow, open, title]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return undefined;
    }

    function handleCancel(event) {
      event.preventDefault();
      onClose();
    }

    dialog.addEventListener('cancel', handleCancel);
    return () => dialog.removeEventListener('cancel', handleCancel);
  }, [onClose]);

  return (
    <dialog
      aria-labelledby={titleId}
      className={`${styles.dialog} ${dialogMotion.motion} ${className}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      ref={dialogRef}
    >
      <div className={styles.dialogShell}>
        <header className={styles.dialogHeader}>
          <div>
            {(open ? eyebrow : lastContent.current.eyebrow) && <p className={styles.dialogEyebrow}>
              {open ? eyebrow : lastContent.current.eyebrow}
            </p>}
            <h2 className={styles.dialogTitle} id={titleId}>{open ? title : lastContent.current.title}</h2>
          </div>
          <button aria-label={closeLabel} className={styles.dialogClose} onClick={onClose} type="button">
            <span aria-hidden="true">×</span>
          </button>
        </header>
        <div className={styles.dialogBody}>{open ? children : lastContent.current.children}</div>
      </div>
      {open ? companion : lastContent.current.companion}
    </dialog>
  );
}

export function OverworldPage({ covered = false }) {
  const { t } = useLocale();
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const portalLinkRef = useRef(null);
  const [activeArea, setActiveArea] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [mapPosition, setMapPosition] = useState(overworldWorld.spawn);
  const instructionsId = useId();

  const handleAreaChange = useCallback((area) => {
    setActiveArea(area);
  }, []);

  useEffect(() => {
    const engine = createOverworld(canvasRef.current, {
      onAreaChange: handleAreaChange,
      onPortalEnter: () => portalLinkRef.current?.click(),
    });
    engineRef.current = engine;

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [handleAreaChange]);

  useEffect(() => {
    engineRef.current?.setInputEnabled(!covered && !mapOpen && !controlsOpen);
  }, [covered, mapOpen, controlsOpen]);

  const closeMap = useCallback(() => setMapOpen(false), []);
  const closeControls = useCallback(() => setControlsOpen(false), []);

  const openMap = useCallback(() => {
    setMapPosition(engineRef.current?.getPlayerPosition() ?? overworldWorld.spawn);
    setMapOpen(true);
  }, []);

  const openControls = useCallback(() => {
    setControlsOpen(true);
  }, []);

  const travelToArea = useCallback((area) => {
    engineRef.current?.moveTo(area.entrance.x, area.entrance.y);
    setMapOpen(false);
  }, []);

  const playerMapPosition = {
    left: `${mapPosition.x / overworldWorld.width * 100}%`,
    top: `${mapPosition.y / overworldWorld.height * 100}%`,
  };

  return (
    <section aria-labelledby="overworld-title" className={styles.world}>
      <canvas
        aria-describedby={instructionsId}
        aria-label={t('Interactive overworld. Move the fox with WASD, the arrow keys, or by clicking and tapping.')}
        className={styles.canvas}
        ref={canvasRef}
        role="application"
        tabIndex="0"
      />
      <div aria-hidden="true" className={styles.shade} />

      <div className={styles.hud}>
        <div className={styles.topRow}>
          <div>
            <h1 className={styles.srOnly} id="overworld-title">{t('Interactive portfolio')}</h1>
            <p className={styles.location}>
              <span
                aria-hidden="true"
                className={styles.locationDot}
                style={{ background: activeArea?.accent || 'var(--accent)' }}
              />
              {activeArea ? t(activeArea.locationKey) : t('The Meadow')}
            </p>
          </div>

          <div className={styles.actions}>
            <Link className={`${styles.action} ${styles.projectsAction}`} to="/projects">
              {t('View projects')}
            </Link>
            <button aria-label={t('Open map')} className={styles.action} onClick={openMap} type="button">
              <MapIcon />
              <span>{t('Map')}</span>
            </button>
            <button aria-label={t('Open controls')} className={styles.action} onClick={openControls} type="button">
              <ControlsIcon />
              <span>{t('Controls')}</span>
            </button>
            <Link className={styles.action} to="/about">{t('Jeremy’s house')}</Link>
            <Link className={styles.action} to="/contact">{t('Mailbox')}</Link>
          </div>
        </div>

        <div className={styles.bottomRow}>
          {!activeArea ? (
            <div className={styles.hint}>
              <span aria-hidden="true" className={styles.keyCluster}>
                <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
              </span>
              <span>{t('or arrow keys')}</span>
              <span aria-hidden="true" className={styles.hintDivider} />
              <span>{t('Click or tap to move')}</span>
            </div>
          ) : null}

          {activeArea ? (
            <div
              className={styles.prompt}
              style={{
                '--area-accent': activeArea.accent,
                '--area-accent-secondary': activeArea.accentSecondary,
              }}
            >
              <span aria-hidden="true" className={styles.promptGlyph}>
                <GateGlyph variant={activeArea.icon} />
              </span>
              <div className={styles.promptCopy}>
                <p className={styles.promptKicker}>{t(activeArea.route ? 'The courtyard' : 'Project gate')}</p>
                <h2 className={styles.promptTitle}>{t(activeArea.title)}</h2>
                <p className={styles.promptLocation}>{t(activeArea.locationKey)}</p>
              </div>
              <Link
                className={styles.promptLink}
                ref={activeArea.projectSlug ? portalLinkRef : undefined}
                to={activeArea.route ?? `/projects/${activeArea.projectSlug}`}
              >
                {t(activeArea.id === 'mail' ? 'Open mailbox' : activeArea.route ? 'Enter house' : 'Enter Project')}
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      <p className={styles.srOnly} id={instructionsId}>
        {t('Walk to one of the three project gates to open a project. Use the Map or Controls buttons for help.')}
      </p>
      <p aria-live="polite" className={styles.srOnly}>
        {activeArea ? t('You are near {area}.', { area: activeArea.title }) : ''}
      </p>

      <OverworldDialog
        className={styles.mapDialog}
        closeLabel={t('Close map')}
        eyebrow={t('Navigation')}
        onClose={closeMap}
        open={mapOpen}
        title={t('World map')}
      >
        <div className={styles.mapLayout}>
          <div>
            <div className={styles.mapFrame}>
              <svg aria-hidden="true" className={styles.mapSvg} preserveAspectRatio="none" viewBox={`0 0 ${overworldWorld.width} ${overworldWorld.height}`}>
                <rect fill="#cfdfac" height={overworldWorld.height} width={overworldWorld.width} />
                <circle cx={overworldWorld.hub.x} cy={overworldWorld.hub.y} fill="#eadcb5" r={overworldWorld.hub.radius + 24} />
                {mapPathData.map((path, index) => (
                  <path
                    d={path}
                    fill="none"
                    key={overworldPaths[index].id}
                    stroke="#f5e8c4"
                    strokeLinecap="round"
                    strokeWidth="70"
                  />
                ))}
                {destinations.map((area) => (
                  <g key={area.id}>
                    <circle cx={area.marker.x} cy={area.marker.y} fill={area.accent} opacity="0.22" r="78" />
                    <circle cx={area.marker.x} cy={area.marker.y} fill={area.accent} r="37" stroke="#fff5d4" strokeWidth="8" />
                  </g>
                ))}
              </svg>
              <span aria-hidden="true" className={styles.mapPlayer} style={playerMapPosition}>
                <span />
              </span>
              <span className={styles.mapCompass} aria-hidden="true">N</span>
            </div>
            <p className={styles.mapNote}>
              {t('Your position is marked in gold. Choose a destination to walk there.')}
            </p>
          </div>

          <div className={styles.destinationPanel}>
            <p className={styles.destinationHeading}>{t('Destinations')}</p>
            <div className={styles.destinationList}>
              {destinations.map((area) => (
                <button
                  className={styles.destination}
                  key={area.id}
                  onClick={() => travelToArea(area)}
                  style={{ '--area-accent': area.accent }}
                  type="button"
                >
                  <span aria-hidden="true" className={styles.destinationGlyph}>
                    <GateGlyph variant={area.icon} />
                  </span>
                  <span className={styles.destinationCopy}>
                    <strong>{t(area.title)}</strong>
                    <small>{t(area.locationKey)}</small>
                  </span>
                  <span className={styles.destinationAction}>{t('Travel')}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </OverworldDialog>

      <OverworldDialog
        closeLabel={t('Close controls')}
        eyebrow={t('Field guide')}
        onClose={closeControls}
        open={controlsOpen}
        title={t('How to play')}
      >
        <div className={styles.controlGrid}>
          <article className={styles.controlCard}>
            <span aria-hidden="true" className={styles.controlKeys}>
              <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
            </span>
            <h3>{t('Walk')}</h3>
            <p>{t('Use WASD or the arrow keys to move the fox.')}</p>
          </article>
          <article className={styles.controlCard}>
            <span aria-hidden="true" className={styles.controlMouse}><MouseIcon /></span>
            <h3>{t('Move')}</h3>
            <p>{t('Click or tap anywhere in the world to set a destination.')}</p>
          </article>
          <article className={styles.controlCard}>
            <span aria-hidden="true" className={styles.controlGate}><GateGlyph variant="star" /></span>
            <h3>{t('Visit a project gate')}</h3>
            <p>{t('Walk close to a gate and open its project page from the prompt.')}</p>
          </article>
        </div>
        <div className={styles.dialogFooter}>
          <Link className={styles.footerLink} onClick={closeControls} to="/projects">{t('Project worlds')}</Link>
          <button className={styles.footerButton} onClick={closeControls} type="button">
            {t('Start exploring')}
          </button>
        </div>
      </OverworldDialog>
    </section>
  );
}
