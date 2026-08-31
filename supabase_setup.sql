-- Hapus tabel yang ada jika diperlukan (hati-hati saat produksi!)
-- DROP TABLE IF EXISTS files;
-- DROP TABLE IF EXISTS folders;

-- Buat tabel folders
CREATE TABLE folders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Buat tabel files
CREATE TABLE files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    size TEXT NOT NULL,
    folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
    content TEXT, -- URL file atau isi teks
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Aktifkan Row Level Security (RLS)
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

-- Buat policy untuk tabel folders: User HANYA BISA melihat, membuat, mengubah, dan menghapus folder mereka sendiri
CREATE POLICY "Users can manage their own folders" 
ON folders FOR ALL 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- Buat policy untuk tabel files: User HANYA BISA melihat, membuat, mengubah, dan menghapus file mereka sendiri
CREATE POLICY "Users can manage their own files" 
ON files FOR ALL 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);


-- SETUP STORAGE BUCKET
-- Masukkan bucket baru 'user_files'
INSERT INTO storage.buckets (id, name, public) VALUES ('user_files', 'user_files', true);

-- Policy untuk storage: User HANYA BISA mengunggah dan mengakses file mereka sendiri
-- Kita akan menggunakan struktur path di storage: "user_files/{user_id}/nama_file"
CREATE POLICY "Users can upload their own files"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'user_files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own files"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'user_files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own files"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'user_files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'user_files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
);
-- Tabel untuk Tugas (Tasks)
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('High', 'Medium', 'Low')),
    completed BOOLEAN DEFAULT FALSE,
    date TEXT,
    time TEXT,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel untuk Acara Kalender (Calendar Events)
CREATE TABLE calendar_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel untuk Statistik Belajar (Focus Stats)
-- Menggunakan ON CONFLICT untuk mengupdate record pengguna yang sama
CREATE TABLE focus_stats (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    today_minutes INT DEFAULT 0,
    total_sessions INT DEFAULT 0,
    last_active_date DATE DEFAULT CURRENT_DATE
);

-- Aktifkan Row Level Security (RLS)
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE focus_stats ENABLE ROW LEVEL SECURITY;

-- Buat policy untuk tabel tasks
CREATE POLICY "Users can manage their own tasks" 
ON tasks FOR ALL 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- Buat policy untuk tabel calendar_events
CREATE POLICY "Users can manage their own events" 
ON calendar_events FOR ALL 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- Buat policy untuk tabel focus_stats
CREATE POLICY "Users can manage their own stats" 
ON focus_stats FOR ALL 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);
