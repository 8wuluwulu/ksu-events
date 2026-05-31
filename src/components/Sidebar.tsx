import { useKsu } from '../context/KsuContext';
import { 
  Calendar, 
  Ticket, 
  Users, 
  FileText, 
  ClipboardText, 
  Question, 
  SignOut,
  FolderSimple
} from '@phosphor-icons/react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab }) => {
  const { currentUserRole, changeRole } = useKsu();

  const handleExit = () => {
    if (confirm('Вы уверены, что хотите выйти из текущей сессии?')) {
      changeRole('student');
      setCurrentTab('events');
    }
  };

  const getNavItems = () => {
    const items = [
      { id: 'events', label: 'Мероприятия', icon: FolderSimple },
      { id: 'calendar', label: 'Календарь', icon: Calendar },
    ];

    if (currentUserRole === 'student') {
      items.push({ id: 'tickets', label: 'Мои билеты', icon: Ticket });
    } else if (currentUserRole === 'organizer') {
      items.push({ id: 'my-events', label: 'Мои мероприятия', icon: ClipboardText });
    } else if (currentUserRole === 'moderator') {
      items.push({ id: 'reviews', label: 'Заявки на рассмотрение', icon: FileText });
    } else if (currentUserRole === 'admin') {
      items.push({ id: 'admin-events', label: 'Управление мероприятиями', icon: ClipboardText });
      items.push({ id: 'admin-users', label: 'Управление пользователями', icon: Users });
    }

    return items;
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 bg-[#F4F5F9] border-r border-[#E2E6EE] h-screen flex flex-col justify-between select-none shrink-0 sticky top-0">
      <div className="flex flex-col">
        {/* Brand Logo */}
        <div className="h-16 flex items-center px-6 border-b border-[#E2E6EE] gap-2">
          <span className="text-xl font-bold tracking-tight text-[#0A4EE4]">КГУ.Мероприятия</span>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-[#0A4EE4] text-white shadow-sm' 
                    : 'text-[#5E667A] hover:bg-[#E8ECF4] hover:text-[#1A1D20]'
                }`}
              >
                <Icon size={20} weight={isActive ? "fill" : "regular"} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer controls */}
      <div className="p-4 border-t border-[#E2E6EE] space-y-1">
        <button 
          onClick={() => alert('Служба поддержки: support@ksu.edu.ru\nТелефон: +7 (4942) 49-80-00')}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#5E667A] hover:bg-[#E8ECF4] hover:text-[#1A1D20] transition-all"
        >
          <Question size={20} />
          <span>Помощь</span>
        </button>
        
        <button 
          onClick={handleExit}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#D1293E] hover:bg-[#FDE8E9] transition-all"
        >
          <SignOut size={20} />
          <span>Выйти</span>
        </button>
      </div>
    </aside>
  );
};
