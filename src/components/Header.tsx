import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import type { UserRole } from '../context/KsuContext';
import { Bell, MagnifyingGlass, Shield } from '@phosphor-icons/react';

interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  searchQuery, 
  setSearchQuery, 
  currentTab, 
  setCurrentTab 
}) => {
  const { 
    currentUserRole, 
    changeRole, 
    notifications, 
    markNotificationsRead,
    users,
    currentUserId 
  } = useKsu();

  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const activeUser = users.find(u => u.id === currentUserId) || {
    name: 'Пользователь',
    email: 'user@ksu.ru'
  };

  const roleLabels: Record<UserRole, { label: string; color: string; bg: string }> = {
    student: { label: 'Студент', color: 'text-zinc-700', bg: 'bg-zinc-100 border-zinc-200' },
    organizer: { label: 'Организатор', color: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-200' },
    moderator: { label: 'Модератор', color: 'text-sky-700', bg: 'bg-sky-50 border-sky-200' },
    admin: { label: 'Администратор', color: 'text-amber-800', bg: 'bg-amber-50 border-amber-200' }
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as UserRole;
    changeRole(newRole);
    // Redirect to default tab for the new role to avoid blank views
    if (newRole === 'student') setCurrentTab('events');
    else if (newRole === 'organizer') setCurrentTab('my-events');
    else if (newRole === 'moderator') setCurrentTab('reviews');
    else if (newRole === 'admin') setCurrentTab('admin-users');
  };

  const getAvatarLetter = () => {
    const name = activeUser.name;
    if (name.includes('.')) {
      // e.g. "Смирнов Н.В." -> "С"
      return name.charAt(0);
    }
    return name.charAt(0).toUpperCase();
  };

  return (
    <header className="h-16 border-b border-[#E2E6EE] bg-white flex items-center justify-between px-8 select-none shrink-0 sticky top-0 z-30 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
      {/* Search Bar - only shown on events or admin tables */}
      <div className="w-80 relative">
        {(currentTab === 'events' || currentTab === 'admin-users' || currentTab === 'admin-events' || currentTab === 'my-events') ? (
          <>
            <input
              type="text"
              placeholder="Найти мероприятие..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-[#0A4EE4] focus:ring-1 focus:ring-[#0A4EE4] transition-all"
            />
            <MagnifyingGlass 
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]" 
              size={18} 
            />
          </>
        ) : (
          <div className="text-sm font-semibold text-[#1A1D20]">
            {currentTab === 'calendar' && 'Календарь'}
            {currentTab === 'tickets' && 'Мои электронные билеты'}
            {currentTab === 'reviews' && 'Заявки на утверждение'}
          </div>
        )}
      </div>

      {/* Utilities */}
      <div className="flex items-center gap-6">
        {/* Role Switcher Widget */}
        <div className="flex items-center gap-2 bg-[#F4F5F9] border border-[#E2E6EE] py-1 px-3 rounded-full text-xs font-semibold">
          <Shield size={14} className="text-[#0A4EE4]" />
          <span className="text-[#5E667A]">Режим:</span>
          <select 
            value={currentUserRole} 
            onChange={handleRoleChange}
            className="bg-transparent font-bold text-[#0A4EE4] border-none focus:ring-0 focus:outline-none cursor-pointer pr-1"
          >
            <option value="student">Студент / Волонтер</option>
            <option value="organizer">Организатор</option>
            <option value="moderator">Модератор</option>
            <option value="admin">Администратор</option>
          </select>
        </div>

        {/* Notifications Icon & Panel */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (!showNotifications && unreadCount > 0) {
                // Wait briefly before reading to allow viewing
              }
            }}
            className="p-2 text-[#5E667A] hover:bg-[#F4F5F9] rounded-full transition-all relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#D1293E] rounded-full border border-white" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E2E6EE] rounded-2xl shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[#E2E6EE] flex justify-between items-center bg-[#F8FAFC]">
                <span className="text-sm font-bold text-[#1A1D20]">Уведомления</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={() => {
                      markNotificationsRead();
                      setShowNotifications(false);
                    }}
                    className="text-xs font-semibold text-[#0A4EE4] hover:underline"
                  >
                    Прочитать все
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-[#E2E6EE]">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-[#9CA3AF]">Нет уведомлений</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`p-4 transition-colors ${n.read ? 'bg-white' : 'bg-[#F0F5FF]'}`}>
                      <p className="text-xs text-[#1A1D20] leading-relaxed">{n.message}</p>
                      <span className="text-[10px] text-[#9CA3AF] mt-1 block">{n.timestamp}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-[1px] h-8 bg-[#E2E6EE]" />

        {/* User Card */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-semibold text-[#1A1D20]">{activeUser.name}</div>
            <div className={`text-[10px] inline-block font-semibold px-2 py-0.5 border rounded-full mt-0.5 ${roleLabels[currentUserRole].bg} ${roleLabels[currentUserRole].color}`}>
              {roleLabels[currentUserRole].label}
            </div>
          </div>
          
          <div className="w-10 h-10 rounded-full bg-[#0A4EE4] text-white flex items-center justify-center font-bold text-base shadow-sm border border-[#0A4EE4]/10">
            {getAvatarLetter()}
          </div>
        </div>
      </div>
    </header>
  );
};
