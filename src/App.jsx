import { useEffect, useMemo } from 'react';
import {
  HashRouter,
  matchPath,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { Footer } from './components/layout/Footer';
import { Navbar } from './components/layout/Navbar';
import { ScrollManager } from './components/layout/ScrollManager';
import { ProjectArtworkStage } from './components/project/ProjectArtwork';
import { ProjectBackdrop } from './components/project/ProjectBackdrop';
import { getProjectBySlug } from './data/projects';
import { overworldTheme, siteTheme } from './data/site';
import { LocaleProvider, useLocale } from './lib/locale';
import { themeToCssVars } from './lib/theme';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OverworldPage } from './pages/OverworldPage';
import { ProjectPage } from './pages/ProjectPage';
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
  const isOverworld = location.pathname === '/';
  const theme = project?.theme || (isOverworld ? overworldTheme : siteTheme);
  const themeVariables = useMemo(() => themeToCssVars(theme), [theme]);
  const pageTitle = getPageTitle(location.pathname, project, t);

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
      {project ? <ProjectBackdrop project={project} /> : null}
      <ProjectArtworkStage project={project} />

      <a className={styles.skipLink} href="#main-content" onClick={handleSkipLink}>
        {t('Skip to content')}
      </a>

      <Navbar project={project} />
      <ScrollManager />

      <main
        className={`${styles.main} ${isOverworld ? styles.mainWorld : ''}`}
        id="main-content"
        tabIndex={-1}
      >
        <div className={styles.routeFrame} key={location.pathname}>
          <Routes location={location}>
            <Route element={<OverworldPage />} path="/" />
            <Route element={<HomePage />} path="/portfolio" />
            <Route element={<HomePage />} path="/projects" />
            <Route element={<HomePage />} path="/skills" />
            <Route element={<HomePage />} path="/about" />
            <Route element={<HomePage />} path="/experience" />
            <Route element={<HomePage />} path="/contact" />
            <Route element={<ProjectPage />} path="/projects/:slug" />
            <Route element={<NotFoundPage />} path="*" />
          </Routes>
        </div>
      </main>

      {isOverworld ? null : <Footer />}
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
