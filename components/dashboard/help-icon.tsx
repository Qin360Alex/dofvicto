import {
  BarChart3,
  ClipboardList,
  FileText,
  Globe,
  KeyRound,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Package,
  Receipt,
  Route,
  Send,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tractor,
  Truck,
  UserCog,
  Users,
  Warehouse,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  BarChart3,
  ClipboardList,
  FileText,
  Globe,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Megaphone,
  Package,
  Receipt,
  Route,
  Send,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tractor,
  Truck,
  UserCog,
  Users,
  Warehouse,
}

export function HelpIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? LifeBuoy
  return <Icon className={className} aria-hidden="true" />
}
