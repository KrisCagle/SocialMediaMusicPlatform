import { NavLink, Outlet, useLocation } from 'react-router-dom';
import PlayerBar from '../player/PlayerBar';
import styles from './AppShell.module.css';

const NAV_ITEMS = [
  { to: '/',        label: 'Home',      icon: HomeIcon },
  { to: '/explore', label: 'Explore',   icon: ExploreIcon },
  { to: '/library', label: 'Library',   icon: LibraryIcon },
  { to: '/rooms',   label: 'Rooms',     icon: RoomsIcon },
  { to: '/profile', label: 'Profile',   icon: ProfileIcon },
];

export default function AppShell() {
  const location = useLocation();
  const inRoom = /^\/rooms\/[^/]+$/.test(location.pathname);

  return (
    <div className={styles.shell}>
      <nav className={styles.sidebar}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>S</span>
          <span className={styles.logoText}>SoundMUSIC</span>
        </div>
        <ul className={styles.navList}>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'} className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }>
                <Icon />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main className={styles.main}>
        <Outlet />
      </main>

      {/* Bottom nav for mobile */}
      <nav className={styles.bottomNav}>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
            `${styles.bottomNavItem} ${isActive ? styles.active : ''}`
          }>
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {!inRoom && <PlayerBar />}
    </div>
  );
}

function HomeIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>; }
function ExploreIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15v-4H7l5-8v4h4l-5 8z"/></svg>; }
function LibraryIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M20 2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 5h-3v5.5c0 1.38-1.12 2.5-2.5 2.5S10 13.88 10 12.5 11.12 10 12.5 10c.57 0 1.08.19 1.5.51V5h4v2zM4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6z"/></svg>; }
function RoomsIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>; }
function ProfileIcon() { return <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>; }
