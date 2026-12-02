import { useReducedMotion, type Transition, type Variants } from 'framer-motion'

export const easeOut = [0.22, 1, 0.36, 1] as const

export function useMotionPrefs() {
  const reduced = Boolean(useReducedMotion())
  const duration = reduced ? 0 : 0.45
  const transition: Transition = { duration, ease: easeOut }
  const stagger = reduced ? 0 : 0.07

  const fadeUp: Variants = reduced
    ? { hidden: { opacity: 1 }, show: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 18 },
        show: { opacity: 1, y: 0, transition },
        exit: { opacity: 0, y: -10, transition: { duration: 0.25, ease: easeOut } },
      }

  const fade: Variants = reduced
    ? { hidden: { opacity: 1 }, show: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition },
        exit: { opacity: 0, transition: { duration: 0.2 } },
      }

  const list: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: reduced ? 0 : 0.06 } },
  }

  return { reduced, duration, transition, stagger, fadeUp, fade, list }
}
