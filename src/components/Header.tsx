import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Bell, User } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function Header() {
  const { profile } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications(profile?.id);

  const today = new Date();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">
          {format(today, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
        </h1>
        <p className="text-sm text-gray-500">
          {format(today, 'HH:mm')}
        </p>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            {notifications.slice(0, 5).map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className="flex flex-col items-start p-3 cursor-pointer"
                onClick={() => markAsRead(notification.id)}
              >
                <div className="flex items-center gap-2 w-full">
                  <span className={`w-2 h-2 rounded-full ${notification.read ? 'bg-gray-300' : 'bg-blue-500'}`} />
                  <span className="font-medium text-sm">{notification.title}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 ml-4">
                  {notification.message}
                </p>
                <span className="text-xs text-gray-400 mt-1 ml-4">
                  {format(new Date(notification.created_at), 'dd/MM/yyyy HH:mm')}
                </span>
              </DropdownMenuItem>
            ))}
            {notifications.length === 0 && (
              <DropdownMenuItem disabled>
                No hay notificaciones
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Avatar */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-900">
              {profile?.full_name}
            </p>
            <p className="text-xs text-gray-500 capitalize">
              {profile?.role}
            </p>
          </div>
          <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="h-5 w-5 text-blue-600" />
          </div>
        </div>
      </div>
    </header>
  );
}
