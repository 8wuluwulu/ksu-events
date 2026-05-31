import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import type { EventStatus } from '../context/KsuContext';
import { 
  CalendarBlank, 
  MapPin, 
  User, 
  Users, 
  Plus, 
  Trash, 
  NotePencil, 
  ArrowLeft, 
  ArrowRight, 
  CheckSquare, 
  Info,
  ClipboardText
} from '@phosphor-icons/react';

export const OrganizerCabinet: React.FC = () => {
  const { events, addEvent, editEvent, cancelEvent } = useKsu();
  const [selectedEventId, setSelectedEventId] = useState<string>('2'); // default selection

  // Wizard state
  const [showWizard, setShowWizard] = useState(false);
  const [wizardTab, setWizardTab] = useState<'info' | 'time' | 'volunteers'>('info');
  
  // Wizard Form Fields
  const [wTitle, setWTitle] = useState('');
  const [wDesc, setWDesc] = useState('');
  const [wType, setWType] = useState('meeting'); // meeting | sports
  const [wAudience, setWAudience] = useState('students'); // students | teachers
  const [wExpected, setWExpected] = useState(50);
  const [wDate, setWDate] = useState('');
  const [wTimeStart, setWTimeStart] = useState('14:00');
  const [wTimeEnd, setWTimeEnd] = useState('16:30');
  const [wBuilding, setWBuilding] = useState('Корпус Е');
  const [wClassroom, setWClassroom] = useState('');
  
  const [wNeedVolunteers, setWNeedVolunteers] = useState(false);
  const [wVolunteersNeeded, setWVolunteersNeeded] = useState(3);
  const [wVolunteerTasks, setWVolunteerTasks] = useState('');

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editBuilding, setEditBuilding] = useState('');
  const [editClassroom, setEditClassroom] = useState('');

  // Filter events created by Volkov P.A. (our active organizer profile)
  const organizerName = 'Доц. Волков П.А.';
  const myEvents = events.filter(e => e.organizer === organizerName);
  
  const selectedEvent = myEvents.find(e => e.id === selectedEventId) || myEvents[0];

  // Room simulation based on building selected
  const getAvailableClassrooms = (building: string) => {
    if (building === 'Корпус А') {
      return []; // Simulate "all rooms busy" error for Building A
    }
    if (building === 'Корпус Б') {
      return ['Аудитория 407', 'Аудитория 207', 'Коворкинг 4 этаж'];
    }
    return ['Аудитория 402', 'Аудитория 101', 'Актовый зал'];
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Exception 2: check required
    if (!wTitle.trim() || !wDate || !wClassroom) {
      alert('Заполните все обязательные поля! (Подсвечено красным)');
      return;
    }

    const availableClassrooms = getAvailableClassrooms(wBuilding);
    // Exception 1: Schedule conflict checking
    if (availableClassrooms.length === 0) {
      alert('В указанное время в данном корпусе нет свободных мест. Пожалуйста, выберите другое время или корпус.');
      return;
    }

    addEvent({
      title: wTitle,
      description: wDesc,
      bannerImage: wType === 'sports' 
        ? 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=800' 
        : 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800',
      tag: 'ОЖИДАЕТ УТВЕРЖДЕНИЯ',
      date: wDate,
      time: `${wTimeStart} - ${wTimeEnd}`,
      building: wBuilding,
      classroom: wClassroom,
      organizer: organizerName,
      expectedAttendance: wExpected,
      seatsLimit: wExpected,
      volunteersNeeded: wNeedVolunteers ? wVolunteersNeeded : 0,
      volunteerTasks: wNeedVolunteers ? wVolunteerTasks : ''
    });

    // Reset wizard
    resetWizardState();
    setShowWizard(false);
  };

  const handleCancelWizard = () => {
    // Exception 3: Cancel confirmation
    if (wTitle || wDesc || wDate) {
      if (confirm('Введенные данные не будут сохранены. Выйти?')) {
        resetWizardState();
        setShowWizard(false);
      }
    } else {
      setShowWizard(false);
    }
  };

  const resetWizardState = () => {
    setWTitle('');
    setWDesc('');
    setWType('meeting');
    setWAudience('students');
    setWExpected(50);
    setWDate('');
    setWTimeStart('14:00');
    setWTimeEnd('16:30');
    setWBuilding('Корпус Е');
    setWClassroom('');
    setWNeedVolunteers(false);
    setWVolunteersNeeded(3);
    setWVolunteerTasks('');
    setWizardTab('info');
  };

  const handleEditClick = () => {
    if (!selectedEvent) return;
    setEditTitle(selectedEvent.title);
    setEditDesc(selectedEvent.description);
    setEditDate(selectedEvent.date);
    setEditTime(selectedEvent.time);
    setEditBuilding(selectedEvent.building);
    setEditClassroom(selectedEvent.classroom);
    setIsEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      alert('Заполните все обязательные поля!');
      return;
    }
    
    // Check if time, building or classroom has changed
    const timeOrLocChanged = 
      editDate !== selectedEvent.date ||
      editTime !== selectedEvent.time ||
      editBuilding !== selectedEvent.building ||
      editClassroom !== selectedEvent.classroom;

    editEvent(selectedEvent.id, {
      title: editTitle,
      description: editDesc,
      date: editDate,
      time: editTime,
      building: editBuilding,
      classroom: editClassroom
    });

    if (timeOrLocChanged) {
      alert('Внимание! Изменения времени или места отправлены на повторное согласование модератору.');
    } else {
      alert('Изменения сохранены!');
    }

    setIsEditing(false);
  };

  const handleCancelClick = () => {
    if (!selectedEvent) return;
    // Exception 1: Event cancellation warnings
    if (confirm('Вы уверены? Все зарегистрированные участники получат автоматическое уведомление об отмене.')) {
      cancelEvent(selectedEvent.id);
      alert('Мероприятие успешно отменено. Рассылка уведомлений запущена.');
    }
  };

  const getStatusBadge = (status: EventStatus) => {
    switch (status) {
      case 'approved':
        return <span className="bg-[#DCFCE7] text-[#16A34A] text-[10px] font-bold px-2 py-0.5 rounded-full">ОПУБЛИКОВАНО</span>;
      case 'pending':
        return <span className="bg-[#FEF9C3] text-[#A16207] text-[10px] font-bold px-2 py-0.5 rounded-full">НА ПРОВЕРКЕ</span>;
      case 'rejected':
        return <span className="bg-[#FDE8E9] text-[#D1293E] text-[10px] font-bold px-2 py-0.5 rounded-full">ОТКЛОНЕНО</span>;
      case 'cancelled':
        return <span className="bg-[#E8ECF4] text-[#5E667A] text-[10px] font-bold px-2 py-0.5 rounded-full">ОТМЕНЕНО</span>;
      default:
        return null;
    }
  };

  const availableRooms = getAvailableClassrooms(wBuilding);

  return (
    <div className="flex-1 flex h-[calc(100vh-4rem)] bg-[#F4F5F9] select-none animate-fade-in">
      {/* Left List of My Events */}
      <div className="w-[450px] bg-white border-r border-[#E2E6EE] flex flex-col h-full shrink-0">
        <div className="p-6 border-b border-[#E2E6EE] flex justify-between items-center bg-[#F8FAFC]">
          <span className="text-xs font-bold text-[#5E667A] uppercase tracking-wider">МОИ МЕРОПРИЯТИЯ</span>
          <button 
            onClick={() => setShowWizard(true)}
            className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <Plus size={16} weight="bold" />
            <span>Создать</span>
          </button>
        </div>

        {/* Scroll list */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E6EE]">
          {myEvents.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#9CA3AF]">Вы еще не создали ни одного мероприятия</div>
          ) : (
            myEvents.map((evt) => {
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
                    <span className="bg-[#FEF9C3] text-[#A16207] text-[10px] font-extrabold px-2 py-0.5 rounded-sm">
                      {evt.status === 'approved' ? 'АКТИВНО' : 'СТАТУС'}
                    </span>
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

      {/* Right details / Edit / Cancel Panel */}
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
                    <span className="text-[11px] text-[#5E667A] block">Записано: {selectedEvent.registeredCount}</span>
                  </div>
                </div>
              </div>

              {/* Rejection / Volunteers notes */}
              {selectedEvent.rejectionReason && selectedEvent.status === 'rejected' && (
                <div className="bg-[#FDE8E9] border border-[#FCA5A5] rounded-xl p-4 flex gap-2.5 items-start">
                  <Info size={20} className="text-[#D1293E] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-[#D1293E] block">Причина отклонения заявки:</span>
                    <p className="text-xs text-[#7F1D1D] leading-normal font-normal">{selectedEvent.rejectionReason}</p>
                  </div>
                </div>
              )}

              {selectedEvent.volunteersNeeded > 0 && (
                <div className="bg-slate-50 border border-[#E2E6EE] rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <span className="text-xs font-bold text-[#1A1D20] block">Волонтерская программа</span>
                    <span className="text-xs text-[#5E667A] font-normal leading-normal">{selectedEvent.volunteerTasks}</span>
                  </div>
                  <div className="bg-white border border-[#E2E6EE] p-3 rounded-xl text-center shrink-0">
                    <span className="text-xs font-bold text-[#0A4EE4] block">{selectedEvent.volunteersCount} / {selectedEvent.volunteersNeeded}</span>
                    <span className="text-[10px] text-[#9CA3AF] block font-bold">Набрано волонтеров</span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer with actions (Edit / Cancel Event) */}
            <div className="px-8 py-4 bg-[#F8FAFC] border-t border-[#E2E6EE] flex justify-between shrink-0">
              {selectedEvent.status !== 'cancelled' ? (
                <button
                  onClick={handleCancelClick}
                  className="border border-[#D1293E] hover:bg-[#FDE8E9] text-[#D1293E] text-xs font-bold px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                >
                  <Trash size={16} />
                  <span>Отменить мероприятие</span>
                </button>
              ) : (
                <div />
              )}
              {selectedEvent.status !== 'cancelled' && selectedEvent.status !== 'rejected' && (
                <button
                  onClick={handleEditClick}
                  className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
                >
                  <NotePencil size={16} />
                  <span>Редактировать</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-[#9CA3AF] border-2 border-dashed border-[#E2E6EE] rounded-2xl p-8">
            <ClipboardText size={48} className="mb-2" />
            <p className="text-sm">Нет мероприятий. Нажмите кнопку "Создать", чтобы создать заявку на мероприятие.</p>
          </div>
        )}
      </div>

      {/* Creation Wizard Dialog */}
      {showWizard && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-[#E2E6EE] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E2E6EE] flex justify-between items-center bg-[#F8FAFC]">
              <h3 className="text-lg font-bold text-[#1A1D20]">Заявка на мероприятие</h3>
              <button 
                onClick={handleCancelWizard}
                className="text-[#9CA3AF] hover:text-[#5E667A] font-bold text-xl cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Tabs head */}
            <div className="flex border-b border-[#E2E6EE] bg-[#F8FAFC]/50 text-xs font-bold select-none text-[#5E667A]">
              <button 
                onClick={() => setWizardTab('info')}
                className={`flex-1 py-3 text-center border-b-2 transition-all ${
                  wizardTab === 'info' ? 'border-[#0A4EE4] text-[#0A4EE4]' : 'border-transparent hover:text-[#1A1D20]'
                }`}
              >
                1. Общая информация
              </button>
              <button 
                onClick={() => {
                  if (wTitle.trim()) setWizardTab('time');
                  else alert('Сначала заполните Название на вкладке 1!');
                }}
                className={`flex-1 py-3 text-center border-b-2 transition-all ${
                  wizardTab === 'time' ? 'border-[#0A4EE4] text-[#0A4EE4]' : 'border-transparent hover:text-[#1A1D20]'
                }`}
              >
                2. Время и место
              </button>
              <button 
                onClick={() => {
                  if (wTitle.trim() && wDate && wClassroom) setWizardTab('volunteers');
                  else alert('Сначала заполните все поля на вкладках 1 и 2!');
                }}
                className={`flex-1 py-3 text-center border-b-2 transition-all ${
                  wizardTab === 'volunteers' ? 'border-[#0A4EE4] text-[#0A4EE4]' : 'border-transparent hover:text-[#1A1D20]'
                }`}
              >
                3. Волонтеры
              </button>
            </div>

            {/* Wizard Body Form */}
            <form onSubmit={handleCreateSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs font-semibold">
              
              {/* TAB 1: GENERAL INFO */}
              {wizardTab === 'info' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="space-y-1">
                    <label className="text-xs text-[#5E667A] block">Название мероприятия <span className="text-[#D1293E]">*</span></label>
                    <input 
                      type="text" 
                      value={wTitle}
                      onChange={(e) => setWTitle(e.target.value)}
                      placeholder="e.g. Мастер-класс по робототехнике"
                      className={`w-full bg-[#F4F5F9] border rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4] ${
                        !wTitle && 'border-[#E2E6EE]'
                      }`}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-[#5E667A] block">Описание</label>
                    <textarea 
                      value={wDesc}
                      rows={4}
                      onChange={(e) => setWDesc(e.target.value)}
                      placeholder="Краткое описание целей и программы мероприятия"
                      className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-[#5E667A] block">Тип мероприятия</label>
                      <select 
                        value={wType}
                        onChange={(e) => setWType(e.target.value)}
                        className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none"
                      >
                        <option value="meeting">Встреча со спикером</option>
                        <option value="sports">Спортивное мероприятие</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-[#5E667A] block">Целевая аудитория</label>
                      <select 
                        value={wAudience}
                        onChange={(e) => setWAudience(e.target.value)}
                        className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none"
                      >
                        <option value="students">Студенты</option>
                        <option value="teachers">Преподаватели</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-[#5E667A] block">Ожидаемое количество участников (Лимит)</label>
                    <div className="flex gap-4 items-center">
                      <label className="flex items-center gap-1.5 font-normal cursor-pointer">
                        <input 
                          type="radio" 
                          checked={wExpected === 10}
                          onChange={() => setWExpected(10)}
                          className="w-4 h-4 text-[#0A4EE4]"
                        />
                        <span>до 10 человек</span>
                      </label>
                      <label className="flex items-center gap-1.5 font-normal cursor-pointer">
                        <input 
                          type="radio" 
                          checked={wExpected === 50}
                          onChange={() => setWExpected(50)}
                          className="w-4 h-4 text-[#0A4EE4]"
                        />
                        <span>до 50 человек</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: TIME & LOCATION */}
              {wizardTab === 'time' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-[#5E667A] block">Дата проведения <span className="text-[#D1293E]">*</span></label>
                      <input 
                        type="date" 
                        value={wDate}
                        onChange={(e) => setWDate(e.target.value)}
                        className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-xs text-[#5E667A] block">Начало</label>
                        <input 
                          type="text" 
                          value={wTimeStart}
                          onChange={(e) => setWTimeStart(e.target.value)}
                          className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-2 py-2.5 text-xs font-normal text-center focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-[#5E667A] block">Конец</label>
                        <input 
                          type="text" 
                          value={wTimeEnd}
                          onChange={(e) => setWTimeEnd(e.target.value)}
                          className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-2 py-2.5 text-xs font-normal text-center focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-[#5E667A] block">Выберите корпус</label>
                    <select 
                      value={wBuilding}
                      onChange={(e) => {
                        setWBuilding(e.target.value);
                        setWClassroom(''); // reset room on change
                      }}
                      className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none"
                    >
                      <option value="Корпус Е">Корпус Е</option>
                      <option value="Корпус Б">Корпус Б</option>
                      <option value="Корпус А">Корпус А (Симуляция занятых мест)</option>
                    </select>
                  </div>

                  {/* Available Classroom lists simulation */}
                  <div className="space-y-2">
                    <label className="text-xs text-[#5E667A] block">Свободные аудитории в корпусе</label>
                    {availableRooms.length === 0 ? (
                      <div className="p-4 bg-[#FDE8E9] border border-[#FCA5A5] rounded-xl flex gap-2 items-center text-[#D1293E]">
                        <Info size={18} />
                        <span className="font-semibold">В указанное время в данном корпусе нет свободных мест. Пожалуйста, выберите другое время или корпус.</span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2">
                        {availableRooms.map((room) => (
                          <button
                            key={room}
                            type="button"
                            onClick={() => setWClassroom(room)}
                            className={`py-2 px-3 border rounded-xl text-center font-bold transition-all cursor-pointer ${
                              wClassroom === room 
                                ? 'bg-[#0A4EE4] border-[#0A4EE4] text-white' 
                                : 'border-[#E2E6EE] text-[#5E667A] bg-[#F8FAFC] hover:bg-[#E8ECF4]'
                            }`}
                          >
                            {room}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: VOLUNTEERS */}
              {wizardTab === 'volunteers' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between bg-[#F8FAFC] border border-[#E2E6EE] p-4 rounded-xl">
                    <div>
                      <span className="text-xs font-bold text-[#1A1D20] block">Нужны волонтеры?</span>
                      <span className="text-xs text-[#9CA3AF] font-normal block">Требуется ли помощь волонтеров в организации?</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={wNeedVolunteers}
                        onChange={(e) => setWNeedVolunteers(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0A4EE4]"></div>
                    </label>
                  </div>

                  {wNeedVolunteers && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="space-y-1">
                        <label className="text-xs text-[#5E667A] block">Необходимое количество волонтеров</label>
                        <input 
                          type="number" 
                          min={1}
                          max={20}
                          value={wVolunteersNeeded}
                          onChange={(e) => setWVolunteersNeeded(parseInt(e.target.value))}
                          className="w-24 bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs text-[#5E667A] block">Задачи для волонтеров</label>
                        <textarea 
                          value={wVolunteerTasks}
                          rows={3}
                          onChange={(e) => setWVolunteerTasks(e.target.value)}
                          placeholder="e.g. Проводить людей до места проведения, расставить стулья"
                          className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none focus:border-[#0A4EE4]"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Wizard Nav buttons */}
              <div className="flex justify-between pt-4 border-t border-[#E2E6EE] mt-6">
                {wizardTab !== 'info' ? (
                  <button 
                    type="button"
                    onClick={() => {
                      if (wizardTab === 'volunteers') setWizardTab('time');
                      else if (wizardTab === 'time') setWizardTab('info');
                    }}
                    className="border border-[#E2E6EE] text-[#5E667A] px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 hover:bg-[#F4F5F9]"
                  >
                    <ArrowLeft size={16} />
                    <span>Назад</span>
                  </button>
                ) : (
                  <button 
                    type="button"
                    onClick={handleCancelWizard}
                    className="border border-[#D1293E] text-[#D1293E] px-4 py-2.5 rounded-xl cursor-pointer hover:bg-[#FDE8E9]"
                  >
                    Отмена
                  </button>
                )}

                {wizardTab !== 'volunteers' ? (
                  <button 
                    type="button"
                    onClick={() => {
                      if (wizardTab === 'info') {
                        if (wTitle.trim()) setWizardTab('time');
                        else alert('Заполните название!');
                      } else if (wizardTab === 'time') {
                        if (wDate && wClassroom) setWizardTab('volunteers');
                        else alert('Укажите дату и аудиторию!');
                      }
                    }}
                    className="bg-[#0A4EE4] text-white px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 hover:bg-[#083FC2]"
                  >
                    <span>Далее</span>
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button 
                    type="submit"
                    className="bg-[#0A4EE4] text-white px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 hover:bg-[#083FC2]"
                  >
                    <CheckSquare size={16} />
                    <span>Отправить на согласование</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Editing Form Dialog */}
      {isEditing && selectedEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#E2E6EE] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#E2E6EE] pb-3">
              <h3 className="text-lg font-bold text-[#1A1D20]">Редактировать мероприятие</h3>
              <button 
                onClick={() => setIsEditing(false)}
                className="text-[#9CA3AF] hover:text-[#5E667A] font-bold text-xl cursor-pointer"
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
                  className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#5E667A] block">Описание</label>
                <textarea 
                  value={editDesc}
                  rows={4}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Дата</label>
                  <input 
                    type="date" 
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Время</label>
                  <input 
                    type="text" 
                    value={editTime}
                    onChange={(e) => setEditTime(e.target.value)}
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#5E667A] block">Корпус</label>
                  <select 
                    value={editBuilding}
                    onChange={(e) => setEditBuilding(e.target.value)}
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none"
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
                    className="w-full bg-[#F4F5F9] border border-[#E2E6EE] rounded-xl px-3 py-2.5 text-xs font-normal focus:outline-none"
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
