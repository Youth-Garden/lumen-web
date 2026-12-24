import WelcomeLanguagePage from '@/features/auth/pages/welcome-language-page';
import { RouteEnum } from '@/shared/constants';
import { createRouteMetadata } from '@/shared/i18n/metadata';

export const generateMetadata = createRouteMetadata(RouteEnum.WELCOME);

export default WelcomeLanguagePage;
