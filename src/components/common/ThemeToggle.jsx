import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContextCore';

function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const Icon = isDark ? Moon : Sun;
  const nextTheme = isDark ? 'light' : 'dark';

  return (
    <button
      type="button"
      className={`ks-theme-toggle ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={isDark}
      title={`Switch to ${nextTheme} mode`}
    >
      <Icon size={17} aria-hidden="true" />
      <span>{isDark ? 'Dark' : 'Light'}</span>
    </button>
  );
}

export default ThemeToggle;
