import { useLanguageStore } from '@/store';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@lumen/uikit/components';
import { Icons } from '@lumen/uikit/icons';
import { Locale } from '@lumen/utils';
import { useTranslations } from 'use-intl';

const LANGUAGES = [
  { locale: Locale.VI, name: 'Tiếng Việt', icon: 'flag-vn' },
  { locale: Locale.EN, name: 'English', icon: 'flag-us' },
] as const;

export function LanguageSwitcher() {
  const t = useTranslations('Shell');
  const { locale, setLocale } = useLanguageStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('changeLanguage')}
        render={<Button variant="ghost" size="compact" />}
      >
        <span className="uppercase">{locale}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={locale} onValueChange={setLocale}>
          {LANGUAGES.map((language) => (
            <DropdownMenuRadioItem
              key={language.locale}
              value={language.locale}
              lang={language.locale}
            >
              <Icons name={language.icon} size={18} className="shrink-0" />
              {language.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
