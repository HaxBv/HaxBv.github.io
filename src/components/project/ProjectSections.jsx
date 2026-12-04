import { PixelButton } from '../ui/PixelButton';
import { useLocale } from '../../lib/locale';
import { PixelSprite } from '../ui/PixelSprite';
import { MediaGallery } from './MediaGallery';
import styles from './ProjectSections.module.css';

function Section({ children, description, id, index, kicker, title }) {
  return (
    <section aria-labelledby={`${id}-title`} className={styles.section} id={id}>
      <header className={styles.sectionHead}>
        <div className={styles.eyebrow}>
          {index && <span className={styles.number}>{index}</span>}
          <span className={styles.kicker}>{kicker}</span>
        </div>
        <h2 className={styles.heading} id={`${id}-title`}>
          {title}
        </h2>
        {description ? <p className={styles.lead}>{description}</p> : null}
      </header>
      {children}
    </section>
  );
}

function DetailList({ emptyLabel, items }) {
  if (!items.length) {
    return <p className={styles.pendingText}>{emptyLabel}</p>;
  }

  return (
    <ul className={styles.detailList}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function ContributionPanel({ contribution }) {
  const { t } = useLocale();
  if (contribution.credits) return (
    <div className={styles.contributionGrid}>
      {contribution.credits.map(({ title, description }) => (
        <article className={styles.contributionCard} key={title}>
          <h3 className={styles.roleValue}>{title}</h3>
          <p className={styles.roleSummary}>{description}</p>
        </article>
      ))}
    </div>
  );
  const groups = [
    {
      label: 'Responsibilities',
      items: contribution.responsibilities,
      emptyLabel: 'Responsibilities have not been published yet.',
    },
    {
      label: 'Skills',
      items: contribution.skills,
      emptyLabel: 'Skill notes have not been published yet.',
    },
    {
      label: 'Challenges',
      items: contribution.challenges,
      emptyLabel: 'Challenge notes have not been published yet.',
    },
  ];

  return (
    <div className={styles.contributionGrid}>
      <article className={`${styles.contributionCard} ${styles.roleCard}`}>
        <span className={styles.panelLabel}>{t('Role')}</span>
        <p className={styles.roleValue}>
          {contribution.role || t('Role details are pending documentation.')}
        </p>
        {contribution.summary ? (
          <p className={styles.roleSummary}>{contribution.summary}</p>
        ) : null}
      </article>

      {groups.map((group) => (
        <article className={styles.contributionCard} key={group.label}>
          <span className={styles.panelLabel}>{t(group.label)}</span>
          <DetailList emptyLabel={t(group.emptyLabel)} items={group.items} />
        </article>
      ))}
    </div>
  );
}

function ProcessTimeline({ process }) {
  const { t } = useLocale();
  return (
    <ol className={styles.timeline}>
      {process.stages.map((stage) => (
        <li className={styles.timelineItem} key={stage.title}>
          <span aria-hidden="true" className={styles.timelineMarker} data-status={stage.status} />
          <div className={styles.timelineBody}>
            <div className={styles.timelineTop}>
              <h3>{stage.title}</h3>
              {stage.status && <span className={styles.stageStatus}>{t(stage.status === 'pending' ? 'Pending' : stage.status)}</span>}
            </div>
            <p>{stage.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ProjectSections({ project, exhibitSections }) {
  const { t } = useLocale();
  const { about, contribution, features, gameplay, gallery, links, process, sections, theme } =
    project;
  const hasLinks = links.some((link) => link.href);
  let sectionCount = 0;

  const nextNumber = () => exhibitSections ? null : String((sectionCount += 1)).padStart(2, '0');
  const content = [];

  if (about && sections.about !== false) {
    content.push(
      <Section
        description={about.lead}
        id="about"
        index={nextNumber()}
        key="about"
        kicker={t(project.forms ? 'About the Game' : 'Overview')}
        title={about.title}
      >
        <div className={styles.aboutGrid}>
          <div className={styles.prose}>
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <aside className={styles.factsPanel}>
            <div className={styles.factsTop}>
              <span aria-hidden="true" className={styles.factsIcon}>
                <PixelSprite variant={theme.motif} />
              </span>
              <span className={styles.panelLabel}>{t('Project facts')}</span>
            </div>
            <dl className={styles.factList}>
              {about.facts.map((fact) => (
                <div className={styles.fact} key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </Section>,
    );
  }

  if (gameplay && features.length && sections.gameplay !== false) {
    content.push(
      <Section
        description={gameplay.lead}
        id="gameplay"
        index={nextNumber()}
        key="gameplay"
        kicker={t(project.forms ? 'Gameplay & Mechanics' : 'Gameplay')}
        title={gameplay.title}
      >
        <div className={styles.featureGrid}>
          {features.map((feature, featureIndex) => (
            <article
              className={`${styles.featureCard} ${
                feature.emphasis ? styles.featureEmphasis : ''
              }`}
              key={feature.title}
            >
              <div className={styles.featureTop}>
                <span aria-hidden="true" className={styles.featureIcon}>
                  <PixelSprite variant={feature.icon} />
                </span>
                <span aria-hidden="true" className={styles.featureNumber}>
                  {String(featureIndex + 1).padStart(2, '0')}
                </span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
               {feature.tags.length > 0 && <ul className={styles.tags}>
                {feature.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
               </ul>}
            </article>
          ))}
        </div>
      </Section>,
    );
  }

  if (project.forms?.length) {
    content.push(
      <Section id="transformations" index={nextNumber()} key="transformations" kicker={t('Forms')} title={t('Transformation Preview')}>
        <ul className={styles.formGrid}>
          {project.forms.map((name, index) => (
            <li className={styles.formCard} key={name}>
              <div className={styles.formSlot} aria-hidden="true"><PixelSprite variant={['rune', 'spark', 'cross', 'star'][index]} /></div>
              <h3>{name}</h3>
              {project.formDescriptions?.[name]
                ? <p className={styles.formDescription}>{project.formDescriptions[name]}</p>
                : <span>{t('Artwork pending')}</span>}
            </li>
          ))}
        </ul>
      </Section>,
    );
  }

  if ((gallery.length || project.galleryFromFolder) && sections.gallery !== false) {
    content.push(
      <Section
        description={project.galleryFromFolder ? undefined : t('Artwork, characters, and gameplay captures will appear here as they are published.')}
        id="gallery"
        index={nextNumber()}
        key="gallery"
        kicker={t('Media')}
        title={t(project.galleryFromFolder ? 'Gallery' : 'The world, frame by frame.')}
      >
        <MediaGallery project={project} />
      </Section>,
    );
  }

  if (process && sections.process !== false) {
    content.push(
      <Section
        description={process.lead}
        id="process"
        index={nextNumber()}
        key="process"
        kicker={t(project.forms ? 'Development Process' : 'Development')}
        title={process.title}
      >
        <ProcessTimeline process={process} />
      </Section>,
    );
  }

  if (contribution && sections.contribution !== false) {
    content.push(
      <Section
        description={contribution.lead}
        id="contribution"
        index={nextNumber()}
        key="contribution"
        kicker={t('Contribution')}
        title={contribution.title}
      >
        <ContributionPanel contribution={contribution} />
        {project.technologies.length > 0 && (
          <article className={`${styles.contributionCard} ${styles.tools}`}>
            <h3 className={styles.panelLabel}>{t('Technologies')}</h3>
            <ul className={styles.tags}>{project.technologies.map(tool => <li key={tool}>{tool}</li>)}</ul>
          </article>
        )}
      </Section>,
    );
  }

  if (project.statusNote) content.push(
    <Section description={project.statusNote} id="status" index={nextNumber()} key="status" kicker={t('Project Status')} title={project.status} />,
  );

  content.push(
    <Section
      description={project.statusNote ? undefined : t('Public builds, store pages, and project channels appear here when they are available.')}
      id="links"
      index={nextNumber()}
      key="links"
      kicker={t('Links')}
      title={t(project.statusNote ? 'Original beta on itch.io' : 'Builds and channels.')}
    >
      {hasLinks ? (
        <ul className={styles.linksList}>
          {links.map((link) => (
            <li key={link.label}>
              {link.href ? (
                <PixelButton external href={link.href}>{link.label}</PixelButton>
              ) : (
                <span className={styles.linkPending}>
                  {link.label} <span>{t('Pending')}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.linksEmpty}>
          <span aria-hidden="true" className={styles.linksIcon}>
            <PixelSprite variant={theme.motif} />
          </span>
          <div>
            <h3>{t('No public links yet')}</h3>
            <p>
              {t('A playable build, store page, or project link has not been published for this game.')}
            </p>
          </div>
        </div>
      )}

      <div className={styles.linksFooter}>
        <PixelButton to="/projects" variant="secondary">
          {t('All projects')}
        </PixelButton>
        {!project.statusNote && <span className={styles.linksNote}>{t('Status')}: {project.status}</span>}
      </div>
    </Section>,
  );

  return (
    <div className={styles.sections} data-frame={theme.frameVariant}>
      {exhibitSections ? content.filter((section) => exhibitSections.includes(section.key)) : content}
    </div>
  );
}
