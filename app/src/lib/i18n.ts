import en from '@/i18n/en.json';
import zhCN from '@/i18n/zh-CN.json';
import es from '@/i18n/es.json';
import hi from '@/i18n/hi.json';
import ar from '@/i18n/ar.json';
import ptBR from '@/i18n/pt-BR.json';
import bn from '@/i18n/bn.json';
import ru from '@/i18n/ru.json';
import ja from '@/i18n/ja.json';
import fr from '@/i18n/fr.json';

type Dict = { [key: string]: string | Dict };

const LANG_KEY = 'app_locale_v1';
const catalogs: Record<string, Dict> = {
  'en': en as Dict,
  'zh-CN': zhCN as Dict,
  'es': es as Dict,
  'hi': hi as Dict,
  'ar': ar as Dict,
  'pt-BR': ptBR as Dict,
  'bn': bn as Dict,
  'ru': ru as Dict,
  'ja': ja as Dict,
  'fr': fr as Dict,
};

const emitter = new EventTarget();

export function getLocale(): string {
  const v = localStorage.getItem(LANG_KEY);
  return v || 'pt-BR';
}

export function setLocale(locale: string) {
  localStorage.setItem(LANG_KEY, locale);
  emitter.dispatchEvent(new Event('i18nchange'));
}

function getByPath(obj: Dict, path: string): string | Dict | undefined {
  return path.split('.').reduce<string | Dict | undefined>((acc, k) => {
    if (acc == null) return undefined;
    if (typeof acc === 'string') return acc;
    const next = acc[k];
    return next;
  }, obj);
}

/**
 * getTranslation - resolve key under given or current locale with fallback to pt-BR, then key itself.
 */
export function getTranslation(key: string, locale?: string): string {
  const loc = locale || getLocale();
  const dict = catalogs[loc];
  const fromDict = dict ? getByPath(dict, key) : undefined;
  if (typeof fromDict === 'string') return fromDict;

  const fallbackDict = catalogs['pt-BR'];
  const fb = getByPath(fallbackDict, key);
  if (typeof fb === 'string') return fb;

  return key;
}

export function onI18nChange(cb: () => void) {
  const handler = () => cb();
  emitter.addEventListener('i18nchange', handler);
  return () => emitter.removeEventListener('i18nchange', handler);
}

export const I18N = {
  catalogs,
  languages: Object.keys(catalogs),
};