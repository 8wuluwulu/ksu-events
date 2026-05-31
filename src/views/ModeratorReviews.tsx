import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import { CalendarBlank, MapPin, User, Users, Check, X, FileText } from '@phosphor-icons/react';

export const ModeratorReviews: React.FC = () => {
  const { events, approveEvent, rejectEvent } = useKsu();
  const [selectedEventId, setSelectedEventId] = useState<string>('1'); // Pre-select "Physics Seminar"
  
  // Reject reason dialog state
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  // Get only pending events
  const pendingEvents = events.filter(e => e.status === 'pending');

  const selectedEvent = pendingEvents.find(e => e.id === selectedEventId) || pendingEvents[0];

  const handleApprove = () => {
    if (!selectedEvent) return;
    if (confirm(`Вы уверены, что хотите ОДОБРИТЬ мероприятие "${selectedEvent.title}"?`)) {
      approveEvent(selectedEvent.id);
      // Select next pending item if exists
      const nextPending = pendingEvents.find(e => e.id !== selectedEvent.id);
      if (nextPending) setSelectedEventId(nextPending.id);
    }
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      alert('Пожалуйста, укажите причину отклонения.');
      return;
    }
    rejectEvent(selectedEvent.id, rejectionReason);
    setIsRejecting(false);
    setRejectionReason('');
    
    // Select next pending item if exists
    const nextPending = pendingEvents.find(e => e.id !== selectedEvent.id);
    if (nextPending) setSelectedEventId(nextPending.id);
  };

  return (
    <div className="flex-1 flex h-[calc(100vh-4rem)] bg-[#F4F5F9] select-none animate-fade-in">
      {/* Left queue panel */}
      <div className="w-[450px] bg-white border-r border-[#E2E6EE] flex flex-col h-full shrink-0">
        <div className="p-6 border-b border-[#E2E6EE] flex justify-between items-center bg-[#F8FAFC]">
          <span className="text-xs font-bold text-[#5E667A] uppercase tracking-wider">ОЧЕРЕДЬ</span>
          <span className="bg-[#0A4EE4]/10 text-[#0A4EE4] text-xs font-bold px-2 py-0.5 rounded-full">
            {pendingEvents.length} заявок
          </span>
        </div>

        {/* Scrollable pending list */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E6EE]">
          {pendingEvents.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#9CA3AF] flex flex-col items-center gap-2">
              <FileText size={48} className="text-[#B0B5C4]" />
              <p className="font-semibold">В очереди модерации пусто</p>
              <p className="text-xs font-normal">Все заявки рассмотрены! Загляните позже.</p>
            </div>
          ) : (
            pendingEvents.map((evt, idx) => {
              const isSelected = selectedEvent && selectedEvent.id === evt.id;
              // Mock wait times matching Screenshot 4
              const waitTimes = ['2 часа', '1 час', '10 минут', '5 минут'];
              const waitTime = waitTimes[idx % waitTimes.length];
              
              return (
                <button
                  key={evt.id}
                  onClick={() => setSelectedEventId(evt.id)}
                  className={`w-full text-left p-6 transition-all flex flex-col gap-2 ${
                    isSelected ? 'bg-[#F0F5FF]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="bg-[#FEF9C3] text-[#A16207] text-[10px] font-extrabold px-2 py-0.5 rounded-sm">ОЖИДАЕТ</span>
                    <span className="text-[10px] text-[#9CA3AF] font-semibold">{waitTime}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#1A1D20] line-clamp-1">{evt.title}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-[#5E667A]">
                    <MapPin size={14} />
                    <span>{evt.building} • {evt.classroom}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right side detailed application panel */}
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

              {/* Information Grid Boxes (Screenshot 4 design style) */}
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

              {selectedEvent.volunteersNeeded > 0 && (
                <div className="bg-slate-50 border border-[#E2E6EE] rounded-2xl p-6 space-y-2">
                  <span className="text-xs font-bold text-[#1A1D20] block">Задачи волонтеров:</span>
                  <p className="text-xs text-[#5E667A] leading-relaxed font-normal">{selectedEvent.volunteerTasks}</p>
                </div>
              )}
            </div>

            {/* Footer with actions: Approve / Reject (Screenshot 4 design style) */}
            <div className="px-8 py-4 bg-[#F8FAFC] border-t border-[#E2E6EE] flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setIsRejecting(true)}
                className="border border-[#D1293E] hover:bg-[#FDE8E9] text-[#D1293E] text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
              >
                <X size={16} weight="bold" />
                <span>Отклонить</span>
              </button>
              <button
                onClick={handleApprove}
                className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
              >
                <Check size={16} weight="bold" />
                <span>Одобрить</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[#9CA3AF] border-2 border-dashed border-[#E2E6EE] rounded-2xl p-8">
            <FileText size={48} className="mb-2" />
            <p className="text-sm font-semibold">Все заявки рассмотрены</p>
            <p className="text-xs">Новые заявки появятся в левой очереди после их создания организаторами.</p>
          </div>
        )}
      </div>

      {/* Reject Reason Modal */}
      {isRejecting && selectedEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#E2E6EE] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#E2E6EE] pb-3">
              <h3 className="text-lg font-bold text-[#1A1D20]">Отклонить заявку</h3>
              <button 
                onClick={() => setIsRejecting(false)}
                className="text-[#9CA3AF] hover:text-[#5E667A] text-xl font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleRejectSubmit} className="space-y-4 text-xs font-semibold">
              <p className="text-xs text-[#5E667A] font-normal leading-relaxed">
                Пожалуйста, укажите причину отклонения мероприятия <strong>"{selectedEvent.title}"</strong>. Организатор получит уведомление с этой причиной.
              </p>
              
              <div className="space-y-1">
                <label className="text-xs text-[#5E667A] block">Причина отклонения</label>
                <textarea 
                  value={rejectionReason}
                  rows={4}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="В указанное время корпус перегружен / Конфликт расписания аудитории 402"
                  className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                  autoFocus
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E2E6EE]">
                <button 
                  type="button"
                  onClick={() => setIsRejecting(false)}
                  className="border border-[#E2E6EE] text-[#5E667A] px-4 py-2.5 rounded-xl cursor-pointer hover:bg-[#F4F5F9]"
                >
                  Отмена
                </button>
                <button 
                  type="submit"
                  className="bg-[#D1293E] hover:bg-[#B91C1C] text-white px-4 py-2.5 rounded-xl cursor-pointer shadow-sm active:scale-95"
                >
                  Подтвердить отклонение
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
