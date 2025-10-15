import en from './en.json';
import ptBR from './pt-BR.json';
import es from './es.json';
import fr from './fr.json';
import zhCN from './zh-CN.json';
import hi from './hi.json';
import ar from './ar.json';
import bn from './bn.json';
import ru from './ru.json';
import ja from './ja.json';
import { useSyncExternalStore } from 'react';

const LANG_KEY = 'ds_lang_v1';

const messages: Record<string, Record<string, string>> = {
  'en': en,
  'pt-BR': ptBR,
  'es': es,
  'fr': fr,
  'zh-CN': zhCN,
  'hi': hi,
  'ar': ar,
  'bn': bn,
  'ru': ru,
  'ja': ja,
};

const emitter = new EventTarget();

export function getLang(): string {
  return localStorage.getItem(LANG_KEY) || 'pt-BR';
}

export function setLang(lang: string) {
  localStorage.setItem(LANG_KEY, lang);
  emitter.dispatchEvent(new Event('langchange'));
}

export function t(key: string, fallback?: string): string {
  const lang = getLang();
  const dict = messages[lang] || messages['en'];
  return dict[key] ?? fallback ?? key;
}

export function useI18n() {
  // Re-render on lang changes
  const lang = useSyncExternalStore(
    (onStoreChange) => {
      const handler = () => onStoreChange();
      emitter.addEventListener('langchange', handler);
      return () => emitter.removeEventListener('langchange', handler);
    },
    () => getLang()
  );
  return {
    lang,
    t,
    setLang,
    languages: Object.keys(messages),
  };
}