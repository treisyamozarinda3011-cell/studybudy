'use client'

import { useState } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { TopHeader } from '@/components/TopHeader'
import { BottomNav } from '@/components/BottomNav'
import { Plus, Pencil, Trash2, Calendar as CalIcon, Clock, CheckSquare, Square, X } from 'lucide-react'
import { useData } from '@/components/DataProvider'

export default function TasksPage() {
  const { theme } = useTheme()
  const { tasks, setTasks, addTask, editTask, toggleTask, deleteTask } = useData()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editTaskId, setEditTaskId] = useState<string | null>(null)
  
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium')
  const [newTaskDate, setNewTaskDate] = useState('')
  const [newTaskTime, setNewTaskTime] = useState('')

  const isPink = theme === 'pink'

  const titleColor = isPink ? 'text-[#8c6769]' : 'text-[#496b99]'
  const addBtnBorder = isPink ? 'border-[#fbbac6]' : 'border-[#496b99]'
  const addBtnText = isPink ? 'text-[#e58a9d]' : 'text-[#496b99]'
  const addBtnBg = isPink ? 'bg-[#fff0f3]' : 'bg-[#f4f7fe]'
  const checkboxColor = isPink ? 'text-[#8c6769]' : 'text-[#496b99]'
  const submitBtnBg = isPink ? 'bg-[#8c6769]' : 'bg-[#496b99]'

  const handleAddOrEditTask = () => {
    if (newTaskTitle.trim()) {
      if (editTaskId) {
        editTask(editTaskId, { 
          title: newTaskTitle, 
          priority: newTaskPriority,
          date: newTaskDate,
          time: newTaskTime
        })
      } else {
        addTask({ 
          title: newTaskTitle, 
          priority: newTaskPriority,
          date: newTaskDate,
          time: newTaskTime
        })
      }
      closeModal()
    }
  }

  const openAddModal = () => {
    setEditTaskId(null)
    setNewTaskTitle('')
    setNewTaskPriority('Medium')
    setNewTaskDate('')
    setNewTaskTime('')
    setIsModalOpen(true)
  }

  const openEditModal = (task: any) => {
    setEditTaskId(task.id)
    setNewTaskTitle(task.title)
    setNewTaskPriority(task.priority)
    setNewTaskDate(task.date || '')
    setNewTaskTime(task.time || '')
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditTaskId(null)
  }

  const handleDelete = (id: string) => {
    if (deleteTask) deleteTask(id)
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#fafafa] relative pb-20 md:pb-10 md:pl-64 overflow-y-auto overflow-x-hidden">
      <TopHeader />

      <div className="px-6 md:px-10 mt-6 flex flex-col gap-6">
        
        {/* Header Texts & Add Task Action */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className={`text-2xl md:text-3xl font-bold ${titleColor}`}>To - Do List</h2>
            <p className="text-gray-500 text-sm font-medium mt-1">Manage your daily productivity.</p>
          </div>

          {/* Add Task Button */}
          <button 
            onClick={openAddModal}
            className={`w-full md:w-auto px-8 py-3.5 rounded-full border ${addBtnBorder} ${addBtnBg} ${addBtnText} flex items-center justify-center gap-2 font-bold hover:brightness-95 active:scale-95 transition-all shadow-sm`}
          >
            <Plus size={20} />
            Tambah Tugas
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-red-500 bg-white shadow-2xs">
            <div className="w-2 h-2 rounded-full bg-red-600" />
            <span className="text-xs md:text-sm font-bold text-red-600">High Priority</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#496b99] bg-white shadow-2xs">
            <div className="w-2 h-2 rounded-full bg-[#496b99]" />
            <span className="text-xs md:text-sm font-bold text-[#496b99]">Medium Priority</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-green-500 bg-white shadow-2xs">
            <div className="w-2 h-2 rounded-full bg-green-600" />
            <span className="text-xs md:text-sm font-bold text-green-600">Low Priority</span>
          </div>
        </div>

        {/* Tasks Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
          
          {tasks.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-400 font-medium border border-dashed rounded-3xl">Belum ada tugas. Yeay! 🎉</div>
          ) : (
            tasks.map(task => {
              const priorityBg = task.priority === 'High' ? 'bg-[#ffe5e5] text-[#d63031]' : task.priority === 'Medium' ? 'bg-[#eef4ff] text-[#496b99]' : 'bg-[#e6f4ea] text-[#2e7d32]'
              
              return (
                <div key={task.id} className={`${task.completed ? 'bg-gray-50 opacity-70' : 'bg-white'} rounded-3xl p-5 flex items-start gap-4 border border-gray-100 shadow-sm transition-all hover:shadow-md`}>
                  <button onClick={() => toggleTask(task.id)} className={`flex-shrink-0 mt-1 ${checkboxColor}`}>
                    {task.completed ? <CheckSquare size={24} strokeWidth={1.5} /> : <Square size={24} strokeWidth={1.5} />}
                  </button>
                  <div className="flex flex-col flex-1 gap-1">
                    <span className={`font-bold text-[rgb(var(--foreground))] text-sm md:text-base ${task.completed ? 'line-through text-gray-400' : ''}`}>
                      {task.title}
                    </span>
                    {(task.date || task.time) && (
                      <div className={`flex items-center gap-2 text-xs font-bold ${task.completed ? 'text-gray-300' : 'text-gray-500'}`}>
                        {task.date && <span className="flex items-center gap-1"><CalIcon size={12} /> {task.date}</span>}
                        {task.time && <span className="flex items-center gap-1"><Clock size={12} /> {task.time}</span>}
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`${priorityBg} text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3 text-[#4a5568]">
                    <button onClick={() => openEditModal(task)} className="opacity-80 hover:text-blue-500">
                      <Pencil size={18} strokeWidth={2} />
                    </button>
                    <button onClick={() => handleDelete(task.id)} className="opacity-80 hover:text-red-500">
                      <Trash2 size={18} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              )
            })
          )}

        </div>
      </div>

      {/* Add/Edit Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-6">
          <div className="bg-white rounded-[2rem] p-6 w-full max-w-[400px] shadow-2xl relative flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200">
            <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
            <h3 className={`text-xl font-bold ${titleColor}`}>{editTaskId ? 'Edit Tugas' : 'Tugas Baru'}</h3>
            
            <input 
              type="text" 
              placeholder="Nama tugas..." 
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8c6769] transition-colors"
              autoFocus
            />

            <div className="flex gap-4">
              <div className="flex-1">
                <span className="text-xs font-bold text-gray-500 ml-1">Tanggal (Opsional)</span>
                <input 
                  type="date" 
                  value={newTaskDate}
                  onChange={(e) => setNewTaskDate(e.target.value)}
                  className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8c6769] transition-colors text-gray-700 text-sm"
                />
              </div>
              <div className="flex-1">
                <span className="text-xs font-bold text-gray-500 ml-1">Jam (Opsional)</span>
                <input 
                  type="time" 
                  value={newTaskTime}
                  onChange={(e) => setNewTaskTime(e.target.value)}
                  className="w-full mt-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8c6769] transition-colors text-gray-700 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-2">
              <span className="text-sm font-bold text-gray-600 ml-1">Prioritas</span>
              <div className="flex gap-2">
                {['High', 'Medium', 'Low'].map((p) => (
                  <button 
                    key={p}
                    onClick={() => setNewTaskPriority(p as any)}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold border ${newTaskPriority === p ? (p === 'High' ? 'bg-red-50 border-red-200 text-red-600' : p === 'Medium' ? 'bg-blue-50 border-blue-200 text-blue-600' : 'bg-green-50 border-green-200 text-green-600') : 'bg-white border-gray-200 text-gray-400'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={handleAddOrEditTask}
              className={`w-full py-4 rounded-full ${submitBtnBg} text-white font-bold mt-4 hover:brightness-110 active:scale-95 transition-all`}
            >
              {editTaskId ? 'Simpan Perubahan' : 'Simpan Tugas'}
            </button>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}
