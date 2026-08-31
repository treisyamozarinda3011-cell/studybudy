'use client'

import { useState } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { TopHeader } from '@/components/TopHeader'
import { BottomNav } from '@/components/BottomNav'
import { ChevronLeft, ChevronRight, Plus, Calendar as CalIcon, Clock, MapPin, ChevronRight as RightIcon, X, Trash2, Pencil } from 'lucide-react'
import Image from 'next/image'
import { useData } from '@/components/DataProvider'

export default function CalendarPage() {
  const { theme } = useTheme()
  const { events, addEvent, editEvent, setEvents, deleteEvent } = useData()
  const [currentDate, setCurrentDate] = useState(new Date())
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editEventId, setEditEventId] = useState<string | null>(null)
  
  const [newEventTitle, setNewEventTitle] = useState('')
  const [newEventDate, setNewEventDate] = useState('')
  const [newEventType, setNewEventType] = useState('Study Session')

  const isPink = theme === 'pink'

  const calBg = isPink ? 'bg-[#fcfdec]' : 'bg-[#eef4ff]'
  const calBorder = isPink ? '' : 'border-2 border-[#496b99]'
  
  const textColor = isPink ? 'text-[#4a5568]' : 'text-[#496b99]'
  const titleColor = isPink ? 'text-[#8c6769]' : 'text-[#8c6769]'
  
  const selectedBg = 'bg-[#8c6769] text-white'
  const todayBg = isPink ? 'bg-[#eef4ff]' : 'bg-[#fcfdec]'

  const fabBg = isPink ? 'bg-[#fff0f3] text-[#e58a9d]' : 'bg-[#496b99] text-white'

  const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  // Calendar Calculation Logic
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()

  const prevDays = Array.from({ length: firstDayOfMonth }, (_, i) => daysInPrevMonth - firstDayOfMonth + i + 1)
  const currentDays = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  
  const totalDays = prevDays.length + currentDays.length
  const nextDaysCount = totalDays < 35 ? 35 - totalDays : 42 - totalDays
  const nextDays = Array.from({ length: nextDaysCount }, (_, i) => i + 1)

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  const handleDayClick = (day: number) => {
    // Format YYYY-MM-DD
    const yyyy = year
    const mm = String(month + 1).padStart(2, '0')
    const dd = String(day).padStart(2, '0')
    const dayStr = `${yyyy}-${mm}-${dd}`
    openAddModal(dayStr)
  }

  const openAddModal = (dateStr: string = '') => {
    setEditEventId(null)
    setNewEventTitle('')
    setNewEventDate(dateStr)
    setNewEventType('Study Session')
    setIsModalOpen(true)
  }

  const openEditModal = (evt: any) => {
    setEditEventId(evt.id)
    setNewEventTitle(evt.title)
    setNewEventDate(evt.date)
    setNewEventType(evt.type)
    setIsModalOpen(true)
  }

  const getEventForDay = (day: number) => {
    return events.find(e => {
      if (!e.date) return false
      const [eYear, eMonth, eDay] = e.date.split('-').map(Number)
      return eYear === year && (eMonth - 1) === month && eDay === day
    })
  }

  const handleAddOrEditEvent = () => {
    if (newEventTitle.trim() && newEventDate) {
      if (editEventId) {
        editEvent(editEventId, { title: newEventTitle, date: newEventDate, type: newEventType })
      } else {
        addEvent({ title: newEventTitle, date: newEventDate, type: newEventType })
      }
      setIsModalOpen(false)
      setEditEventId(null)
    }
  }

  const handleDelete = (id: string) => {
    if (deleteEvent) deleteEvent(id)
  }

  const calendarIcon = isPink ? '/images/calendar girl.png' : '/images/calendar boy.png'

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#fafafa] relative pb-20 md:pb-10 md:pl-64 overflow-y-auto overflow-x-hidden">
      <TopHeader />

      <div className="px-6 md:px-10 mt-4 flex flex-col gap-6 relative">
        
        {/* Header: Sticker with "Calendar" text */}
        <div className="flex items-center justify-between z-10 relative">
          <div className="flex items-center gap-3 ml-2">
            <div className="relative w-14 h-14 flex-shrink-0 filter drop-shadow-sm">
              <Image src={calendarIcon} alt="Icon" fill className="object-contain" />
            </div>
            <h2 className={`text-2xl md:text-3xl font-bold ${titleColor}`}>Calendar</h2>
          </div>

          <button onClick={() => openAddModal()} className={`px-6 py-2.5 rounded-full ${fabBg} shadow-sm hidden md:flex items-center gap-2 font-bold hover:scale-105 active:scale-95 transition-all text-sm`}>
            <Plus size={18} strokeWidth={2.5} />
            Tambah Acara
          </button>
        </div>

        {/* 2-Column Desktop Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Calendar Box (lg:col-span-7) */}
          <div className="lg:col-span-7">
            <div className={`${calBg} ${calBorder} rounded-[2rem] pt-8 pb-6 px-4 md:px-8 shadow-sm relative`}>
              
              {/* Month Navigator */}
              <div className="flex items-center justify-center gap-6 mb-6">
                <button onClick={handlePrevMonth} className="w-9 h-9 rounded-full border border-gray-400 flex items-center justify-center text-gray-600 hover:bg-gray-50 active:scale-95 transition-all">
                  <ChevronLeft size={20} />
                </button>
                <h3 className={`text-xl md:text-2xl font-bold ${textColor} min-w-[140px] text-center`}>
                  {currentDate.toLocaleString('default', { month: 'long' })}
                </h3>
                <button onClick={handleNextMonth} className="w-9 h-9 rounded-full border border-gray-400 flex items-center justify-center text-gray-600 hover:bg-gray-50 active:scale-95 transition-all">
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Weekdays */}
              <div className="grid grid-cols-7 gap-1 mb-4">
                {weekDays.map(day => (
                  <div key={day} className="text-center text-[10px] md:text-xs font-bold text-gray-500 tracking-wider">{day}</div>
                ))}
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-y-3 md:gap-y-4 gap-x-1 justify-items-center">
                {/* Prev month */}
                {prevDays.map(day => (
                  <div key={`prev-${day}`} className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-sm font-medium text-pink-200 opacity-60">
                    {day}
                  </div>
                ))}
                
                {currentDays.map(day => {
                  const realToday = new Date()
                  const isToday = realToday.getDate() === day && realToday.getMonth() === month && realToday.getFullYear() === year
                  
                  const evt = getEventForDay(day)
                  const eventColor = evt ? (evt.type === 'Exam' ? 'red' : isPink ? 'pink' : 'blue') : null

                  return (
                    <div key={`curr-${day}`} className="relative flex flex-col items-center justify-center w-9 h-9 md:w-10 md:h-10 cursor-pointer group" onClick={() => handleDayClick(day)}>
                      <div className={`w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-sm md:text-base font-bold rounded-full transition-colors
                        ${isToday ? selectedBg : ''}
                        ${!isToday ? 'text-gray-800 group-hover:bg-gray-100' : ''}
                      `}>
                        {day}
                      </div>
                      {eventColor && (
                        <div className={`absolute bottom-0 w-1.5 h-1.5 rounded-full ${eventColor === 'pink' ? 'bg-pink-400' : eventColor === 'red' ? 'bg-red-500' : 'bg-blue-400'}`} />
                      )}
                    </div>
                  )
                })}

                {/* Next month */}
                {nextDays.map(day => (
                  <div key={`next-${day}`} className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-sm font-medium text-pink-200 opacity-60">
                    {day}
                  </div>
                ))}
              </div>

              {/* Year */}
              <div className="text-center mt-6">
                <span className={`text-lg md:text-xl font-bold ${textColor}`}>{year}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Upcoming Events Section (lg:col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex justify-between items-end">
              <h3 className="text-lg md:text-xl font-bold text-gray-900">Acara Mendatang</h3>
              <span className={`text-sm font-bold ${isPink ? 'text-[#8c6769]' : 'text-[#496b99]'}`}>View All</span>
            </div>

            {events.length === 0 ? (
              <div className="text-center py-12 text-gray-400 font-medium border border-dashed rounded-3xl">Belum ada acara bulan ini.</div>
            ) : (
              events.map(event => {
                const eventDate = new Date(event.date)
                const isExam = event.type === 'Exam'
                return (
                  <div key={event.id} className="bg-white rounded-3xl p-4 flex items-center gap-4 border border-gray-100 shadow-sm transition-all hover:shadow-md relative">
                    <div className={`w-14 h-14 rounded-2xl ${isExam ? 'bg-[#ffe5e5] border-2 border-red-200' : 'bg-[#fafafa] border border-gray-200'} flex flex-col items-center justify-center flex-shrink-0`}>
                      <span className={`text-lg font-bold ${isExam ? 'text-red-500' : 'text-gray-800'} leading-none`}>{eventDate.getDate() || '?'}</span>
                      <span className={`text-[10px] font-bold ${isExam ? 'text-red-400' : 'text-gray-400'}`}>
                        {eventDate.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase() || '?'}
                      </span>
                    </div>
                    <div className="flex flex-col flex-1">
                      <span className="font-bold text-gray-900 text-sm md:text-base">{event.title}</span>
                      <div className="flex items-center gap-1 text-gray-500 mt-1">
                        {isExam ? <span className="text-xs font-bold text-red-500">! Important Exam</span> : <span className="text-xs font-medium">{event.type}</span>}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => openEditModal(event)} className="opacity-60 hover:text-blue-500 p-2">
                        <Pencil size={18} strokeWidth={2} />
                      </button>
                      <button onClick={() => handleDelete(event.id)} className="opacity-60 hover:text-red-500 p-2">
                        <Trash2 size={18} strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                )
              })
            )}

            {/* Mobile Add Event FAB Button */}
            <div className="flex justify-end mt-2 mb-4 md:hidden">
              <button onClick={() => openAddModal()} className={`w-14 h-14 rounded-full ${fabBg} shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-all`}>
                <Plus size={24} strokeWidth={2.5} />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Add/Edit Event Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-6">
          <div className="bg-white rounded-[2rem] p-6 w-full max-w-[400px] shadow-2xl relative flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
            <h3 className={`text-xl font-bold ${titleColor}`}>{editEventId ? 'Edit Acara' : 'Acara Baru'}</h3>
            
            <input 
              type="text" 
              placeholder="Nama acara..." 
              value={newEventTitle}
              onChange={(e) => setNewEventTitle(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8c6769] transition-colors font-medium"
              autoFocus
            />

            <input 
              type="date" 
              value={newEventDate}
              onChange={(e) => setNewEventDate(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8c6769] transition-colors text-gray-700 font-medium"
            />

            <div className="flex flex-col gap-2 mt-2">
              <span className="text-sm font-bold text-gray-600 ml-1">Tipe Acara</span>
              <input 
                type="text" 
                placeholder="Ketik tipe acara atau pilih di bawah..." 
                value={newEventType}
                onChange={(e) => setNewEventType(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8c6769] transition-colors text-sm font-medium"
              />
              <div className="flex flex-wrap gap-2 mt-1">
                {['Study Session', 'Assignment Deadline', 'Exam'].map((type) => (
                  <button 
                    key={type}
                    onClick={() => setNewEventType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${newEventType === type ? 'bg-[#8c6769] border-[#8c6769] text-white' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleAddOrEditEvent}
              className={`w-full py-4 rounded-full ${fabBg} font-bold mt-4 hover:brightness-110 active:scale-95 transition-all`}
            >
              {editEventId ? 'Simpan Perubahan' : 'Simpan Acara'}
            </button>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}
