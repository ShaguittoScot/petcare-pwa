import {
  LucideCalendar,
  LucideHouse,
  LucideIcon,
  LucidePawPrint,
  LucideStethoscope,
  LucideUser,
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
  { id: 'home', labelKey: 'home', route: '/inicio', icon: LucideHouse, exact: true },
  { id: 'pets', labelKey: 'pets', route: '/mascotas', icon: LucidePawPrint },
  { id: 'health', labelKey: 'health', route: '/salud', icon: LucideStethoscope },
  { id: 'reminders', labelKey: 'reminders', route: '/recordatorios', icon: LucideCalendar },
  { id: 'account', labelKey: 'account', route: '/cuenta', icon: LucideUser },
] as const;
