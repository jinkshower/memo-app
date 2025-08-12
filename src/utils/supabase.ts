import { createClient } from '@supabase/supabase-js'
import { Memo } from '@/types/memo'
import { Database } from '@/types/supabase'

// Supabase 환경 변수
const supabaseUrl = 'https://ufifbucwdsuzrhbmbjjd.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVmaWZidWN3ZHN1enJoYm1iampkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ5NzU1OTUsImV4cCI6MjA3MDU1MTU5NX0.5bFwptmj07AtQuYVet00iFuCfEHxWJceOGXD_L6kY4Y'

// Supabase 클라이언트 생성 (타입 지원)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

// 데이터베이스 타입 정의 (Supabase 자동 생성 타입 사용)
export type DatabaseMemo = Database['public']['Tables']['memos']['Row']

// 데이터베이스 모델을 앱 모델로 변환
export const mapDatabaseMemoToMemo = (dbMemo: DatabaseMemo): Memo => ({
  id: dbMemo.id,
  title: dbMemo.title,
  content: dbMemo.content,
  category: dbMemo.category,
  tags: dbMemo.tags || [],
  isMarkdown: dbMemo.is_markdown || false,
  createdAt: dbMemo.created_at || new Date().toISOString(),
  updatedAt: dbMemo.updated_at || new Date().toISOString(),
})

// 앱 모델을 데이터베이스 모델로 변환
export const mapMemoToDatabaseMemo = (memo: Partial<Memo>): Partial<DatabaseMemo> => ({
  id: memo.id,
  title: memo.title,
  content: memo.content,
  category: memo.category,
  tags: memo.tags,
  is_markdown: memo.isMarkdown,
  created_at: memo.createdAt,
  updated_at: memo.updatedAt,
})