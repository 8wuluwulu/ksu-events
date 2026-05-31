import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import type { Ticket } from '../context/KsuContext';
import { 
  ArrowLeft, 
  CalendarBlank, 
  MapPin, 
  User, 
  Users, 
  Ticket as TicketIcon, 
  Warning, 
  CheckCircle
} from '@phosphor-icons/react';

interface EventDetailsProps {
  eventId: string;
  onBack: () => void;
  onViewTicket: () => void;
}

export const EventDetails: React.FC<EventDetailsProps> = ({ eventId, onBack, onViewTicket }) => {
  const { events, tickets, registerForEvent } = useKsu();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [regType, setRegType] = useState<'participant' | 'volunteer'>('participant');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<Ticket | null>(null);

  const event = events.find(e => e.id === eventId);

  if (!event) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Мероприятие не найдено!</p>
        <button onClick={onBack} className="text-blue-500 underline mt-4">Вернуться к списку</button>
      </div>
    );
  }

  // Check if registration is expired based on date (simple string comparison for 2026-05-30)
  const isExpired = event.date < '2026-05-30';

  // Check if already registered
  const userTicket = tickets.find(t => t.eventId === eventId);
  const isRegistered = !!userTicket;

  const seatsLeft = event.seatsLimit - event.registeredCount;
  const volunteersNeeded = event.volunteersNeeded - event.volunteersCount;

  const handleRegisterClick = (type: 'participant' | 'volunteer') => {
    setRegType(type);
    setShowConfirmModal(true);
  };

  const handleConfirmRegistration = () => {
    setShowConfirmModal(false);
    const result = registerForEvent(event.id, regType);
    if (result.success && result.ticket) {
      setCreatedTicket(result.ticket);
      setShowSuccessModal(true);
    } else {
      alert(result.message);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6 select-none animate-fade-in">
      {/* Back button */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-bold text-[#5E667A] hover:text-[#1A1D20] transition-colors cursor-pointer"
      >
        <ArrowLeft size={16} />
        <span>Назад к мероприятиям</span>
      </button>

      {/* Main Details Card */}
      <div className="bg-white border border-[#E2E6EE] rounded-3xl overflow-hidden shadow-sm flex flex-col">
        {/* Banner image matching screenshot */}
        <div className="h-64 bg-slate-900 relative overflow-hidden shrink-0">
          <img 
            src={event.bannerImage} 
            alt={event.title} 
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute top-6 left-6">
            <span className="bg-[#FFEAA7] text-[#9A6E2A] text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">
              {isExpired ? 'РЕГИСТРАЦИЯ ЗАКРЫТА' : event.tag.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Info Content */}
        <div className="p-8 space-y-6">
          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold text-[#1A1D20] tracking-tight leading-tight">{event.title}</h2>
            <p className="text-sm text-[#5E667A] leading-relaxed font-normal">{event.description}</p>
          </div>

          {/* Grid Boxes */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-4 flex gap-3 items-center">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0A4EE4] flex items-center justify-center shrink-0">
                <CalendarBlank size={20} weight="fill" />
              </div>
              <div>
                <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider block">Дата и время</span>
                <span className="text-xs font-bold text-[#1A1D20] block">{event.date.split('-').reverse().join('.')}</span>
                <span className="text-[11px] text-[#5E667A] block">{event.time}</span>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-4 flex gap-3 items-center">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <MapPin size={20} weight="fill" />
              </div>
              <div>
                <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider block">Корпус/Аудитория</span>
                <span className="text-xs font-bold text-[#1A1D20] block">{event.building}</span>
                <span className="text-[11px] text-[#5E667A] block">{event.classroom}</span>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-4 flex gap-3 items-center">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <User size={20} weight="fill" />
              </div>
              <div>
                <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider block">Организатор</span>
                <span className="text-xs font-bold text-[#1A1D20] block">{event.organizer}</span>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-4 flex gap-3 items-center">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Users size={20} weight="fill" />
              </div>
              <div>
                <span className="text-[10px] text-[#9CA3AF] font-bold uppercase tracking-wider block">Свободные места</span>
                <span className="text-xs font-bold text-[#1A1D20] block">{seatsLeft > 0 ? `${seatsLeft} из ${event.seatsLimit}` : 'Мест нет'}</span>
              </div>
            </div>
          </div>

          {/* Volunteer tasks section */}
          {event.volunteersNeeded > 0 && (
            <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-2xl p-6 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-[#1A1D20]">Набор волонтеров</span>
                <span className="text-xs font-bold text-[#0A4EE4]">
                  {event.volunteersCount} из {event.volunteersNeeded} набрано
                </span>
              </div>
              <div className="text-xs text-[#5E667A] space-y-1 font-normal leading-relaxed">
                <span className="font-bold text-[#1A1D20] block">Задачи:</span>
                <p>{event.volunteerTasks}</p>
              </div>
            </div>
          )}

          {/* Registration Warning alerts */}
          {isRegistered && (
            <div className="bg-[#E0F2FE] border border-[#BAE6FD] rounded-xl p-4 flex items-center justify-between text-[#0369A1]">
              <div className="flex gap-2 items-center">
                <CheckCircle size={20} />
                <span className="text-xs font-bold">Вы уже записаны на это мероприятие как {userTicket.userRole === 'participant' ? 'участник' : 'волонтёр'}!</span>
              </div>
              <button 
                onClick={onViewTicket}
                className="bg-[#0369A1] hover:bg-[#0284C7] text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-all active:scale-95"
              >
                Посмотреть мой билет
              </button>
            </div>
          )}

          {isExpired && (
            <div className="bg-[#F8FAFC] border border-[#E2E6EE] rounded-xl p-4 flex gap-2 items-center text-[#5E667A]">
              <Warning size={20} />
              <span className="text-xs font-bold">Регистрация закрыта. Время проведения мероприятия истекло.</span>
            </div>
          )}

          {!isRegistered && !isExpired && seatsLeft <= 0 && (
            <div className="bg-[#FDE8E9] border border-[#FCA5A5] rounded-xl p-4 flex gap-2 items-center text-[#D1293E]">
              <Warning size={20} />
              <span className="text-xs font-bold">Мест нет. Лимит свободных мест исчерпан. Вы можете записаться только как волонтер, если доступно.</span>
            </div>
          )}
        </div>

        {/* Footer actions for non-registered active session */}
        {!isRegistered && !isExpired && (
          <div className="px-8 py-4 bg-[#F8FAFC] border-t border-[#E2E6EE] flex justify-end gap-3">
            {/* Volunteer button */}
            {event.volunteersNeeded > 0 && (
              <button
                disabled={volunteersNeeded <= 0}
                onClick={() => handleRegisterClick('volunteer')}
                className={`text-xs font-bold px-5 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border active:scale-95 ${
                  volunteersNeeded <= 0 
                    ? 'border-[#E2E6EE] text-[#9CA3AF] cursor-not-allowed bg-gray-50' 
                    : 'border-[#0A4EE4] hover:bg-blue-50 text-[#0A4EE4]'
                }`}
              >
                <Users size={16} />
                <span>{volunteersNeeded <= 0 ? 'Волонтеры набраны' : 'Записаться как волонтёр'}</span>
              </button>
            )}

            {/* Participant button */}
            <button
              disabled={seatsLeft <= 0}
              onClick={() => handleRegisterClick('participant')}
              className={`text-xs font-bold px-6 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95 ${
                seatsLeft <= 0 
                  ? 'bg-[#E8ECF4] text-[#9CA3AF] cursor-not-allowed border border-[#E2E6EE]' 
                  : 'bg-[#0A4EE4] hover:bg-[#083FC2] text-white'
              }`}
            >
              <TicketIcon size={16} />
              <span>{seatsLeft <= 0 ? 'Мест нет' : 'Записаться как участник'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-[#E2E6EE] shadow-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#0A4EE4]/10 text-[#0A4EE4] flex items-center justify-center mx-auto">
              <TicketIcon size={24} weight="fill" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#1A1D20]">Подтвердить регистрацию</h3>
              <p className="text-xs text-[#5E667A] font-normal leading-relaxed">
                Вы действительно хотите зарегистрироваться на мероприятие <strong>"{event.title}"</strong> как {regType === 'participant' ? 'участник' : 'волонтёр'}?
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button 
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 border border-[#E2E6EE] text-[#5E667A] py-2.5 rounded-xl cursor-pointer text-xs font-bold hover:bg-[#F4F5F9]"
              >
                Отмена
              </button>
              <button 
                onClick={handleConfirmRegistration}
                className="flex-1 bg-[#0A4EE4] hover:bg-[#083FC2] text-white py-2.5 rounded-xl cursor-pointer text-xs font-bold shadow-sm active:scale-95"
              >
                Записаться
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && createdTicket && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-[#E2E6EE] shadow-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
              <CheckCircle size={24} weight="fill" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#1A1D20]">Запись оформлена!</h3>
              <p className="text-xs text-[#5E667A] font-normal leading-relaxed">
                Вы успешно зарегистрировались. Ваш электронный билет сформирован.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <button 
                onClick={() => {
                  setShowSuccessModal(false);
                  onViewTicket();
                }}
                className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white py-2.5 rounded-xl cursor-pointer text-xs font-bold shadow-sm active:scale-95"
              >
                Посмотреть электронный билет
              </button>
              <button 
                onClick={() => setShowSuccessModal(false)}
                className="border border-[#E2E6EE] text-[#5E667A] py-2.5 rounded-xl cursor-pointer text-xs font-bold hover:bg-[#F4F5F9]"
              >
                Вернуться к деталям
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
