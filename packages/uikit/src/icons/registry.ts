import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Bell,
  BookA,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Eye,
  EyeOff,
  Flag,
  Folder,
  FolderPlus,
  Headphones,
  History,
  Image,
  Info,
  Keyboard,
  Layers,
  LayoutDashboard,
  Lightbulb,
  ListFilter,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Minus,
  Monitor,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  Sliders,
  Snowflake,
  Sparkles,
  Sun,
  Target,
  Trash2,
  TrendingDown,
  Trophy,
  Undo2,
  Upload,
  User,
  Users,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  FlameIcon,
  FlagJpIcon,
  FlagUsIcon,
  FlagVnIcon,
  GoogleIcon,
  MemoryIcon,
  ProgressRingIcon,
  ReviewIcon,
  StudyIcon,
} from './svgs';
import type { IconComponent } from './types';

export const registry = {
  // Navigation & Structure
  menu: Menu,
  'progress-ring': ProgressRingIcon,
  'panel-left-close': PanelLeftClose,
  'panel-left-open': PanelLeftOpen,
  overview: LayoutDashboard,

  // Actions
  check: Check,
  close: X,
  plus: Plus,
  minus: Minus,
  'trash-2': Trash2,
  edit: Pencil,
  upload: Upload,
  filter: ListFilter,
  search: Search,
  'refresh-cw': RefreshCw,
  'rotate-cw': RotateCw,
  download: Download,
  history: History,
  keyboard: Keyboard,
  undo: Undo2,
  image: Image,

  // Chevrons & Arrows
  'chevron-down': ChevronDown,
  'chevron-up': ChevronUp,
  'chevron-right': ChevronRight,
  'chevron-left': ChevronLeft,
  'arrow-left': ArrowLeft,
  'arrow-up-down': ArrowUpDown,
  'arrow-right': ArrowRight,

  // Status & Feedback
  'alert-triangle': AlertTriangle,
  'wifi-off': WifiOff,
  lightbulb: Lightbulb,
  snowflake: Snowflake,
  info: Info,
  'loader-2': Loader2,
  target: Target,
  sparkles: Sparkles,
  flag: Flag,
  'flag-vn': FlagVnIcon,
  'flag-us': FlagUsIcon,
  'flag-jp': FlagJpIcon,

  // Media & Audio
  'volume-2': Volume2,
  headphones: Headphones,

  // Notifications & Communication
  bell: Bell,
  send: Send,

  // Content & Reading
  folder: Folder,
  'folder-plus': FolderPlus,
  layers: Layers,

  // Charts & Analytics
  'trending-down': TrendingDown,

  // Users & Identity
  user: User,
  users: Users,
  shield: Shield,
  'shield-check': ShieldCheck,
  lock: Lock,

  // Learning & Education
  study: StudyIcon,
  review: ReviewIcon,
  memory: MemoryIcon,
  vocabulary: BookA,
  trophy: Trophy,
  flame: FlameIcon,
  clock: Clock,

  // Visibility
  eye: Eye,
  'eye-off': EyeOff,

  // System
  settings: Settings,
  sliders: Sliders,
  'log-out': LogOut,
  'more-horizontal': MoreHorizontal,

  // Theme & Brand
  sun: Sun,
  moon: Moon,
  monitor: Monitor,
  google: GoogleIcon,
} satisfies Record<string, IconComponent>;

export type IconName = keyof typeof registry;
