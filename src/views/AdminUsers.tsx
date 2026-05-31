import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import type { UserRole, UserStatus } from '../context/KsuContext';
import { Funnel, Plus, Prohibit, UserCircleGear, CheckCircle } from '@phosphor-icons/react';

interface AdminUsersProps {
  searchQuery: string;
}

export const AdminUsers: React.FC<AdminUsersProps> = ({ searchQuery }) => {
  const { users, toggleBlockUser, updateUserRole } = useKsu();
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Local state for role change dropdown
  const [editingUserId, setEditingUserId] = useState<string | null>(null);

  // Local state for Add User Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('student');

  const { addNotification } = useKsu();

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      alert('Заполните все поля!');
      return;
    }
    // Simulate user creation
    alert(`Пользователь ${newUserName} успешно добавлен! (Симуляция)`);
    addNotification(`Добавлен новый пользователь: ${newUserName} (${newUserEmail}) with role ${newUserRole}.`);
    setShowAddModal(false);
    setNewUserName('');
    setNewUserEmail('');
    setNewUserRole('student');
  };

  const getFilteredUsers = () => {
    return users.filter(user => {
      const matchesSearch = 
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        user.email.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      
      let matchesStatus = true;
      if (statusFilter === 'all') matchesStatus = true;
      else if (statusFilter === 'online') matchesStatus = user.status === 'online';
      else if (statusFilter === 'offline') matchesStatus = user.status === 'offline';
      else if (statusFilter === 'blocked') matchesStatus = user.status === 'blocked';

      return matchesSearch && matchesRole && matchesStatus;
    });
  };

  const handleBlockClick = (userId: string) => {
    const result = toggleBlockUser(userId);
    if (!result.success) {
      alert(result.message);
    }
  };

  const filteredUsers = getFilteredUsers();

  const roleStyles: Record<UserRole, { label: string; text: string; bg: string }> = {
    student: { label: 'Студент', text: 'text-[#5E667A]', bg: 'bg-[#E8ECF4]' },
    organizer: { label: 'Организатор', text: 'text-[#4F46E5]', bg: 'bg-[#EEF2F6]' },
    moderator: { label: 'Модератор', text: 'text-[#0284C7]', bg: 'bg-[#E0F2FE]' },
    admin: { label: 'Админ', text: 'text-[#9A3412]', bg: 'bg-[#FFEDD5]' }
  };

  const statusStyles: Record<UserStatus, { label: string; text: string; bg: string; dot: string }> = {
    online: { label: 'В сети', text: 'text-[#16A34A]', bg: 'bg-[#DCFCE7]', dot: 'bg-[#16A34A]' },
    offline: { label: 'Не в сети', text: 'text-[#5E667A]', bg: 'bg-[#E8ECF4]', dot: 'bg-[#9CA3AF]' },
    blocked: { label: 'Заблокирован', text: 'text-[#D1293E]', bg: 'bg-[#FDE8E9]', dot: 'bg-[#D1293E]' }
  };

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getAvatarBg = (name: string) => {
    const char = name.charCodeAt(0);
    const bgs = [
      'bg-indigo-700',
      'bg-emerald-700',
      'bg-amber-700',
      'bg-rose-700',
      'bg-sky-700',
      'bg-purple-700'
    ];
    return bgs[char % bgs.length];
  };

  return (
    <div className="p-8 space-y-6 animate-fade-in select-none">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-[#1A1D20] tracking-tight leading-none m-0">Управление пользователями</h1>
      </div>

      {/* Filter and Add controls */}
      <div className="bg-white border border-[#E2E6EE] rounded-2xl p-4 flex gap-4 items-center justify-between shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="flex gap-4 items-center flex-1">
          {/* Search box overlay */}
          <div className="text-xs text-[#5E667A] font-semibold flex items-center gap-1">
            <Funnel size={16} /> Фильтры:
          </div>

          {/* Role filter */}
          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#0A4EE4]"
          >
            <option value="all">Все роли</option>
            <option value="student">Студент</option>
            <option value="organizer">Организатор</option>
            <option value="moderator">Модератор</option>
            <option value="admin">Администратор</option>
          </select>

          {/* Status Filter */}
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#0A4EE4]"
          >
            <option value="all">Все статусы</option>
            <option value="online">В сети</option>
            <option value="offline">Не в сети</option>
            <option value="blocked">Заблокирован</option>
          </select>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-sm active:scale-95"
        >
          <Plus size={16} weight="bold" />
          <span>Добавить</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-[#E2E6EE] rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E6EE] bg-[#F8FAFC]">
                <th className="px-6 py-4 text-xs font-bold text-[#5E667A] uppercase tracking-wider">Пользователь</th>
                <th className="px-6 py-4 text-xs font-bold text-[#5E667A] uppercase tracking-wider">Эл. почта</th>
                <th className="px-6 py-4 text-xs font-bold text-[#5E667A] uppercase tracking-wider">Роль</th>
                <th className="px-6 py-4 text-xs font-bold text-[#5E667A] uppercase tracking-wider">Статус</th>
                <th className="px-6 py-4 text-xs font-bold text-[#5E667A] uppercase tracking-wider text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EE]">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-[#9CA3AF]">
                    Пользователь не найден. Проверьте правильность ввода данных.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-[#F8FAFC]/50 transition-colors">
                    {/* User Profile */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full ${getAvatarBg(user.name)} text-white flex items-center justify-center text-xs font-bold shadow-inner`}>
                          {getInitials(user.name)}
                        </div>
                        <div className="text-sm font-semibold text-[#1A1D20]">{user.name}</div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#5E667A]">
                      {user.email}
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {editingUserId === user.id ? (
                        <select
                          value={user.role}
                          onChange={(e) => {
                            updateUserRole(user.id, e.target.value as UserRole);
                            setEditingUserId(null);
                          }}
                          onBlur={() => setEditingUserId(null)}
                          className="bg-white border border-[#E2E6EE] rounded-lg px-2 py-1 text-xs font-medium focus:outline-none focus:border-[#0A4EE4]"
                          autoFocus
                        >
                          <option value="student">Студент</option>
                          <option value="organizer">Организатор</option>
                          <option value="moderator">Модератор</option>
                          <option value="admin">Администратор</option>
                        </select>
                      ) : (
                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${roleStyles[user.role].bg} ${roleStyles[user.role].text}`}>
                          {roleStyles[user.role].label}
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full ${statusStyles[user.status].bg} ${statusStyles[user.status].text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusStyles[user.status].dot}`} />
                        <span>{statusStyles[user.status].label}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <div className="flex justify-end gap-2">
                        {/* Edit Role Button */}
                        <button
                          onClick={() => setEditingUserId(editingUserId === user.id ? null : user.id)}
                          className="p-1.5 text-[#5E667A] hover:bg-[#F4F5F9] hover:text-[#0A4EE4] rounded-lg transition-colors cursor-pointer"
                          title="Изменить роль"
                        >
                          <UserCircleGear size={20} />
                        </button>
                        
                        {/* Block Button */}
                        <button
                          onClick={() => handleBlockClick(user.id)}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            user.status === 'blocked'
                              ? 'text-[#16A34A] hover:bg-[#DCFCE7]'
                              : 'text-[#D1293E] hover:bg-[#FDE8E9]'
                          }`}
                          title={user.status === 'blocked' ? 'Разблокировать' : 'Заблокировать'}
                        >
                          {user.status === 'blocked' ? <CheckCircle size={20} /> : <Prohibit size={20} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal Simulation */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#E2E6EE] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#E2E6EE] pb-3">
              <h3 className="text-lg font-bold text-[#1A1D20]">Добавить пользователя</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-[#9CA3AF] hover:text-[#5E667A] text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleAddUser} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-xs text-[#5E667A] block">ФИО</label>
                <input 
                  type="text" 
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Иванов И.И."
                  className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#5E667A] block">Эл. почта</label>
                <input 
                  type="email" 
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="i.ivanov@university.edu"
                  className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#5E667A] block">Роль</label>
                <select 
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#0A4EE4]"
                >
                  <option value="student">Студент</option>
                  <option value="organizer">Организатор</option>
                  <option value="moderator">Модератор</option>
                  <option value="admin">Администратор</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="border border-[#E2E6EE] text-[#5E667A] px-4 py-2.5 rounded-xl cursor-pointer hover:bg-[#F4F5F9]"
                >
                  Отмена
                </button>
                <button 
                  type="submit"
                  className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white px-4 py-2.5 rounded-xl cursor-pointer shadow-sm active:scale-95"
                >
                  Добавить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
