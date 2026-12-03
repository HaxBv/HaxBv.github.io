import { Link } from 'react-router-dom';
import styles from './PixelButton.module.css';

export function PixelButton({
  children,
  to,
  href,
  external = false,
  variant = 'primary',
  type = 'button',
  onClick,
  className = '',
  ...buttonProps
}) {
  const classes = `${styles.button} ${styles[variant]} ${className}`.trim();

  if (to) {
    return (
      <Link className={classes} onClick={onClick} to={to}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a className={classes} href={href} onClick={onClick} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
        {children}
      </a>
    );
  }

  return (
    <button {...buttonProps} className={classes} onClick={onClick} type={type}>
      {children}
    </button>
  );
}
