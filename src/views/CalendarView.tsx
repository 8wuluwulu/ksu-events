import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import type { KsuEvent } from '../context/KsuContext';
import { CaretLeft, CaretRight, MapPin, CalendarBlank } from '@phosphor-icons/react';

interface CalendarViewProps {
  onViewDetails: (eventId: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ onViewDetails }) => {
  const { events } = useKsu();
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(5); // 5 = Июнь (0-indexed: 5 is June)

  // Calendar info
  const monthNames = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  // Event modal state inside Calendar (simpler details display)
  const [modalEvent, setModalEvent] = useState<KsuEvent | null>(null);

  // Filter approved events only for calendar display
  const approvedEvents = events.filter(e => e.status === 'approved');

  // Days in month calculation
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    // 0 = Sunday, 1 = Monday, etc. Adjust so Monday is 0
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; // map Sun -> 6, Mon -> 0
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const startDay = getFirstDayOfMonth(currentYear, currentMonth);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  // Get events on a specific day
  const getEventsForDay = (day: number) => {
    const formattedDay = day.toString().padStart(2, '0');
    const formattedMonth = (currentMonth + 1).toString().padStart(2, '0');
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
    return approvedEvents.filter(e => e.date === dateStr);
  };

  // Generate calendar grid array
  const renderDays = () => {
    const cells = [];
    const totalSlots = startDay + daysInMonth;
    const rowsCount = Math.ceil(totalSlots / 7);

    // Empty cells at the start
    for (let i = 0; i < startDay; i++) {
      cells.push(<div key={`empty-${i}`} className="min-h-[100px] border-b border-r border-[#E2E6EE] bg-[#F8FAFC]/40" />);
    }

    // Days cells
    for (let day = 1; day <= daysInMonth; day++) {
      const dayEvents = getEventsForDay(day);
      const isToday = currentYear === 2026 && currentMonth === 4 && day === 30; // mock today 30 May 2026

      cells.push(
        <div 
          key={`day-${day}`} 
          className={`min-h-[100px] p-2 border-b border-r border-[#E2E6EE] flex flex-col justify-between transition-colors ${
            isToday ? 'bg-blue-50/30' : 'bg-white hover:bg-[#F8FAFC]'
          }`}
        >
          {/* Day number header */}
          <div className="flex justify-between items-center mb-1">
            <span className={`text-xs font-bold ${
              isToday 
                ? 'w-6 h-6 rounded-full bg-[#0A4EE4] text-white flex items-center justify-center' 
                : 'text-[#1A1D20]'
            }`}>
              {day}
            </span>
          </div>

          {/* Events list */}
          <div className="flex-1 space-y-1 overflow-y-auto">
            {dayEvents.map(evt => (
              <button
                key={evt.id}
                onClick={() => setModalEvent(evt)}
                className="w-full text-left text-[10px] font-bold p-1 bg-[#F0F5FF] text-[#0A4EE4] border-l-2 border-l-[#0A4EE4] rounded-sm truncate hover:bg-[#E0F0FF] transition-colors"
                title={evt.title}
              >
                {evt.time.split(' ')[0]} {evt.title}
              </button>
            ))}
          </div>
        </div>
      );
    }

    // Fill empty cells at the end to make complete rows
    const remaining = (rowsCount * 7) - totalSlots;
    for (let i = 1; i <= remaining; i++) {
      cells.push(<div key={`empty-end-${i}`} className="min-h-[100px] border-b border-r border-[#E2E6EE] bg-[#F8FAFC]/40" />);
    }

    return cells;
  };

  const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  return (
    <div className="p-8 space-y-6 select-none animate-fade-in flex-1 flex flex-col">
      {/* Calendar Header Nav */}
      <div className="flex justify-between items-center bg-white border border-[#E2E6EE] p-4 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <h1 className="text-xl font-extrabold text-[#1A1D20] tracking-tight m-0">
          {monthNames[currentMonth]} {currentYear}
        </h1>

        <div className="flex gap-2 items-center">
          <button 
            onClick={prevMonth}
            className="p-2 border border-[#E2E6EE] rounded-xl hover:bg-[#F4F5F9] transition-colors cursor-pointer"
          >
            <CaretLeft size={16} />
          </button>
          
          <button 
            onClick={() => {
              setCurrentYear(2026);
              setCurrentMonth(5); // Reset to June 2026 where most events are
            }}
            className="border border-[#E2E6EE] rounded-xl px-3 py-1.5 text-xs font-bold hover:bg-[#F4F5F9] transition-colors cursor-pointer"
          >
            Июнь 2026
          </button>

          <button 
            onClick={nextMonth}
            className="p-2 border border-[#E2E6EE] rounded-xl hover:bg-[#F4F5F9] transition-colors cursor-pointer"
          >
            <CaretRight size={16} />
          </button>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div className="bg-white border-l border-t border-[#E2E6EE] rounded-3xl overflow-hidden shadow-sm flex flex-col flex-1">
        {/* Weekday headers */}
        <div className="grid grid-cols-7 border-b border-r border-[#E2E6EE] bg-[#F8FAFC] text-center text-xs font-bold text-[#5E667A] py-3">
          {weekdays.map(day => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 flex-1">
          {renderDays()}
        </div>
      </div>

      {/* Event Details Quick Modal inside Calendar */}
      {modalEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-white rounded-3xl max-w-md w-full border border-[#E2E6EE] shadow-2xl overflow-hidden flex flex-col">
            {/* Banner image matching screenshot */}
            <div className="h-40 bg-slate-900 relative overflow-hidden shrink-0">
              <img 
                src={modalEvent.bannerImage} 
                alt={modalEvent.title} 
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-[#FFEAA7] text-[#9A6E2A] text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
                  {modalEvent.tag.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4 flex-1">
              <div className="space-y-1">
                <h3 className="text-xl font-extrabold text-[#1A1D20] leading-snug">{modalEvent.title}</h3>
                <p className="text-xs text-[#5E667A] font-normal leading-relaxed line-clamp-3">{modalEvent.description}</p>
              </div>

              {/* Box Details */}
              <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
                <div className="bg-[#F8FAFC] border border-[#E2E6EE] p-3 rounded-xl flex items-center gap-2">
                  <CalendarBlank size={16} className="text-[#0A4EE4]" />
                  <div>
                    <span className="text-[9px] text-[#9CA3AF] block font-bold uppercase">Дата/Время</span>
                    <span>{modalEvent.date.split('-').reverse().join('.')}</span>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] border border-[#E2E6EE] p-3 rounded-xl flex items-center gap-2">
                  <MapPin size={16} className="text-purple-600" />
                  <div>
                    <span className="text-[9px] text-[#9CA3AF] block font-bold uppercase">Место</span>
                    <span>{modalEvent.classroom}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions inside modal */}
            <div className="px-6 py-4 bg-[#F8FAFC] border-t border-[#E2E6EE] flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setModalEvent(null)}
                className="border border-[#E2E6EE] text-[#5E667A] text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer hover:bg-[#F4F5F9] transition-all"
              >
                Закрыть
              </button>
              <button
                onClick={() => {
                  setModalEvent(null);
                  onViewDetails(modalEvent.id);
                }}
                className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-sm active:scale-95 transition-all"
              >
                Подробнее
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
