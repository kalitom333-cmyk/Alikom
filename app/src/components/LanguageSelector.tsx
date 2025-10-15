import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { I18N, getLocale, setLocale, onI18nChange } from '@/lib/i18n';
import { useEffect, useState } from 'react';

export default function LanguageSelector() {
  const [locale, setLoc] = useState(getLocale());
  useEffect(() => {
    const unsubscribe = onI18nChange(() => setLoc(getLocale()));
    return unsubscribe;
  }, []);
  return (
    <div className="min-w-[160px]">
      <Select value={locale} onValueChange={(v) => { setLocale(v); setLoc(v); }}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Idioma" />
        </SelectTrigger>
        <SelectContent>
          {I18N.languages.map((l) => (
            <SelectItem key={l} value={l}>{l}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}