import { useEffect, useId, useRef, useState } from 'react';
import { useLocale } from '../../lib/locale';
import { PixelButton } from '../ui/PixelButton';
import { PixelSprite } from '../ui/PixelSprite';
import dialogMotion from '../../styles/dialogMotion.module.css';
import styles from './MediaGallery.module.css';

function MediaPlaceholder({ dialog = false, item }) {
  const { t } = useLocale();
  return (
    <div className={`${styles.placeholder} ${dialog ? styles.dialogPlaceholder : ''}`}>
      <span aria-hidden="true" className={styles.placeholderGrid} />
      <span aria-hidden="true" className={styles.placeholderIcon}>
        <PixelSprite variant="image" />
      </span>
      <span className={styles.placeholderCategory}>{item.category}</span>
      <span className={styles.placeholderLabel}>{item.label}</span>
      <span className={styles.placeholderNote}>{t('Media pending')}</span>
    </div>
  );
}

export function MediaGallery({ project }) {
  const { t } = useLocale();
  const items = project.gallery;
  const expandable = project.galleryFromFolder;
  const previewCount = 4;
  const [expanded, setExpanded] = useState(false);
  const extraId = useId();
  const titleId = useId();
  const [activeIndex, setActiveIndex] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const activeItem = activeIndex === null ? null : items[activeIndex];
  const pendingCount = items.filter((item) => !item.src).length;

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (isOpen && !dialog.open) {
      dialog.showModal();
      closeButtonRef.current?.focus();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  function openMedia(event, index) {
    lastTriggerRef.current = event.currentTarget;
    setActiveIndex(index);
    setIsOpen(true);
  }

  function closeMedia() {
    dialogRef.current?.close();
  }

  function handleClose() {
    setIsOpen(false);
    lastTriggerRef.current?.focus();
  }

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + items.length) % items.length);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % items.length);
  }

  function handleDialogClick(event) {
    if (event.target === event.currentTarget) {
      closeMedia();
    }
  }

  function handleDialogKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showPrevious();
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      showNext();
    }
  }

  function renderItem(item, index) {
    return (
      <button
        aria-label={t('Open {image} in the media viewer', { image: item.label })}
        className={`${styles.item} ${item.span === 'wide' ? styles.itemWide : ''}`}
        key={item.id}
        onClick={(event) => openMedia(event, index)}
        type="button"
      >
        <span className={styles.thumbMedia} style={{ aspectRatio: item.aspect }}>
          {item.src ? (
            <img alt="" className={styles.thumbImage} loading="lazy" src={item.src} />
          ) : (
            <MediaPlaceholder item={item} />
          )}
          <span aria-hidden="true" className={styles.itemIndex}>
            {String(index + 1).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className={styles.openHint}>{t('Open')}</span>
        </span>
        <span className={styles.itemMeta}>
          <span className={styles.itemCategory}>{item.category}</span>
          <span aria-hidden="true" className={styles.itemArrow}>↗</span>
        </span>
        <span className={styles.itemLabel}>{item.label}</span>
      </button>
    );
  }

  if (!items.length) return (
    <div className={styles.empty}>
      <PixelSprite variant="image" />
      <div><h3>{t('No images yet')}</h3><p>{t('The gallery is ready for screenshots, artwork, and development images.')}</p></div>
    </div>
  );

  return (
    <div className={styles.gallery} data-frame={project.theme.frameVariant} data-pixel-art={project.theme.pixelArt || undefined}>
      {expandable && <p className={styles.galleryNote}>{t(items.length === 1 ? '{count} image' : '{count} images', { count: items.length })}</p>}
      <div className={styles.grid}>
        {(expandable ? items.slice(0, previewCount) : items).map(renderItem)}
      </div>
      {expandable && items.length > previewCount && (
        <>
          <div className={styles.galleryToggle}>
            <PixelButton aria-controls={extraId} aria-expanded={expanded} onClick={() => setExpanded(value => !value)} variant="secondary">
              {t(expanded ? 'Show Less' : 'View Full Gallery')}
            </PixelButton>
          </div>
          <div aria-hidden={!expanded} className={styles.expansion} data-expanded={expanded} id={extraId} inert={!expanded}>
            <div className={styles.expansionInner}>
              <div className={styles.grid}>{items.slice(previewCount).map((item, index) => renderItem(item, index + previewCount))}</div>
            </div>
          </div>
        </>
      )}

      {pendingCount ? (
        <p className={styles.galleryNote}>
          <PixelSprite variant="image" />
          {t(pendingCount === 1 ? 'One media slot is reserved for final artwork or gameplay capture.' : '{count} media slots are reserved for final artwork or gameplay capture.', { count: pendingCount })}
        </p>
      ) : null}

      <dialog
        aria-labelledby={titleId}
        className={`${styles.dialog} ${dialogMotion.motion}`}
        onClick={handleDialogClick}
        onClose={handleClose}
        onKeyDown={handleDialogKeyDown}
        ref={dialogRef}
      >
        {activeItem ? (
          <div className={styles.dialogInner}>
            <header className={styles.dialogTop}>
              <div aria-live="polite" className={styles.dialogHeading}>
                <span className={styles.dialogKicker}>
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(items.length).padStart(2, '0')} · {activeItem.category}
                </span>
                <h2 id={titleId}>{activeItem.label}</h2>
              </div>
              <button
                aria-label={t('Close media viewer')}
                className={styles.closeButton}
                onClick={closeMedia}
                ref={closeButtonRef}
                type="button"
              >
                <span aria-hidden="true">×</span>
              </button>
            </header>

            <div className={styles.dialogMedia}>
              {activeItem.src ? (
                <img
                  alt={activeItem.alt || activeItem.label}
                  className={styles.dialogImage}
                  src={activeItem.src}
                />
              ) : (
                <MediaPlaceholder dialog item={activeItem} />
              )}
            </div>

            <footer className={styles.dialogFooter}>
              {(activeItem.caption || !activeItem.src) && <p className={activeItem.caption ? styles.caption : styles.pendingCaption}>
                {activeItem.caption || t('This media slot is reserved for final artwork or gameplay capture.')}
              </p>}
              <div className={styles.dialogNav}>
                <button className={styles.navButton} disabled={items.length < 2} onClick={showPrevious} type="button">
                  <span aria-hidden="true">←</span> {t('Previous')}
                </button>
                <button className={styles.navButton} disabled={items.length < 2} onClick={showNext} type="button">
                  {t('Next')} <span aria-hidden="true">→</span>
                </button>
              </div>
            </footer>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
