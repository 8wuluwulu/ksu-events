import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import { MapPin, CalendarBlank, User, Users, ClipboardText } from '@phosphor-icons/react';

interface AdminEventsProps {
  searchQuery: string;
}

export const AdminEvents: React.FC<AdminEventsProps> = ({ searchQuery }) => {
  const { events, editEvent } = useKsu();
  const [selectedEventId, setSelectedEventId] = useState<string>('2'); // Pre-select "Seminar on Math"
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Edit Form state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editBuilding, setEditBuilding] = useState('');
  const [editClassroom, setEditClassroom] = useState('');
  const [editSeats, setEditSeats] = useState(50);
  const [editVolunteers, setEditVolunteers] = useState(0);

  const selectedEvent = events.find(e => e.id === selectedEventId) || events[0];

  const handleEditClick = () => {
    if (!selectedEvent) return;
    setEditTitle(selectedEvent.title);
    setEditDesc(selectedEvent.description);
    setEditDate(selectedEvent.date);
    setEditTime(selectedEvent.time);
    setEditBuilding(selectedEvent.building);
    setEditClassroom(selectedEvent.classroom);
    setEditSeats(selectedEvent.seatsLimit);
    setEditVolunteers(selectedEvent.volunteersNeeded);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      alert('Невозможно сохранить пустые поля. Поле "Название" обязательно.');
      return;
    }
    
    editEvent(selectedEvent.id, {
      title: editTitle,
      description: editDesc,
      date: editDate,
      time: editTime,
      building: editBuilding,
      classroom: editClassroom,
      seatsLimit: editSeats,
      volunteersNeeded: editVolunteers
    });
    
    setIsEditing(false);
  };

  const filteredEvents = events.filter(evt => {
    const matchesSearch = evt.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          evt.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || evt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <span className="bg-[#DCFCE7] text-[#16A34A] text-[10px] font-bold px-2 py-0.5 rounded-full">ОПУБЛИКОВАНО</span>;
      case 'pending':
        return <span className="bg-[#FEF9C3] text-[#A16207] text-[10px] font-bold px-2 py-0.5 rounded-full">НА МОВЕРАЦИИ</span>;
      case 'rejected':
        return <span className="bg-[#FDE8E9] text-[#D1293E] text-[10px] font-bold px-2 py-0.5 rounded-full">ОТКЛОНЕНО</span>;
      case 'cancelled':
        return <span className="bg-[#E8ECF4] text-[#5E667A] text-[10px] font-bold px-2 py-0.5 rounded-full">ОТМЕНЕНО</span>;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 flex h-[calc(100vh-4rem)] bg-[#F4F5F9] select-none animate-fade-in">
      {/* Left side list */}
      <div className="w-[450px] bg-white border-r border-[#E2E6EE] flex flex-col h-full shrink-0">
        <div className="p-6 border-b border-[#E2E6EE] space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-[#5E667A] uppercase tracking-wider">СПИСОК МЕРОПРИЯТИЙ</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-2 py-1 text-xs font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">Все статусы</option>
              <option value="approved">Опубликованные</option>
              <option value="pending">На проверке</option>
              <option value="rejected">Отклоненные</option>
              <option value="cancelled">Отмененные</option>
            </select>
          </div>
        </div>

        {/* Scrollable list */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E6EE]">
          {filteredEvents.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#9CA3AF]">Нет подходящих мероприятий</div>
          ) : (
            filteredEvents.map((evt) => {
              const isSelected = selectedEvent && selectedEvent.id === evt.id;
              return (
                <button
                  key={evt.id}
                  onClick={() => setSelectedEventId(evt.id)}
                  className={`w-full text-left p-6 transition-all flex flex-col gap-2 ${
                    isSelected ? 'bg-[#F0F5FF]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="bg-[#FEF9C3] text-[#A16207] text-[10px] font-extrabold px-2 py-0.5 rounded-sm">ПРЕДСТОЯЩЕЕ</span>
                    <span className="text-[10px] text-[#9CA3AF] font-medium">{evt.date.split('-').reverse().join('.')}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#1A1D20] line-clamp-1">{evt.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#5E667A]">
                    <MapPin size={14} />
                    <span>{evt.building} • {evt.classroom}</span>
                  </div>
                  <div className="mt-1 flex justify-between items-center">
                    {getStatusBadge(evt.status)}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right side detailed view */}
      <div className="flex-1 bg-[#F4F5F9] p-8 overflow-y-auto h-full flex flex-col">
        {selectedEvent ? (
          <div className="bg-white border border-[#E2E6EE] rounded-2xl overflow-hidden shadow-sm flex flex-col flex-1 max-w-3xl">
            {/* Banner image matching screenshot */}
            <div className="h-56 bg-slate-900 relative overflow-hidden shrink-0">
              <img 
                src={selectedEvent.bannerImage} 
                alt={selectedEvent.title} 
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute top-6 left-6">
                <span className="bg-[#FFEAA7] text-[#9A6E2A] text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
                  {selectedEvent.tag.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Event Info */}
            <div className="p-8 space-y-6 flex-1">
              <div className="space-y-3">
                <h2 className="text-3xl font-extrabold text-[#1A1D20] tracking-tight leading-tight">{selectedEvent.title}</h2>
                <p className="text-sm text-[#5E667A] leading-relaxed font-normal">{selectedEvent.description}</p>
              </div>

              {/* Information Grid Boxes (Screenshot 2 design style) */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-4 flex gap-3 items-center">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0A4EE4] flex items-center justify-center shrink-0">
                    <CalendarBlank size={20} weight="fill" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider block">Дата и время</span>
                    <span className="text-xs font-bold text-[#1A1D20] block">{selectedEvent.date}</span>
                    <span className="text-[11px] text-[#5E667A] block">{selectedEvent.time}</span>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-4 flex gap-3 items-center">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                    <MapPin size={20} weight="fill" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider block">Корпус/Аудитория</span>
                    <span className="text-xs font-bold text-[#1A1D20] block">{selectedEvent.building}</span>
                    <span className="text-[11px] text-[#5E667A] block">{selectedEvent.classroom}</span>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-4 flex gap-3 items-center">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <User size={20} weight="fill" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider block">Организатор</span>
                    <span className="text-xs font-bold text-[#1A1D20] block">{selectedEvent.organizer}</span>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-4 flex gap-3 items-center">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Users size={20} weight="fill" />
                  </div>
                  <div>
                    <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider block">Ожидаемая посещаемость</span>
                    <span className="text-xs font-bold text-[#1A1D20] block">{selectedEvent.seatsLimit} участников</span>
                    {selectedEvent.volunteersNeeded > 0 && (
                      <span className="text-[11px] text-[#5E667A] block">Требуется волонтеров: {selectedEvent.volunteersNeeded}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status alerts */}
              {selectedEvent.rejectionReason && selectedEvent.status === 'rejected' && (
                <div className="bg-[#FDE8E9] border border-[#FCA5A5] rounded-xl p-4">
                  <span className="text-xs font-bold text-[#D1293E] block mb-1">Причина отклонения:</span>
                  <p className="text-xs text-[#7F1D1D] leading-normal">{selectedEvent.rejectionReason}</p>
                </div>
              )}
            </div>

            {/* Footer with actions (Modify Event) */}
            <div className="px-8 py-4 bg-[#F8FAFC] border-t border-[#E2E6EE] flex justify-end shrink-0">
              <button
                onClick={handleEditClick}
                className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
              >
                Изменить мероприятие
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[#9CA3AF] border-2 border-dashed border-[#E2E6EE] rounded-2xl p-8">
            <ClipboardText size={48} className="mb-2" />
            <p className="text-sm">Выберите мероприятие из списка для просмотра деталей</p>
          </div>
        )}
      </div>

      {/* Edit Event Modal */}
      {isEditing && selectedEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-[#E2E6EE] shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#E2E6EE] pb-3">
              <h3 className="text-lg font-bold text-[#1A1D20]">Редактировать мероприятие</h3>
              <button 
                onClick={() => setIsEditing(false)}
                className="text-[#9CA3AF] hover:text-[#5E667A] text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="text-xs text-[#5E667A] block">Название мероприятия</label>
                <input 
                  type="text" 
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#5E667A] block">Описание</label>
                <textarea 
                  value={editDesc}
                  rows={4}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Дата</label>
                  <input 
                    type="date" 
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Время</label>
                  <input 
                    type="text" 
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    placeholder="14:00 - 16:30"
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Корпус</label>
                  <select 
                    value={editBuilding}
                    onChange={(e) => setEditBuilding(e.target.value)}
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#0A4EE4]"
                  >
                    <option value="Корпус Е">Корпус Е</option>
                    <option value="Корпус Б">Корпус Б</option>
                    <option value="Корпус А">Корпус А</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Аудитория</label>
                  <input 
                    type="text" 
                    value={editClassroom}
                    onChange={(e) => setEditClassroom(e.target.value)}
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Лимит участников</label>
                  <input 
                    type="number" 
                    value={editSeats}
                    onChange={(e) => setEditSeats(parseInt(e.target.value))}
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Требуется волонтеров</label>
                  <input 
                    type="number" 
                    value={editVolunteers}
                    onChange={(e) => setEditVolunteers(parseInt(e.target.value))}
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E2E6EE]">
                <button 
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="border border-[#E2E6EE] text-[#5E667A] px-4 py-2.5 rounded-xl cursor-pointer hover:bg-[#F4F5F9]"
                >
                  Отмена
                </button>
                <button 
                  type="submit"
                  className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white px-4 py-2.5 rounded-xl cursor-pointer shadow-sm active:scale-95"
                >
                  Сохранить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
