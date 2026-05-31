import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'student' | 'organizer' | 'moderator' | 'admin';
export type UserStatus = 'online' | 'offline' | 'blocked';
export type EventStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

export interface KsuEvent {
  id: string;
  title: string;
  description: string;
  bannerImage: string;
  tag: string;
  date: string;
  time: string;
  building: string;
  classroom: string;
  organizer: string;
  expectedAttendance: number;
  status: EventStatus;
  rejectionReason?: string;
  seatsLimit: number;
  registeredCount: number;
  volunteersNeeded: number;
  volunteersCount: number;
  volunteerTasks: string;
}

export interface Ticket {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventLocation: string;
  userRole: 'participant' | 'volunteer';
  userEmail: string;
  userFullName: string;
  ticketCode: string;
}

export interface SystemNotification {
  id: string;
  message: string;
  eventId?: string;
  timestamp: string;
  read: boolean;
}

interface KsuContextProps {
  currentUserRole: UserRole;
  currentUserId: string;
  setCurrentUserRole: (role: UserRole) => void;
  users: User[];
  events: KsuEvent[];
  tickets: Ticket[];
  notifications: SystemNotification[];
  changeRole: (role: UserRole) => void;
  addEvent: (event: Omit<KsuEvent, 'id' | 'registeredCount' | 'volunteersCount' | 'status'>) => void;
  editEvent: (eventId: string, updatedEvent: Partial<KsuEvent>) => void;
  cancelEvent: (eventId: string) => void;
  approveEvent: (eventId: string) => void;
  rejectEvent: (eventId: string, reason: string) => void;
  registerForEvent: (eventId: string, type: 'participant' | 'volunteer') => { success: boolean; message: string; ticket?: Ticket };
  cancelRegistration: (ticketId: string) => void;
  updateUserRole: (userId: string, newRole: UserRole) => void;
  toggleBlockUser: (userId: string) => { success: boolean; message?: string };
  addNotification: (message: string, eventId?: string) => void;
  markNotificationsRead: () => void;
}

const KsuContext = createContext<KsuContextProps | undefined>(undefined);

const initialUsers: User[] = [
  { id: '1', name: 'Смирнов Н.В.', email: 'j.smir@university.edu', role: 'student', status: 'online' },
  { id: '2', name: 'Ратников М.М.', email: 'm.rat@university.edu', role: 'moderator', status: 'online' },
  { id: '3', name: 'Морокова А.А.', email: 'a.mor@university.edu', role: 'admin', status: 'online' },
  { id: '4', name: 'Волков П.А.', email: 'p.volkov@university.edu', role: 'organizer', status: 'online' }
];

const initialEvents: KsuEvent[] = [
  {
    id: '1',
    title: 'Семинар по углубленной физике',
    description: 'Вводное занятие для студентов 1 курса, в программе которых есть дисциплина "Физика". Цель данного семинара - преодолеть разрыв между школьной базой и требованиями университетского курса, разобрать основы механики и электродинамики.',
    bannerImage: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&q=80&w=800',
    tag: 'ОЖИДАЕТ УТВЕРЖДЕНИЯ',
    date: '2026-05-27',
    time: '14:00 - 16:30',
    building: 'Корпус Е',
    classroom: 'Аудитория 402',
    organizer: 'Доц. Волков П.А.',
    expectedAttendance: 50,
    status: 'pending',
    seatsLimit: 50,
    registeredCount: 0,
    volunteersNeeded: 5,
    volunteersCount: 0,
    volunteerTasks: 'Проводить людей до места проведения, расставить раздаточный материал.'
  },
  {
    id: '2',
    title: 'Семинар по математике',
    description: 'Повторение ключевых тем математического анализа и линейной алгебры для первокурсников перед сессией.',
    bannerImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=800',
    tag: 'Предстоящее',
    date: '2026-06-05',
    time: '12:00 - 13:30',
    building: 'Корпус Е',
    classroom: 'Аудитория 402',
    organizer: 'Доц. Волков П.А.',
    expectedAttendance: 40,
    status: 'approved',
    seatsLimit: 40,
    registeredCount: 15,
    volunteersNeeded: 2,
    volunteersCount: 1,
    volunteerTasks: 'Встречать студентов у входа в корпус, регистрировать участников.'
  },
  {
    id: '3',
    title: 'Квиз по программированию',
    description: 'Интеллектуальная игра для любителей алгоритмов и кодинга. Команды до 5 человек. Призы победителям!',
    bannerImage: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=800',
    tag: 'Предстоящее',
    date: '2026-07-22',
    time: '17:00 - 19:00',
    building: 'Корпус Б',
    classroom: 'Коворкинг 4 этаж',
    organizer: 'Смирнов Н.В.',
    expectedAttendance: 30,
    status: 'approved',
    seatsLimit: 30,
    registeredCount: 20,
    volunteersNeeded: 3,
    volunteersCount: 3,
    volunteerTasks: 'Следить за регламентом, раздавать пиццу на перерыве.'
  },
  {
    id: '4',
    title: 'Собрание тьюторов',
    description: 'Плановая встреча наставников академических групп для обсуждения успеваемости и организации летних мероприятий.',
    bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800',
    tag: 'Предстоящее',
    date: '2026-07-23',
    time: '09:00 - 11:00',
    building: 'Корпус Б',
    classroom: 'Аудитория 207',
    organizer: 'Морокова А.А.',
    expectedAttendance: 25,
    status: 'approved',
    seatsLimit: 25,
    registeredCount: 10,
    volunteersNeeded: 0,
    volunteersCount: 0,
    volunteerTasks: ''
  },
  {
    id: '5',
    title: 'Конференция «ИИ в образовании»',
    description: 'Обсуждение перспектив использования генеративного искусственного интеллекта в учебном процессе университетов.',
    bannerImage: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=800',
    tag: 'Открыто',
    date: '2026-06-24',
    time: '10:00 - 15:00',
    building: 'Корпус Б',
    classroom: 'Аудитория 407',
    organizer: 'Доц. Волков П.А.',
    expectedAttendance: 50,
    status: 'approved',
    seatsLimit: 50,
    registeredCount: 46, // 4 seats left
    volunteersNeeded: 6,
    volunteersCount: 2,
    volunteerTasks: 'Встреча спикеров, помощь в зале с микрофонами, раздача мерча.'
  }
];

