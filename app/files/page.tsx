'use client'

import { useState, useRef } from 'react'
import { useTheme } from '@/components/ThemeProvider'
import { TopHeader } from '@/components/TopHeader'
import { BottomNav } from '@/components/BottomNav'
import { Search, Upload, Pencil, Trash2, Folder as FolderIcon, Plus, LayoutGrid, List as ListIcon, FileText, Image as ImageIcon, Video, FolderPlus, X, ChevronLeft, Save, LogIn } from 'lucide-react'
import { useData } from '@/components/DataProvider'
import { createClient } from '@/utils/supabase/client'

export default function FilesPage() {
  const { theme } = useTheme()
  const { folders, files, addFolder, editFolder, deleteFolder, addFile, editFile, deleteFile, user } = useData()
  const supabase = createClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [editingFileId, setEditingFileId] = useState<string | null>(null)
  const [editFileContent, setEditFileContent] = useState('')
  const [editFileName, setEditFileName] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const isPink = theme === 'pink'

  const titleColor = isPink ? 'text-[#8c6769]' : 'text-[#496b99]'
  
  const searchBorder = isPink ? 'border-[#fbbac6]' : 'border-[#496b99]'
  const searchText = isPink ? 'text-[#8c6769]' : 'text-[#496b99]'
  const searchPlaceholder = isPink ? 'placeholder-[#8c6769]' : 'placeholder-[#496b99]'
  
  const uploadBorder = isPink ? 'border-[#fbbac6]' : 'border-[#a9c5f8]'
  const uploadIconBg = isPink ? 'bg-[#fff0f3]' : 'bg-[#eef4ff]'
  const uploadBtnBg = isPink ? 'bg-[#8c6769]' : 'bg-[#496b99]'
  
  const folderBorder = isPink ? 'border-[#fbbac6]' : 'border-[#a9c5f8]'
  const folderColor = isPink ? 'text-[#8c6769]' : 'text-[#496b99]'
  const newFolderBorder = isPink ? 'border-[#fbbac6]' : 'border-[#a9c5f8]'
  
  const fabBg = isPink ? 'bg-[#fff0f3] text-[#e58a9d]' : 'bg-[#eef4ff] text-[#496b99]'

  const handleAddOrEditFolder = () => {
    if (newFolderName.trim()) {
      if (editingFolderId) {
        editFolder(editingFolderId, newFolderName)
      } else {
        addFolder(newFolderName)
      }
      setNewFolderName('')
      setIsModalOpen(false)
      setEditingFolderId(null)
    }
  }

  const openAddFolderModal = () => {
    setEditingFolderId(null)
    setNewFolderName('')
    setIsModalOpen(true)
  }

  const openEditFolderModal = (folder: any) => {
    setEditingFolderId(folder.id)
    setNewFolderName(folder.name)
    setIsModalOpen(true)
  }

  const handleDeleteFolder = (id: string) => {
    deleteFolder(id)
  }

  const handleDeleteFile = (id: string) => {
    deleteFile(id)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const isImage = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/') || file.name.toLowerCase().endsWith('.mp4') || file.name.toLowerCase().endsWith('.webm') || file.name.toLowerCase().endsWith('.mov') || file.name.toLowerCase().endsWith('.mkv') || file.name.toLowerCase().endsWith('.avi')
    const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
    const isWord = file.name.toLowerCase().endsWith('.doc') || file.name.toLowerCase().endsWith('.docx')
    const isPPT = file.name.toLowerCase().endsWith('.ppt') || file.name.toLowerCase().endsWith('.pptx')
    const isText = file.type.startsWith('text/') || file.name.toLowerCase().endsWith('.txt') || file.name.toLowerCase().endsWith('.md') || file.name.toLowerCase().endsWith('.csv')

    let type: any = 'Unknown'
    if (isImage) type = 'Image'
    else if (isVideo) type = 'Video'
    else if (isPDF) type = 'PDF'
    else if (isWord) type = 'Word'
    else if (isPPT) type = 'PPT'
    else if (isText) type = 'Document'

    const size = (file.size / (1024 * 1024)).toFixed(2) + ' MB'

    const isTextLike = type === 'Document'

    if (isTextLike && file.size < 5 * 1024 * 1024) { // Only read text if < 5MB
      const reader = new FileReader()
      reader.onload = (event) => {
        addFile({ 
          name: file.name, 
          type, 
          size, 
          folderId: currentFolderId,
          content: event.target?.result as string
        })
      }
      reader.readAsText(file)
    } else {
      setIsUploading(true)
      
      try {
        if (!user) throw new Error("User not authenticated")
        
        const filename = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`
        const filePath = `${user.id}/${filename}`

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('user_files')
          .upload(filePath, file, { cacheControl: '3600', upsert: false })
          
        if (uploadError) {
          console.error('Upload error:', uploadError)
          addFile({ name: file.name, type, size, folderId: currentFolderId, content: undefined })
        } else {
          const { data: { publicUrl } } = supabase.storage.from('user_files').getPublicUrl(filePath)
          
          addFile({ 
            name: file.name, 
            type, 
            size, 
            folderId: currentFolderId,
            content: publicUrl
          })
        }
      } catch (error) {
        console.error('Upload failed:', error)
        addFile({ name: file.name, type, size, folderId: currentFolderId, content: undefined })
      } finally {
        setIsUploading(false)
      }
    }

    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const currentFolder = currentFolderId ? folders.find(f => f.id === currentFolderId) : null
  const displayedFiles = currentFolderId ? files.filter(f => f.folderId === currentFolderId) : files.filter(f => !f.folderId)

  const openFileEditor = (file: any) => {
    setEditingFileId(file.id)
    setEditFileName(file.name)
    setEditFileContent(file.content || '')
  }

  const handleSaveFileContent = () => {
    if (editingFileId && editFileName.trim()) {
      editFile(editingFileId, editFileName, editFileContent)
      setEditingFileId(null)
    }
  }

  const editingFile = editingFileId ? files.find(f => f.id === editingFileId) : null

  return (
    <div className="flex flex-col min-h-screen w-full bg-[#fafafa] relative pb-20 md:pb-10 md:pl-64 overflow-y-auto overflow-x-hidden">
      <TopHeader />

      <div className="px-6 md:px-10 mt-6 flex flex-col gap-6">
        
        {/* Search Bar */}
        <div className={`relative flex items-center w-full max-w-2xl rounded-full border ${searchBorder} bg-white px-5 py-3.5 shadow-sm`}>
          <Search size={20} className={`${searchText} opacity-70`} />
          <input 
            type="text" 
            placeholder="Search files and folders.." 
            className={`w-full bg-transparent outline-none ml-3 text-sm font-medium ${searchText} ${searchPlaceholder} opacity-80`}
          />
        </div>

        {/* Header Texts */}
        <div className="-mt-2 flex items-center gap-2">
          {currentFolderId && (
            <button onClick={() => setCurrentFolderId(null)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors">
              <ChevronLeft size={24} className={titleColor} />
            </button>
          )}
          <div>
            <h2 className={`text-xl md:text-2xl font-bold ${titleColor}`}>
              {currentFolderId ? currentFolder?.name : 'Files & Folder'}
            </h2>
            <p className="text-gray-500 text-xs md:text-sm font-medium mt-1">
              {currentFolderId ? 'Manage files in this folder' : 'Keep your study materials organized and cute!'}
            </p>
          </div>
        </div>

        {/* Upload Area */}
        {!user ? (
          <div className={`w-full rounded-[2rem] border-2 border-dashed ${uploadBorder} bg-white flex flex-col items-center justify-center p-8 gap-4`}>
            <div className={`w-14 h-14 rounded-full ${uploadIconBg} flex items-center justify-center ${titleColor}`}>
              <LogIn size={24} />
            </div>
            <div className="flex flex-col items-center text-center">
              <span className={`text-lg font-bold ${titleColor}`}>Login Required</span>
              <span className="text-xs text-gray-500 mt-1">Please login to manage and upload files.</span>
            </div>
            <button onClick={() => window.location.href = '/login'} className={`${uploadBtnBg} text-white text-sm font-bold px-8 py-3 rounded-full mt-2 hover:brightness-110 active:scale-95 transition-all`}>
              Go to Login
            </button>
          </div>
        ) : (
          <div className={`w-full rounded-[2rem] border-2 border-dashed ${uploadBorder} bg-white flex flex-col items-center justify-center p-8 gap-4`}>
            <div className={`w-14 h-14 rounded-full ${uploadIconBg} flex items-center justify-center ${titleColor}`}>
              <Upload size={24} />
            </div>
            <div className="flex flex-col items-center text-center">
              <span className={`text-lg md:text-xl font-bold ${titleColor}`}>Drop files here</span>
              <span className="text-xs md:text-sm text-gray-500 mt-1">or click to browse from your device</span>
            </div>
            <button disabled={isUploading} onClick={() => fileInputRef.current?.click()} className={`${uploadBtnBg} text-white text-sm font-bold px-8 py-3 rounded-full mt-2 hover:brightness-110 active:scale-95 transition-all ${isUploading ? 'opacity-70 cursor-not-allowed' : ''}`}>
              {isUploading ? 'Mengunggah...' : 'Select Files'}
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
          </div>
        )}

        {/* Folders Grid (Only root) */}
        {!currentFolderId && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-6">
            
            {folders.map(folder => (
              <div key={folder.id} className="flex flex-col gap-2 items-center group">
                <div 
                  onClick={() => setCurrentFolderId(folder.id)}
                  className="relative aspect-square w-full max-w-[130px] flex items-center justify-center cursor-pointer"
                >
                  <FolderIcon className={`w-full h-full ${folderColor} fill-current opacity-90 transition-transform group-hover:scale-105`} strokeWidth={1} />
                  <div className="absolute top-[32%] right-[12%] flex gap-1.5 text-white/90">
                    <button onClick={(e) => { e.stopPropagation(); openEditFolderModal(folder); }} className="hover:text-blue-200">
                      <Pencil size={15} strokeWidth={2.5} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteFolder(folder.id); }} className="hover:text-red-200">
                      <Trash2 size={15} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
                <span className={`text-center text-sm font-bold ${titleColor} -mt-4 truncate w-full px-2`}>{folder.name}</span>
              </div>
            ))}

            {/* New Folder */}
            <div className="flex flex-col gap-2 items-center">
              <div onClick={openAddFolderModal} className={`aspect-square w-full max-w-[130px] rounded-[1.5rem] border-2 border-dashed ${newFolderBorder} bg-[#fafafa] shadow-sm relative flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors`}>
                <div className={`w-12 h-12 rounded-full border ${titleColor.replace('text-', 'border-')} flex items-center justify-center ${titleColor}`}>
                  <Plus size={24} />
                </div>
              </div>
              <span className={`text-center text-sm font-bold ${titleColor}`}>New Folder</span>
            </div>
          </div>
        )}

        {/* File List */}
        <div className="flex flex-col gap-4 mt-2 mb-8">
          <div className="flex justify-between items-center">
            <h3 className={`text-lg md:text-xl font-bold ${titleColor}`}>{currentFolderId ? 'Files in Folder' : 'Recent Files'}</h3>
            <div className="flex items-center gap-1 border border-[#34a853] rounded p-1 text-[#34a853]">
              <LayoutGrid size={14} className="opacity-50" />
              <ListIcon size={14} />
            </div>
          </div>

          {displayedFiles.length === 0 ? (
            <div className="text-center py-8 text-gray-400 font-medium border border-dashed rounded-3xl">Belum ada file di sini.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedFiles.map(file => (
                <div key={file.id} className={`bg-white rounded-3xl p-4 flex items-center gap-4 border ${folderBorder} shadow-sm transition-transform hover:scale-[1.02] cursor-pointer`} onClick={() => openFileEditor(file)}>
                  <div className="w-12 h-12 rounded-xl bg-[#fcfcfc] border border-gray-100 flex items-center justify-center text-gray-500 flex-shrink-0">
                    {file.type === 'Image' ? <ImageIcon size={20} /> : file.type === 'Video' ? <Video size={20} /> : <FileText size={20} />}
                  </div>
                  <div className="flex flex-col flex-1 truncate">
                    <span className="text-xs font-bold text-gray-700 truncate">{file.name}</span>
                    <div className="flex items-center gap-1 text-[9px] font-medium text-gray-500 mt-1">
                      <span>{file.size}</span>
                      <span>•</span>
                      <span>Just now</span>
                    </div>
                  </div>
                  <div className="flex gap-2 text-[#4a5568]">
                    <button onClick={(e) => { e.stopPropagation(); openFileEditor(file); }} className="hover:text-blue-500 p-1">
                      <Pencil size={16} strokeWidth={2} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteFile(file.id); }} className="hover:text-red-500 p-1">
                      <Trash2 size={16} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Folder Button (End of content) */}
          {!currentFolderId && (
            <div className="flex justify-end mt-4 mb-4 md:hidden">
              <button onClick={openAddFolderModal} className={`w-14 h-14 rounded-full ${fabBg} shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-all`}>
                <FolderPlus size={24} strokeWidth={2.5} />
              </button>
            </div>
          )}
        </div>

      </div>

      {/* Add/Edit Folder Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-6">
          <div className="bg-white rounded-[2rem] p-6 w-full max-w-[400px] shadow-2xl relative flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
            <h3 className={`text-xl font-bold ${titleColor}`}>{editingFolderId ? 'Edit Nama Folder' : 'Folder Baru'}</h3>
            
            <input 
              type="text" 
              placeholder="Nama folder..." 
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:border-[#8c6769] transition-colors"
              autoFocus
            />

            <button 
              onClick={handleAddOrEditFolder}
              className={`w-full py-4 rounded-full ${uploadBtnBg} text-white font-bold mt-4 hover:brightness-110 active:scale-95 transition-all`}
            >
              {editingFolderId ? 'Simpan Perubahan' : 'Buat Folder'}
            </button>
          </div>
        </div>
      )}

      {/* File Editor Modal */}
      {editingFileId && editingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 md:p-6">
          <div className="bg-white rounded-[2rem] p-5 md:p-6 w-full max-w-lg md:max-w-4xl h-[85vh] shadow-2xl relative flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setEditingFileId(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
            
            <div className="flex items-center gap-3 mb-4 pr-8">
              <div className="w-10 h-10 rounded-xl bg-[#fcfcfc] border border-gray-100 flex items-center justify-center text-gray-500 flex-shrink-0">
                {editingFile.type === 'Image' ? <ImageIcon size={20} /> : editingFile.type === 'Video' ? <Video size={20} /> : <FileText size={20} />}
              </div>
              <input 
                type="text" 
                value={editFileName}
                onChange={(e) => setEditFileName(e.target.value)}
                className={`text-lg font-bold ${titleColor} bg-gray-50 border-2 border-gray-200 focus:border-[#8c6769] rounded-lg outline-none w-full px-3 py-1.5 transition-colors shadow-inner`}
                placeholder="Nama file..."
              />
            </div>
            
            {editingFile.type === 'Document' ? (
              <div className="flex flex-col flex-1 gap-4 overflow-hidden">
                <textarea 
                  value={editFileContent}
                  onChange={(e) => setEditFileContent(e.target.value)}
                  className="w-full h-full bg-gray-50 border border-gray-200 rounded-2xl p-4 outline-none focus:border-[#8c6769] transition-colors resize-none font-medium text-sm text-gray-700"
                  placeholder="Ketik isi dokumen Anda di sini..."
                />
                <button 
                  onClick={handleSaveFileContent}
                  className={`w-full py-4 rounded-full ${uploadBtnBg} text-white font-bold hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2`}
                >
                  <Save size={20} />
                  Simpan Perubahan
                </button>
              </div>
            ) : (
              <div className="flex flex-col flex-1 items-center justify-center gap-4 overflow-hidden h-full">
                {editingFile.content ? (
                  editingFile.type === 'Image' ? (
                    <div className="flex-1 w-full flex items-center justify-center overflow-hidden">
                      <img src={editingFile.content} alt={editingFile.name} className="max-h-full max-w-full object-contain rounded-lg shadow-sm border border-gray-100" />
                    </div>
                  ) : editingFile.type === 'Video' ? (
                    <div className="flex-1 w-full flex items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-black">
                      <video src={editingFile.content} controls className="max-h-full max-w-full rounded-xl" />
                    </div>
                  ) : editingFile.type === 'PDF' ? (
                    <div className="flex-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                      <iframe 
                        src={editingFile.content.startsWith('http') ? `https://docs.google.com/viewer?url=${encodeURIComponent(editingFile.content)}&embedded=true` : editingFile.content} 
                        className="w-full h-full border-0" 
                        title={editingFile.name}
                      ></iframe>
                    </div>
                  ) : editingFile.type === 'Word' || editingFile.type === 'PPT' ? (
                    <div className="flex-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                      <iframe src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(editingFile.content)}`} className="w-full h-full" title={editingFile.name}></iframe>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                       <FileText size={64} className="text-gray-300" />
                       <span className="text-gray-500 font-bold">Pratinjau tidak tersedia</span>
                    </div>
                  )
                ) : (
                  <>
                    {editingFile.type === 'Image' ? <ImageIcon size={64} className="text-gray-300" /> : <FileText size={64} className="text-gray-300" />}
                    <span className="text-gray-500 font-bold text-center">
                      Pratinjau {editingFile.type}
                      <br/>
                      <span className="text-sm font-medium opacity-70">File ini tidak memiliki URL yang valid (mungkin karena belum disimpan ke server).</span>
                    </span>
                  </>
                )}
                
                <div className="w-full flex gap-3 mt-auto pt-2">
                  <button 
                    onClick={handleSaveFileContent}
                    className={`flex-1 py-3 rounded-full ${uploadBtnBg} text-white font-bold hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm`}
                  >
                    <Save size={18} />
                    Simpan Nama
                  </button>
                  {editingFile.content && (
                    <a 
                      href={editingFile.content}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex-1 py-3 rounded-full bg-white border-2 ${uploadBorder} ${titleColor} font-bold hover:bg-gray-50 active:scale-95 transition-all flex items-center justify-center gap-2 text-sm`}
                    >
                      Buka File
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  )
}
