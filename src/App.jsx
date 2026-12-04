import { useEffect, useMemo } from 'react';
import {
  HashRouter,
  matchPath,
  useLocation,
} from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { getProjectBySlug } from './data/projects';
import { overworldTheme, siteTheme } from './data/site';
import { LocaleProvider, useLocale } from './lib/locale';
import { themeToCssVars } from './lib/theme';
import { MuseumPage } from './pages/MuseumPage';
import { NotFoundPage } from './pages/NotFoundPage';
import styles from './App.module.css';

const pageTitles = {
  '/': 'Interactive World',
  '/portfolio': 'Portfolio',
  '/projects': 'Projects',
  '/skills': 'Skills',
  '/about': 'About',
  '/experience': 'Experience',
  '/contact': 'Contact',
};

function getPageTitle(pathname, project, t) {
  if (project) {
    return `${project.title} — HaxBv`;
  }

  return `${t(pageTitles[pathname] || 'Not found')} — HaxBv`;
}

function AppShell() {
  const { t } = useLocale();
  const location = useLocation();
  const projectMatch = matchPath({ path: '/projects/:slug', end: true }, location.pathname);
  const project = projectMatch ? getProjectBySlug(projectMatch.params.slug) : null;
  const pathname = location.pathname.replace(/\/+$/, '') || '/';
  const isMuseum = Boolean(project || Object.hasOwn(pageTitles, pathname));
  const theme = project?.theme || (isMuseum ? overworldTheme : siteTheme);
  const themeVariables = useMemo(() => themeToCssVars(theme), [theme]);
  const pageTitle = getPageTitle(pathname, project, t);

  useEffect(() => {
    document.title = pageTitle;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    themeMeta?.setAttribute('content', theme.background);
    document.documentElement.style.setProperty('--page-bg', theme.background);
  }, [pageTitle, theme.background]);

  function handleSkipLink(event) {
    event.preventDefault();
    const main = document.getElementById('main-content');
    main?.focus();
    main?.scrollIntoView({ block: 'start' });
  }

  return (
    <div className={styles.appShell} style={themeVariables}>
      <div aria-hidden="true" className={styles.ambient} />

      <a className={styles.skipLink} href="#main-content" onClick={handleSkipLink}>
        {t('Skip to content')}
      </a>

      <Navbar project={project} />

      <main
        className={`${styles.main} ${isMuseum ? styles.mainWorld : ''}`}
        id="main-content"
        tabIndex={-1}
      >
        {isMuseum ? <MuseumPage pathname={pathname} project={project} /> : <NotFoundPage />}
      </main>

    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <LocaleProvider><AppShell /></LocaleProvider>
    </HashRouter>
  );
}
