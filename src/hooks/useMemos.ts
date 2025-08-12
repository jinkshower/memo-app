'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Memo, MemoFormData } from '@/types/memo'
import { supabaseStorageUtils } from '@/utils/supabaseStorage'
import { seedSampleData } from '@/utils/seedData'

export const useMemos = () => {
  const [memos, setMemos] = useState<Memo[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // 메모 로드
  useEffect(() => {
    const loadMemos = async () => {
      setLoading(true)
      try {
        const loadedMemos = await supabaseStorageUtils.getMemos()
        setMemos(loadedMemos)
        
        // 데이터가 없으면 샘플 데이터 시딩
        if (loadedMemos.length === 0) {
          // seedSampleData() // 필요시 Supabase용 시딩 함수 구현
        }
      } catch (error) {
        console.error('Failed to load memos:', error)
      } finally {
        setLoading(false)
      }
    }

    loadMemos()
  }, [])

  // 메모 생성
  const createMemo = useCallback(async (formData: MemoFormData): Promise<Memo | null> => {
    try {
      const newMemo: Memo = {
        id: uuidv4(),
        ...formData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      const savedMemo = await supabaseStorageUtils.addMemo(newMemo)
      if (savedMemo) {
        setMemos(prev => [savedMemo, ...prev])
        return savedMemo
      }
      return null
    } catch (error) {
      console.error('Failed to create memo:', error)
      return null
    }
  }, [])

  // 메모 업데이트
  const updateMemo = useCallback(
    async (id: string, formData: MemoFormData): Promise<boolean> => {
      try {
        const existingMemo = memos.find(memo => memo.id === id)
        if (!existingMemo) return false

        const updatedMemo: Memo = {
          ...existingMemo,
          ...formData,
          updatedAt: new Date().toISOString(),
        }

        const savedMemo = await supabaseStorageUtils.updateMemo(updatedMemo)
        if (savedMemo) {
          setMemos(prev => prev.map(memo => (memo.id === id ? savedMemo : memo)))
          return true
        }
        return false
      } catch (error) {
        console.error('Failed to update memo:', error)
        return false
      }
    },
    [memos]
  )

  // 메모 삭제
  const deleteMemo = useCallback(async (id: string): Promise<boolean> => {
    try {
      const success = await supabaseStorageUtils.deleteMemo(id)
      if (success) {
        setMemos(prev => prev.filter(memo => memo.id !== id))
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to delete memo:', error)
      return false
    }
  }, [])

  // 메모 검색
  const searchMemos = useCallback(async (query: string): Promise<void> => {
    setSearchQuery(query)
    setLoading(true)
    try {
      const searchedMemos = await supabaseStorageUtils.searchMemos(query)
      setMemos(searchedMemos)
    } catch (error) {
      console.error('Failed to search memos:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // 카테고리 필터링
  const filterByCategory = useCallback(async (category: string): Promise<void> => {
    setSelectedCategory(category)
    setLoading(true)
    try {
      const filteredMemos = await supabaseStorageUtils.getMemosByCategory(category)
      setMemos(filteredMemos)
    } catch (error) {
      console.error('Failed to filter memos by category:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  // 특정 메모 가져오기
  const getMemoById = useCallback(
    (id: string): Memo | undefined => {
      return memos.find(memo => memo.id === id)
    },
    [memos]
  )

  // 필터링된 메모 목록 (서버 사이드 필터링으로 변경했으므로 단순화)
  const filteredMemos = useMemo(() => {
    return memos
  }, [memos])

  // 모든 메모 삭제
  const clearAllMemos = useCallback(async (): Promise<boolean> => {
    try {
      const success = await supabaseStorageUtils.clearMemos()
      if (success) {
        setMemos([])
        setSearchQuery('')
        setSelectedCategory('all')
        return true
      }
      return false
    } catch (error) {
      console.error('Failed to clear all memos:', error)
      return false
    }
  }, [])

  // 통계 정보
  const stats = useMemo(() => {
    const totalMemos = memos.length
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: totalMemos,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  return {
    // 상태
    memos: filteredMemos,
    allMemos: memos,
    loading,
    searchQuery,
    selectedCategory,
    stats,

    // 메모 CRUD
    createMemo,
    updateMemo,
    deleteMemo,
    getMemoById,

    // 필터링 & 검색
    searchMemos,
    filterByCategory,

    // 유틸리티
    clearAllMemos,
  }
}
