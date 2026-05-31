import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { StudentEvents } from './views/StudentEvents';
import { EventDetails } from './views/EventDetails';
import { MyTickets } from './views/MyTickets';
import { OrganizerCabinet } from './views/OrganizerCabinet';
import { ModeratorReviews } from './views/ModeratorReviews';
import { AdminEvents } from './views/AdminEvents';
import { AdminUsers } from './views/AdminUsers';
import { CalendarView } from './views/CalendarView';

function App() {
  const [currentTab, setCurrentTab] = useState<string>('events');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Navigation detail view state
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const handleViewDetails = (eventId: string) => {
    setSelectedEventId(eventId);
    setCurrentTab('event-details');
  };

  const handleViewTicketFromDetails = () => {
    setSelectedEventId(null);
    setCurrentTab('tickets');
  };

  const renderActiveView = () => {
    if (currentTab === 'event-details' && selectedEventId) {
      return (
        <EventDetails 
          eventId={selectedEventId} 
          onBack={() => {
            setSelectedEventId(null);
            setCurrentTab('events');
          }} 
          onViewTicket={handleViewTicketFromDetails}
        />
      );
    }

    switch (currentTab) {
      case 'events':
        return <StudentEvents searchQuery={searchQuery} onViewDetails={handleViewDetails} />;
      case 'calendar':
        return <CalendarView onViewDetails={handleViewDetails} />;
      case 'tickets':
        return <MyTickets />;
      case 'my-events':
        return <OrganizerCabinet />;
      case 'reviews':
        return <ModeratorReviews />;
      case 'admin-events':
        return <AdminEvents searchQuery={searchQuery} />;
      case 'admin-users':
        return <AdminUsers searchQuery={searchQuery} />;
      default:
        return <StudentEvents searchQuery={searchQuery} onViewDetails={handleViewDetails} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F4F5F9] font-sans antialiased text-[#1A1D20]">
      {/* Sidebar Navigation */}
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header bar */}
        <Header 
          searchQuery={searchQuery} 
          setSearchQuery={setSearchQuery} 
          currentTab={currentTab} 
          setCurrentTab={setCurrentTab} 
        />

        {/* Dynamic content view */}
        <main className="flex-1 overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>
    </div>
  );
}

export default App;
