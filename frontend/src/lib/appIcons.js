import { AlertTriangle, Banknote, BanknoteArrowUp, Factory, Landmark } from 'lucide-react';
import brickIcon from '../assets/Glossy Blue Brick Stack Icon.png';
import salesIcon from '../assets/Mint Analytics Icon Duo.png';
import collectionsIcon from '../assets/database_icon_transparent.png';
import purchasesIcon from '../assets/cart_icon_hd.png';
import expensesIcon from '../assets/moneybag_icon_transparent.png';
import duesIcon from '../assets/gavel_icon_hd.png';
import partiesIcon from '../assets/people_icon_hd.png';
import vehiclesIcon from '../assets/truck_icon_hd.png';
import walletIcon from '../assets/wallet_icon_hd.png';
import growthIcon from '../assets/sales.png';
import successIcon from '../assets/Green Checkmark Success Icon.png';
import { stockBricks, stockCement } from './stockImages';

// The one icon set of the app: the dashboard's icons, reused on every other page.
// Draw them with components/AppIcon.jsx, or pass one as `icon` to StatCard, EmptyState or Segmented.
// Picture icons: image, its circle's tone, and how it is zoomed / centred (see components/ImageBadge.jsx).
// Entries with `glyph` are the icons the dashboard draws in an IconBadge, in that badge tone.
export const APP_ICONS = {
  production: { image: brickIcon, tone: 'blue' },
  sales: { image: salesIcon, tone: 'emerald', zoom: 1.2 },
  collections: { image: collectionsIcon, tone: 'violet', zoom: 1.5 },
  purchases: { image: purchasesIcon, tone: 'orange', zoom: 1.25, shiftY: 4.7 },
  expenses: { image: expensesIcon, tone: 'lime', zoom: 2, shiftX: -5.7, shiftY: 0.7 },
  dues: { image: duesIcon, tone: 'rose', zoom: 1.6, shiftY: 3.3 },
  growth: { image: growthIcon, tone: 'emerald', zoom: 1.25 },
  success: { image: successIcon, tone: 'emerald', zoom: 1.5 },
  bricks: { image: stockBricks, tone: 'blue', zoom: 1.2 },
  materials: { image: stockCement, tone: 'orange', zoom: 1.2 },
  // Drawn as faint background pictures on the dashboard, so `filter` deepens them to read as small icons
  parties: { image: partiesIcon, tone: 'rose', zoom: 1.2, shiftX: 1.4, shiftY: -5.4, filter: 'brightness(0.68) contrast(3)' },
  vehicles: { image: vehiclesIcon, tone: 'orange', zoom: 1.4, shiftX: -1.3, shiftY: -6.5, filter: 'brightness(0.68) contrast(3)' },
  wallet: { image: walletIcon, tone: 'lime', zoom: 1.3, shiftY: 5.4, filter: 'brightness(0.68) contrast(3)' },
  paid: { glyph: BanknoteArrowUp, tone: 'red' },
  lowStock: { glyph: AlertTriangle, tone: 'amber' },
  cash: { glyph: Banknote, tone: 'amber' },
  bank: { glyph: Landmark, tone: 'purple' },
  plants: { glyph: Factory, tone: 'blue' },
};

// Box sizes shared by IconBadge and ImageBadge, with the size of a glyph drawn inside
export const BADGE_SIZES = {
  tab: { box: 'h-5 w-5', icon: 12 },
  xs: { box: 'h-7 w-7', icon: 15 },
  nav: { box: 'h-8 w-8', icon: 17 },
  sm: { box: 'h-9 w-9', icon: 18 },
  row: { box: 'h-10 w-10', icon: 20 },
  md: { box: 'h-11 w-11', icon: 21 },
  lg: { box: 'stat-icon', icon: 24 }, // summary cards, sized in index.css
  xl: { box: 'h-14 w-14', icon: 26 },
};
