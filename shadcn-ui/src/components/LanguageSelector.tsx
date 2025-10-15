import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useI18n } from '@/i18n/i18n';

export default function LanguageSelector() {
  const { lang, setLang, languages } = useI18n();
  return (
    <div className="min-w-[160px]">
      <Select value={lang} onValueChange={(v) => setLang(v)}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Idioma" />
        </SelectTrigger>
        <SelectContent>
          {languages.map((l) => (
            <SelectItem key={l} value={l}>{l}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}