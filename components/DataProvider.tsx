'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { createClient } from '@/utils/supabase/client'

export type Task = {
  id: string
  title: string
  priority: 'High' | 'Medium' | 'Low'
  completed: boolean
  date?: string
  time?: string
}

export type CalendarEvent = {
  id: string
  title: string
  date: string // YYYY-MM-DD
  type: string
}

export type FileItem = {
  id: string
  name: string
  type: 'PDF' | 'Image' | 'Document' | 'Unknown' | 'Word' | 'PPT' | 'Video'
  size: string
  folderId?: string | null
  content?: string
}

export type Folder = {
  id: string
  name: string
}

export type FocusStats = {
  todayMinutes: number
  totalSessions: number
  totalMinutes: number
}

type DataContextType = {
  tasks: Task[]
  setTasks: (tasks: Task[]) => void
  addTask: (task: Omit<Task, 'id' | 'completed'>) => void
  editTask: (id: string, updatedTask: Partial<Task>) => void
  toggleTask: (id: string) => void
  deleteTask?: (id: string) => void
  
  events: CalendarEvent[]
  setEvents: (events: CalendarEvent[]) => void
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void
  editEvent: (id: string, updatedEvent: Partial<CalendarEvent>) => void
  deleteEvent?: (id: string) => void
  
  files: FileItem[]
  setFiles: (files: FileItem[]) => void
  addFile: (file: Omit<FileItem, 'id'>) => void
  editFile: (id: string, name?: string, content?: string) => void
  deleteFile: (id: string) => void
  
  folders: Folder[]
  setFolders: (folders: Folder[]) => void
  addFolder: (name: string) => void
  editFolder: (id: string, name: string) => void
  deleteFolder: (id: string) => void
  
  focusStats: FocusStats
  addFocusSession: (minutes: number) => void

  user: any
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const supabase = createClient()
  const [user, setUser] = useState<any>(null)

  const [tasks, setTasksState] = useState<Task[]>([])
  const [events, setEventsState] = useState<CalendarEvent[]>([])
  const [files, setFilesState] = useState<FileItem[]>([])
  const [folders, setFoldersState] = useState<Folder[]>([])
  const [focusStats, setFocusStatsState] = useState<FocusStats>({ todayMinutes: 0, totalSessions: 0, totalMinutes: 0 })
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem('sb_tasks')
      if (savedTasks) setTasksState(JSON.parse(savedTasks))

      const savedEvents = localStorage.getItem('sb_events')
      if (savedEvents) setEventsState(JSON.parse(savedEvents))

      const savedStats = localStorage.getItem('sb_focus_stats')
      if (savedStats) setFocusStatsState(prev => ({ ...prev, ...JSON.parse(savedStats) }))
    } catch (e) {
      console.error('Failed to load local data', e)
    }
    setIsLoaded(true)

    const initSupabase = async () => {
      if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return;
      
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        // Fetch Folders
        const { data: foldersData } = await supabase.from('folders').select('*').order('created_at', { ascending: true })
        if (foldersData) setFoldersState(foldersData.map(f => ({ id: f.id, name: f.name })))
        
        // Fetch Files
        const { data: filesData } = await supabase.from('files').select('*').order('created_at', { ascending: false })
        if (filesData) setFilesState(filesData.map(f => ({
          id: f.id, name: f.name, type: f.type as any, size: f.size, folderId: f.folder_id, content: f.content
        })))

        // Fetch Tasks
        const { data: tasksData } = await supabase.from('tasks').select('*').order('created_at', { ascending: true })
        if (tasksData) setTasksState(tasksData.map(t => ({
          id: t.id, title: t.title, priority: t.priority, completed: t.completed, date: t.date, time: t.time
        })))

        // Fetch Events
        const { data: eventsData } = await supabase.from('calendar_events').select('*').order('created_at', { ascending: true })
        if (eventsData) setEventsState(eventsData.map(e => ({
          id: e.id, title: e.title, date: e.date, type: e.type
        })))

        // Fetch Focus Stats
        const { data: statsData } = await supabase.from('focus_stats').select('*').eq('user_id', user.id).maybeSingle()
        if (statsData) {
          const today = new Date().toISOString().split('T')[0]
          const totalMin = statsData.total_minutes ?? 0
          if (statsData.last_active_date !== today) {
            setFocusStatsState({ todayMinutes: 0, totalSessions: statsData.total_sessions ?? 0, totalMinutes: totalMin })
            supabase.from('focus_stats').update({ today_minutes: 0, last_active_date: today }).eq('user_id', user.id).then()
          } else {
            setFocusStatsState({ todayMinutes: statsData.today_minutes ?? 0, totalSessions: statsData.total_sessions ?? 0, totalMinutes: totalMin })
          }
        }
      }
    }
    initSupabase()
  }, [])

  // Local Setters (used mainly for optimistic UI updates now, but we keep localStorage sync for non-logged-in users)
  const setTasks = (newTasks: Task[]) => {
    setTasksState(newTasks)
    localStorage.setItem('sb_tasks', JSON.stringify(newTasks))
  }
  const setEvents = (newEvents: CalendarEvent[]) => {
    setEventsState(newEvents)
    localStorage.setItem('sb_events', JSON.stringify(newEvents))
  }
  const setFocusStats = (newStats: FocusStats) => {
    setFocusStatsState(newStats)
    localStorage.setItem('sb_focus_stats', JSON.stringify(newStats))
  }
  const setFiles = (newFiles: FileItem[]) => setFilesState(newFiles)
  const setFolders = (newFolders: Folder[]) => setFoldersState(newFolders)


  /* --- TASKS --- */
  const addTask = async (task: Omit<Task, 'id' | 'completed'>) => {
    const tempId = Date.now().toString()
    setTasks([...tasks, { ...task, id: tempId, completed: false }])
    if (!user) return
    
    const { data, error } = await supabase.from('tasks').insert({
      title: task.title, priority: task.priority, date: task.date, time: task.time, completed: false, user_id: user.id
    }).select().single()
    
    if (!error && data) {
      setTasksState(prev => prev.map(t => t.id === tempId ? { ...t, id: data.id } : t))
    }
  }

  const editTask = async (id: string, updatedTask: Partial<Task>) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, ...updatedTask } : t))
    if (!user) return
    await supabase.from('tasks').update(updatedTask).eq('id', id)
  }

  const toggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id)
    if (!task) return
    
    const newCompleted = !task.completed
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: newCompleted } : t))
    if (!user) return
    await supabase.from('tasks').update({ completed: newCompleted }).eq('id', id)
  }

  const deleteTask = async (id: string) => {
    setTasks(tasks.filter(t => t.id !== id))
    if (!user) return
    await supabase.from('tasks').delete().eq('id', id)
  }


  /* --- CALENDAR EVENTS --- */
  const addEvent = async (event: Omit<CalendarEvent, 'id'>) => {
    const tempId = Date.now().toString()
    setEvents([...events, { ...event, id: tempId }])
    if (!user) return
    
    const { data, error } = await supabase.from('calendar_events').insert({
      title: event.title, date: event.date, type: event.type, user_id: user.id
    }).select().single()
    
    if (!error && data) {
      setEventsState(prev => prev.map(e => e.id === tempId ? { ...e, id: data.id } : e))
    }
  }

  const editEvent = async (id: string, updatedEvent: Partial<CalendarEvent>) => {
    setEvents(events.map(e => e.id === id ? { ...e, ...updatedEvent } : e))
    if (!user) return
    await supabase.from('calendar_events').update(updatedEvent).eq('id', id)
  }

  const deleteEvent = async (id: string) => {
    setEvents(events.filter(e => e.id !== id))
    if (!user) return
    await supabase.from('calendar_events').delete().eq('id', id)
  }


  /* --- FOCUS STATS (TIMER) --- */
  const addFocusSession = async (minutes: number) => {
    const newToday = (focusStats.todayMinutes || 0) + minutes
    const newTotalSessions = (focusStats.totalSessions || 0) + 1
    const newTotalMinutes = (focusStats.totalMinutes || 0) + minutes
    
    setFocusStats({ todayMinutes: newToday, totalSessions: newTotalSessions, totalMinutes: newTotalMinutes })
    
    if (!user) return
    const today = new Date().toISOString().split('T')[0]
    
    await supabase.from('focus_stats').upsert({
      user_id: user.id,
      today_minutes: newToday,
      total_sessions: newTotalSessions,
      total_minutes: newTotalMinutes,
      last_active_date: today
    }, { onConflict: 'user_id' })
  }


  /* --- FOLDERS & FILES --- */
  const addFolder = async (name: string) => {
    if (!user) return
    const tempId = Date.now().toString()
    setFolders([...folders, { id: tempId, name }])
    
    const { data, error } = await supabase.from('folders').insert({ name, user_id: user.id }).select().single()
    if (!error && data) {
      setFoldersState(prev => prev.map(f => f.id === tempId ? { id: data.id, name: data.name } : f))
    }
  }

  const editFolder = async (id: string, name: string) => {
    if (!user) return
    setFolders(folders.map(f => f.id === id ? { ...f, name } : f))
    await supabase.from('folders').update({ name }).eq('id', id)
  }

  const deleteFolder = async (id: string) => {
    if (!user) return
    setFolders(folders.filter(f => f.id !== id))
    setFiles(files.filter(f => f.folderId !== id))
    await supabase.from('folders').delete().eq('id', id)
  }

  const addFile = async (file: Omit<FileItem, 'id'>) => {
    if (!user) return
    const tempId = Date.now().toString()
    setFiles([{ ...file, id: tempId }, ...files])
    
    const { data, error } = await supabase.from('files').insert({
      name: file.name, type: file.type, size: file.size, folder_id: file.folderId || null, content: file.content, user_id: user.id
    }).select().single()
    
    if (!error && data) {
      setFilesState(prev => prev.map(f => f.id === tempId ? { ...f, id: data.id } : f))
    }
  }

  const editFile = async (id: string, name?: string, content?: string) => {
    if (!user) return
    setFiles(files.map(f => f.id === id ? { ...f, ...(name !== undefined && { name }), ...(content !== undefined && { content }) } : f))
    
    const updates: any = {}
    if (name !== undefined) updates.name = name
    if (content !== undefined) updates.content = content
    await supabase.from('files').update(updates).eq('id', id)
  }

  const deleteFile = async (id: string) => {
    if (!user) return
    
    const fileToDelete = files.find(f => f.id === id)
    setFiles(files.filter(f => f.id !== id))
    
    await supabase.from('files').delete().eq('id', id)

    if (fileToDelete && (fileToDelete.type === 'Image' || fileToDelete.type === 'PDF' || fileToDelete.type === 'Video') && fileToDelete.content) {
      try {
        const url = new URL(fileToDelete.content)
        const pathSegments = url.pathname.split('/user_files/')
        if (pathSegments.length > 1) {
          const filePath = pathSegments[1]
          await supabase.storage.from('user_files').remove([filePath])
        }
      } catch (e) {
        console.error("Could not delete from storage", e)
      }
    }
  }

  if (!isLoaded) return null

  return (
    <DataContext.Provider value={{
      tasks, setTasks, addTask, editTask, toggleTask, deleteTask,
      events, setEvents, addEvent, editEvent, deleteEvent,
      files, setFiles, addFile, editFile, deleteFile,
      folders, setFolders, addFolder, editFolder, deleteFolder,
      focusStats, addFocusSession, user
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}
