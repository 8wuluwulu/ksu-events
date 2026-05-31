import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import type { Ticket } from '../context/KsuContext';
import { Ticket as TicketIcon, CalendarBlank, MapPin, QrCode, Trash } from '@phosphor-icons/react';

export const MyTickets: React.FC = () => {
  const { tickets, cancelRegistration } = useKsu();
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const handleCancelRegistration = (ticketId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent modal opening
    if (confirm('Вы действительно хотите отменить регистрацию? Ваше место будет освобождено.')) {
      cancelRegistration(ticketId);
      if (selectedTicket && selectedTicket.id === ticketId) {
        setSelectedTicket(null);
      }
      alert('Запись аннулирована, билет удален из раздела "Мои билеты".');
    }
  };

  // SVG representation of a QR Code for high visual fidelity
  const renderQrCode = (_code: string) => {
    return (
      <svg className="w-40 h-40 bg-white p-2 border border-[#E2E6EE] rounded-xl mx-auto" viewBox="0 0 100 100">
        {/* Outer frame anchors */}
        <rect x="5" y="5" width="25" height="25" fill="#1A1D20" />
        <rect x="10" y="10" width="15" height="15" fill="white" />
        <rect x="13" y="13" width="9" height="9" fill="#1A1D20" />

        <rect x="70" y="5" width="25" height="25" fill="#1A1D20" />
        <rect x="75" y="10" width="15" height="15" fill="white" />
        <rect x="78" y="13" width="9" height="9" fill="#1A1D20" />

        <rect x="5" y="70" width="25" height="25" fill="#1A1D20" />
        <rect x="10" y="75" width="15" height="15" fill="white" />
        <rect x="13" y="78" width="9" height="9" fill="#1A1D20" />

        {/* Small anchor */}
        <rect x="75" y="75" width="10" height="10" fill="#1A1D20" />
        <rect x="78" y="78" width="4" height="4" fill="white" />

        {/* Simulated QR pixels */}
        <path d="M 35,5 h 5 v 5 h -5 z M 45,5 h 5 v 5 h -5 z M 55,5 h 10 v 5 h -10 z M 35,15 h 10 v 5 h -10 z M 50,15 h 5 v 5 h -5 z M 60,15 h 5 v 5 h -5 z M 35,25 h 5 v 10 h -5 z M 45,30 h 15 v 5 h -15 z M 65,25 h 5 v 5 h -5 z M 5,35 h 15 v 5 h -15 z M 25,35 h 5 v 5 h -5 z M 40,40 h 5 v 5 h -5 z M 50,40 h 10 v 5 h -10 z M 65,40 h 10 v 5 h -10 z M 80,35 h 15 v 5 h -15 z M 85,45 h 10 v 5 h -10 z M 10,50 h 10 v 5 h -10 z M 25,45 h 10 v 5 h -10 z M 45,50 h 5 v 15 h -5 z M 55,55 h 10 v 5 h -10 z M 70,50 h 5 v 10 h -5 z M 80,55 h 5 v 5 h -5 z M 90,50 h 5 v 5 h -5 z M 5,60 h 5 v 5 h -5 z M 15,60 h 15 v 5 h -15 z M 35,65 h 5 v 5 h -5 z M 60,65 h 15 v 5 h -15 z M 85,65 h 5 v 5 h -5 z M 35,75 h 10 v 5 h -10 z M 50,70 h 5 v 15 h -5 z M 60,75 h 10 v 5 h -10 z M 90,75 h 5 v 10 h -5 z M 35,85 h 5 v 5 h -5 z M 45,85 h 20 v 5 h -20 z M 70,85 h 5 v 5 h -5 z M 85,85 h 5 v 5 h -5 z" fill="#1A1D20" />
      </svg>
    );
  };

  return (
    <div className="p-8 space-y-6 animate-fade-in select-none max-w-4xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-[#1A1D20] tracking-tight leading-none m-0">Мои электронные билеты</h1>
        <span className="bg-[#0A4EE4]/10 text-[#0A4EE4] text-xs font-bold px-3 py-1 rounded-full">
          {tickets.length} билетов
        </span>
      </div>

      {tickets.length === 0 ? (
        <div className="p-16 text-center bg-white border border-[#E2E6EE] rounded-3xl text-[#9CA3AF] flex flex-col items-center justify-center gap-2 shadow-sm">
          <TicketIcon size={48} className="text-[#B0B5C4]" />
          <span className="font-semibold">У вас нет активных билетов</span>
          <span className="text-xs font-normal">Запишитесь на ближайшие мероприятия, и билеты отобразятся в этом разделе.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tickets.map((t) => (
            <div 
              key={t.id} 
              onClick={() => setSelectedTicket(t)}
              className="bg-white border border-[#E2E6EE] rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-md transition-all cursor-pointer flex justify-between gap-4 border-l-4 border-l-[#0A4EE4] items-center"
            >
              <div className="space-y-3 flex-1">
                <div className="space-y-1">
                  <span className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    t.userRole === 'participant' 
                      ? 'bg-blue-50 text-[#0A4EE4]' 
                      : 'bg-purple-50 text-purple-600'
                  }`}>
                    {t.userRole === 'participant' ? 'УЧАСТНИК' : 'ВОЛОНТЁР'}
                  </span>
                  <h3 className="text-base font-bold text-[#1A1D20] line-clamp-1">{t.eventTitle}</h3>
                </div>
                
                <div className="space-y-1 text-xs text-[#5E667A] font-semibold">
                  <div className="flex items-center gap-1.5">
                    <CalendarBlank size={14} />
                    <span>{t.eventDate.split('-').reverse().join('.')}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={14} />
                    <span>{t.eventLocation}</span>
                  </div>
                </div>
              </div>

              {/* Show Ticket actions */}
              <div className="flex flex-col items-end gap-3 shrink-0">
                <button
                  onClick={(e) => handleCancelRegistration(t.id, e)}
                  className="p-2 text-[#D1293E] hover:bg-[#FDE8E9] rounded-xl transition-all cursor-pointer"
                  title="Отменить регистрацию"
                >
                  <Trash size={18} />
                </button>
                <span className="text-xs font-bold text-[#0A4EE4] hover:underline flex items-center gap-1">
                  <QrCode size={16} /> Показать код
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Screen Ticket Dialog (Screenshot 8 style) */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full border border-[#E2E6EE] shadow-2xl overflow-hidden flex flex-col">
            {/* Header branding */}
            <div className="px-6 py-4 bg-[#0A4EE4] text-white flex justify-between items-center">
              <span className="text-sm font-bold tracking-tight">ЭЛЕКТРОННЫЙ БИЛЕТ</span>
              <button 
                onClick={() => setSelectedTicket(null)}
                className="text-white hover:text-[#E2E6EE] font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Ticket Card Details Layout */}
            <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
              {/* Event & User info */}
              <div className="space-y-4">
                <div className="text-center space-y-1">
                  <span className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                    selectedTicket.userRole === 'participant' 
                      ? 'bg-blue-50 text-[#0A4EE4]' 
                      : 'bg-purple-50 text-purple-600'
                  }`}>
                    {selectedTicket.userRole === 'participant' ? 'УЧАСТНИК' : 'ВОЛОНТЁР'}
                  </span>
                  <h3 className="text-lg font-extrabold text-[#1A1D20] leading-snug">{selectedTicket.eventTitle}</h3>
                </div>

                <div className="border-t border-b border-dashed border-[#E2E6EE] py-4 space-y-2 text-xs font-semibold text-[#5E667A]">
                  <div className="flex justify-between">
                    <span>ФИО:</span>
                    <span className="text-[#1A1D20] font-bold">{selectedTicket.userFullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Эл. почта:</span>
                    <span className="text-[#1A1D20] font-normal">{selectedTicket.userEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Дата:</span>
                    <span className="text-[#1A1D20] font-bold">{selectedTicket.eventDate.split('-').reverse().join('.')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Место:</span>
                    <span className="text-[#1A1D20] font-bold">{selectedTicket.eventLocation}</span>
                  </div>
                </div>
              </div>

              {/* QR Code and code descriptor */}
              <div className="space-y-3 text-center">
                {renderQrCode(selectedTicket.ticketCode)}
                <div>
                  <span className="text-[10px] text-[#9CA3AF] font-bold block uppercase tracking-wider">Код подтверждения</span>
                  <span className="text-xs font-mono font-bold text-[#1A1D20]">{selectedTicket.ticketCode}</span>
                </div>
              </div>

              {/* Unsubscribe option inside modal */}
              <div className="border-t border-[#E2E6EE] pt-4 text-center">
                <button
                  onClick={(e) => handleCancelRegistration(selectedTicket.id, e)}
                  className="text-xs font-bold text-[#D1293E] hover:underline flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                >
                  <Trash size={14} />
                  <span>Отменить регистрацию</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
