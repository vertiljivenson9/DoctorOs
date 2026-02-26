import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Home,
  LogOut,
  Settings,
  Users,
  UserCircle,
  Pill,
  Bell,
} from 'lucide-react';

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const menuItems = [
  { icon: Home, label: 'Dashboard', href: '/' },
  { icon: Users, label: 'Pacientes', href: '/patients' },
  { icon: Calendar, label: 'Citas', href: '/appointments' },
  { icon: FileText, label: 'Historiales', href: '/records' },
  { icon: Pill, label: 'Prescripciones', href: '/prescriptions' },
  { icon: Bell, label: 'Notificaciones', href: '/notifications' },
  { icon: UserCircle, label: 'Perfil', href: '/profile' },
  { icon: Settings, label: 'Configuración', href: '/settings' },
];

export function Sidebar({ open, setOpen }: SidebarProps) {
  const { signOut, profile } = useAuth();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 z-50',
        open ? 'w-64' : 'w-20'
      )}
    >
      <div className="h-full flex flex-col">
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            {open && (
              <span className="font-semibold text-gray-900">ClinicOS</span>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen(!open)}
            className="h-8 w-8"
          >
            {open ? (
              <ChevronLeft className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
              )}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {open && <span className="text-sm font-medium">{item.label}</span>}
            </a>
          ))}
        </nav>

        {/* User & Logout */}
        <div className="p-4 border-t border-gray-200">
          {open && profile && (
            <div className="mb-4 px-3">
              <p className="text-sm font-medium text-gray-900 truncate">
                {profile.full_name}
              </p>
              <p className="text-xs text-gray-500 truncate">{profile.email}</p>
              <p className="text-xs text-blue-600 capitalize">{profile.role}</p>
            </div>
          )}
          <Button
            variant="ghost"
            className={cn(
              'w-full flex items-center gap-3 text-red-600 hover:text-red-700 hover:bg-red-50',
              !open && 'justify-center px-2'
            )}
            onClick={() => signOut()}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {open && <span className="text-sm font-medium">Cerrar Sesión</span>}
          </Button>
        </div>
      </div>
    </aside>
  );
}