export const KsuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('student');
  const [currentUserId, setCurrentUserId] = useState<string>('1');
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [events, setEvents] = useState<KsuEvent[]>(initialEvents);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([
    {
      id: 'n1',
      message: 'Добро пожаловать в систему КГУ.Мероприятия!',
      timestamp: 'Сегодня, 10:00',
      read: false
    }
  ]);

  // Adjust active user identity based on active role for simulation
  useEffect(() => {
    const user = users.find(u => u.role === currentUserRole && u.status !== 'blocked');
    if (user) {
      setCurrentUserId(user.id);
    } else {
      // Find any user with that role
      const fallback = initialUsers.find(u => u.role === currentUserRole);
      if (fallback) setCurrentUserId(fallback.id);
    }
  }, [currentUserRole, users]);

  const changeRole = (role: UserRole) => {
    setCurrentUserRole(role);
  };

  const addNotification = (message: string, eventId?: string) => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    setNotifications(prev => [
      {
        id: `n-${Date.now()}`,
        message,
        eventId,
        timestamp: `Сегодня, ${timeStr}`,
        read: false
      },
      ...prev
    ]);
  };

  const markNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const addEvent = (eventData: Omit<KsuEvent, 'id' | 'registeredCount' | 'volunteersCount' | 'status'>) => {
    const newEvent: KsuEvent = {
      ...eventData,
      id: `e-${Date.now()}`,
      registeredCount: 0,
      volunteersCount: 0,
      status: 'pending', // Starts in pending review
      tag: 'ОЖИДАЕТ УТВЕРЖДЕНИЯ'
    };
    setEvents(prev => [...prev, newEvent]);
    addNotification(`Создана новая заявка на мероприятие: "${eventData.title}" и отправлена на модерацию.`);
  };

  const editEvent = (eventId: string, updatedFields: Partial<KsuEvent>) => {
    setEvents(prev => prev.map(evt => {
      if (evt.id === eventId) {
        // If critical parameters changed (time, classroom, building), send back to pending moderation
        const forceReview = updatedFields.time || updatedFields.classroom || updatedFields.building;
        const nextStatus = forceReview ? 'pending' : evt.status;
        const nextTag = forceReview ? 'ОЖИДАЕТ УТВЕРЖДЕНИЯ' : evt.tag;

        if (forceReview && evt.status === 'approved') {
          addNotification(`Мероприятие "${evt.title}" требует повторного утверждения из-за изменения даты/места.`, eventId);
        }

        return {
          ...evt,
          ...updatedFields,
          status: nextStatus,
          tag: nextTag
        };
      }
      return evt;
    }));
  };

  const cancelEvent = (eventId: string) => {
    setEvents(prev => prev.map(evt => {
      if (evt.id === eventId) {
        // Add notification about cancellation to all registered participants
        addNotification(`Внимание! Мероприятие "${evt.title}" было отменено организатором.`, eventId);
        return {
          ...evt,
          status: 'cancelled',
          tag: 'ОТМЕНЕНО'
        };
      }
      return evt;
    }));
  };

  const approveEvent = (eventId: string) => {
    setEvents(prev => prev.map(evt => {
      if (evt.id === eventId) {
        addNotification(`Мероприятие "${evt.title}" было одобрено модератором и добавлено в календарь.`, eventId);
        return {
          ...evt,
          status: 'approved',
          tag: 'Предстоящее'
        };
      }
      return evt;
    }));
  };

  const rejectEvent = (eventId: string, reason: string) => {
    setEvents(prev => prev.map(evt => {
      if (evt.id === eventId) {
        addNotification(`Заявка на мероприятие "${evt.title}" отклонена. Причина: ${reason}`, eventId);
        return {
          ...evt,
          status: 'rejected',
          tag: 'ОТКЛОНЕНО',
          rejectionReason: reason
        };
      }
      return evt;
    }));
  };

  const registerForEvent = (eventId: string, type: 'participant' | 'volunteer') => {
    const event = events.find(e => e.id === eventId);
    if (!event) return { success: false, message: 'Мероприятие не найдено' };

    const activeUser = users.find(u => u.id === currentUserId);
    if (!activeUser) return { success: false, message: 'Пользователь не авторизован' };

    // Check if blocked
    if (activeUser.status === 'blocked') {
      return { success: false, message: 'Ваш аккаунт заблокирован!' };
    }

    // Check if already registered
    const alreadyRegistered = tickets.some(t => t.eventId === eventId && t.userEmail === activeUser.email);
    if (alreadyRegistered) {
      return { success: false, message: 'Вы уже зарегистрированы на это мероприятие!' };
    }

    if (type === 'participant') {
      if (event.registeredCount >= event.seatsLimit) {
        return { success: false, message: 'Мест нет! Лимит участников исчерпан.' };
      }
      // Increment registered count
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, registeredCount: e.registeredCount + 1 } : e));
    } else {
      if (event.volunteersCount >= event.volunteersNeeded) {
        return { success: false, message: 'Набор волонтеров уже закрыт!' };
      }
      // Increment volunteer count
      setEvents(prev => prev.map(e => e.id === eventId ? { ...e, volunteersCount: e.volunteersCount + 1 } : e));
    }

    const newTicket: Ticket = {
      id: `t-${Date.now()}`,
      eventId,
      eventTitle: event.title,
      eventDate: event.date,
      eventLocation: `${event.building}, ${event.classroom}`,
      userRole: type,
      userEmail: activeUser.email,
      userFullName: activeUser.name,
      ticketCode: `KSU-EVT-${event.id.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`
    };

    setTickets(prev => [...prev, newTicket]);
    addNotification(`Вы успешно записались на "${event.title}" как ${type === 'participant' ? 'участник' : 'волонтёр'}.`, eventId);

    return { success: true, message: 'Регистрация успешна!', ticket: newTicket };
  };

  const cancelRegistration = (ticketId: string) => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    // Decrement counters
    setEvents(prev => prev.map(e => {
      if (e.id === ticket.eventId) {
        if (ticket.userRole === 'participant') {
          return { ...e, registeredCount: Math.max(0, e.registeredCount - 1) };
        } else {
          return { ...e, volunteersCount: Math.max(0, e.volunteersCount - 1) };
        }
      }
      return e;
    }));

    setTickets(prev => prev.filter(t => t.id !== ticketId));
    addNotification(`Вы отменили запись на мероприятие: "${ticket.eventTitle}".`);
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    addNotification(`Роль пользователя с ID ${userId} изменена на ${newRole}.`);
  };

  const toggleBlockUser = (userId: string) => {
    if (userId === currentUserId) {
      return { success: false, message: 'Вы не можете заблокировать собственный аккаунт администратора.' };
    }

    const user = users.find(u => u.id === userId);
    if (!user) return { success: false, message: 'Пользователь не найден' };

    const nextStatus: UserStatus = user.status === 'blocked' ? 'online' : 'blocked';
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: nextStatus } : u));

    addNotification(`Пользователь с ID ${userId} ${nextStatus === 'blocked' ? 'заблокирован' : 'разблокирован'}.`);
    return { success: true };
  };

  return (
    <KsuContext.Provider value={{
      currentUserRole,
      currentUserId,
      setCurrentUserRole,
      users,
      events,
      tickets,
      notifications,
      changeRole,
      addEvent,
      editEvent,
      cancelEvent,
      approveEvent,
      rejectEvent,
      registerForEvent,
      cancelRegistration,
      updateUserRole,
      toggleBlockUser,
      addNotification,
      markNotificationsRead
    }}>
      {children}
    </KsuContext.Provider>
  );
};

export const useKsu = () => {
  const context = useContext(KsuContext);
  if (context === undefined) {
    throw new Error('useKsu must be used within a KsuProvider');
  }
  return context;
};
