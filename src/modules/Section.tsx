import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useStage } from '../state/stage'

interface Props {
  id: string
  kicker?: string
  title: string
  intro?: string
  children: ReactNode
  className?: string
  index?: number
}

/** Module frame. Entrance motion comes from the composition's motion personality. */
export function Section({ id, kicker, title, intro, children, className = '', index = 0 }: Props) {
  const { item, c } = useStage()
  const eng = c.archetype.id === 'engineered'
  const label = kicker
  return (
    <motion.section
      aria-labelledby={`${id}-title`}
      variants={item}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      custom={index}
      className={`mx-auto w-full max-w-7xl px-5 py-14 md:px-10 md:py-20 ${className}`}
    >
      <header className={`mb-8 md:mb-10 ${eng ? 'flex flex-wrap items-end justify-between gap-4 border-b border-dna-line pb-4' : ''}`}>
        <div>
          {label && (
            <p className={`mb-3 text-sm ${eng ? 'dna-data text-dna-muted' : 'font-medium text-dna-muted'}`}>
              {label}
            </p>
          )}
          <h2 id={`${id}-title`} className="dna-display text-[2rem] md:text-5xl">
            {title}
          </h2>
        </div>
        {intro && <p className="mt-4 max-w-xl text-base leading-relaxed text-dna-muted text-pretty">{intro}</p>}
      </header>
      {children}
    </motion.section>
  )
}
