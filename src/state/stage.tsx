import { createContext, useContext } from 'react'
import type { Variants as MotionVariants } from 'framer-motion'
import type { Composition } from '../engine/compose'

export interface Selection {
  colorId?: string
  sizeId?: string
  packId?: string
  buildId?: string
  qty: number
}

export interface StageCtx {
  c: Composition
  sel: Selection
  setSel: (patch: Partial<Selection>) => void
  reduced: boolean
  item: MotionVariants
  /** ask the buy panel to show a missing-choice hint */
  nudge: number
  requestBuy: () => void
}

export const StageContext = createContext<StageCtx | null>(null)
export function useStage() {
  const s = useContext(StageContext)
  if (!s) throw new Error('useStage outside stage')
  return s
}
