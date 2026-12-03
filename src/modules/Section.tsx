import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { useStage } from '../state/stage'

interface Props {
  id: string
  title: string
  intro?: string
  children: ReactNode
  className?: string
  index?: number
}

/** Module frame. Entrance motion comes from the composition's motion personality. */
export function Section({ id, title, intro, children, className = '', index = 0 }: Props) {
  const { item, c } = useStage()
  const eng = c.archetype.id === 'engineered'
  return (
    <motion.section
      id={`section-${id}`}
      aria-labelledby={`${id}-title`}
      variants={item}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      custom={index}
      className={`mod mod-${id} scroll-mt-28 mx-auto w-full max-w-7xl px-5 py-10 md:px-10 md:py-12 ${className}`}
    >
      <header className={`mod-head mb-6 md:mb-8 ${eng ? 'border-t border-dna-line pt-6' : ''}`}>
        <div>
          <h2 id={`${id}-title`} className={`dna-display ${eng ? 'text-4xl md:text-6xl' : 'text-[1.75rem] md:text-4xl'}`}>
            {title}
          </h2>
        </div>
        {intro && <p className="mt-4 max-w-xl text-base leading-relaxed text-dna-muted text-pretty">{intro}</p>}
      </header>
      {children}
    </motion.section>
  )
}
