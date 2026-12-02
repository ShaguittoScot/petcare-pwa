import {
  LucideCalendar,
  LucideHouse,
  LucideIcon,
  LucidePawPrint,
  LucideSettings,
  LucideStethoscope,
} from '@lucide/angular';
import { PetCareDictionary } from '../core/i18n/es.dictionary';

export type NavLabelKey = keyof PetCareDictionary['nav'];

export interface NavItem {
  readonly id: string;
  readonly labelKey: NavLabelKey;
  readonly route: string;
  readonly icon: LucideIcon;
  readonly exact?: boolean;
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: 'dashboard', labelKey: 'dashboard', route: '/dashboard', icon: LucideHouse, exact: true },
  { id: 'pets', labelKey: 'pets', route: '/pets', icon: LucidePawPrint },
  { id: 'reminders', labelKey: 'reminders', route: '/reminders', icon: LucideCalendar },
  { id: 'appointments', labelKey: 'appointments', route: '/appointments', icon: LucideStethoscope },
  { id: 'settings', labelKey: 'settings', route: '/settings', icon: LucideSettings },
] as const;
