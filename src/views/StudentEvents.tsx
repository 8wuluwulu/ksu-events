import { useState } from 'react';
import { useKsu } from '../context/KsuContext';
import { MapPin, CalendarBlank } from '@phosphor-icons/react';

interface StudentEventsProps {
  searchQuery: string;
  onViewDetails: (eventId: string) => void;
}

export const StudentEvents: React.FC<StudentEventsProps> = ({ searchQuery, onViewDetails }) => {
  const { events } = useKsu();
  const [filterType, setFilterType] = useState<string>('all');

  // Filter approved events only for public feed
  const publicEvents = events.filter(e => e.status === 'approved');

  const filteredEvents = publicEvents.filter(evt => {
    const matchesSearch = 
      evt.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      evt.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesType = true;
    if (filterType === 'spots') matchesType = (evt.seatsLimit - evt.registeredCount) > 0;
    else if (filterType === 'volunteers') matchesType = evt.volunteersNeeded > 0;

    return matchesSearch && matchesType;
  });

  const formatDate = (dateStr: string) => {
    const months = [
      'Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня', 
      'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря'
    ];
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const day = parseInt(parts[2]);
      const monthIndex = parseInt(parts[1]) - 1;
      const year = parts[0];
      return `${day} ${months[monthIndex]}, ${year}`;
    }
    return dateStr;
  };

  return (
    <div className="p-8 space-y-6 animate-fade-in select-none">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-[#1A1D20] tracking-tight leading-none m-0">Ближайшие мероприятия</h1>
        
        {/* Filters */}
        <div className="flex gap-2 items-center bg-white border border-[#E2E6EE] p-1.5 rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === 'all' 
                ? 'bg-[#0A4EE4] text-white shadow-sm' 
                : 'text-[#5E667A] hover:bg-[#F4F5F9]'
            }`}
          >
            Все
          </button>
          <button
            onClick={() => setFilterType('spots')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === 'spots' 
                ? 'bg-[#0A4EE4] text-white shadow-sm' 
                : 'text-[#5E667A] hover:bg-[#F4F5F9]'
            }`}
          >
            Есть места
          </button>
          <button
            onClick={() => setFilterType('volunteers')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterType === 'volunteers' 
                ? 'bg-[#0A4EE4] text-white shadow-sm' 
                : 'text-[#5E667A] hover:bg-[#F4F5F9]'
            }`}
          >
            Ищут волонтеров
          </button>
        </div>
      </div>

      {/* Grid List matching Screenshot 3 */}
      {filteredEvents.length === 0 ? (
        <div className="p-16 text-center bg-white border border-[#E2E6EE] rounded-3xl text-[#9CA3AF] flex flex-col items-center justify-center gap-2">
          <CalendarBlank size={48} className="text-[#B0B5C4]" />
          <span className="font-semibold">На данный момент мероприятий нет.</span>
          <span className="text-xs">Загляните позже!</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((evt) => {
            const seatsLeft = evt.seatsLimit - evt.registeredCount;
            const needsVolunteers = evt.volunteersNeeded - evt.volunteersCount;

            return (
              <div 
                key={evt.id} 
                className="bg-white border border-[#E2E6EE] rounded-3xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)] hover:shadow-lg transition-all duration-300 flex flex-col group hover:-translate-y-0.5"
              >
                {/* Event Image */}
                <div className="h-48 bg-slate-900 relative overflow-hidden shrink-0">
                  <img 
                    src={evt.bannerImage} 
                    alt={evt.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                  />
                  <div className="absolute top-4 right-4">
                    <span className="bg-[#E2F9EE] text-[#16A34A] text-[10px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
                      ОТКРЫТО
                    </span>
                  </div>
                </div>

                {/* Event text info */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#0A4EE4] font-bold">
                      <CalendarBlank size={16} weight="bold" />
                      <span>{formatDate(evt.date)}</span>
                    </div>
                    
                    <h3 className="text-lg font-extrabold text-[#1A1D20] tracking-tight leading-snug line-clamp-2 min-h-[3.5rem] group-hover:text-[#0A4EE4] transition-colors">
                      {evt.title}
                    </h3>
                    
                    <div className="flex items-center gap-1.5 text-xs text-[#5E667A] font-semibold">
                      <MapPin size={16} />
                      <span className="truncate">{evt.classroom}, {evt.building}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E2E6EE] flex items-center justify-between">
                    <div className="text-xs text-[#5E667A] font-semibold space-y-1">
                      <div>Свободных мест: <span className="font-bold text-[#1A1D20]">{seatsLeft > 0 ? seatsLeft : 'Мест нет'}</span></div>
                      {evt.volunteersNeeded > 0 && (
                        <div>Требуется волонтёров: <span className="font-bold text-[#1A1D20]">{needsVolunteers > 0 ? needsVolunteers : 'Набрано'}</span></div>
                      )}
                    </div>

                    <button
                      onClick={() => onViewDetails(evt.id)}
                      className="bg-[#0A4EE4] hover:bg-[#083FC2] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-all active:scale-95 shadow-sm"
                    >
                      Просмотреть
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
