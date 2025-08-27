import { makeAutoObservable } from 'mobx';

export type Theme = 'light' | 'dark';

class ThemeStore {
  private _theme: Theme = 'light';

  constructor() {
    makeAutoObservable(this);
    this.loadTheme();
  }

  get theme(): Theme {
    return this._theme;
  }

  setTheme(theme: Theme) {
    this._theme = theme;
    this.persistTheme();
    this.applyTheme();
  }

  toggleTheme() {
    this.setTheme(this._theme === 'light' ? 'dark' : 'light');
  }

  private loadTheme() {
    const stored = localStorage.getItem('dreamweaver_theme') as Theme;
    if (stored) {
      this._theme = stored;
    } else {
      // Auto-detect based on system preference
      this._theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    this.applyTheme();
  }

  private persistTheme() {
    localStorage.setItem('dreamweaver_theme', this._theme);
  }

  private applyTheme() {
    document.documentElement.setAttribute('data-theme', this._theme);
  }
}

export const themeStore = new ThemeStore();
