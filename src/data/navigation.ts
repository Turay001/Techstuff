import { stages } from './content'

export const navItems = stages.map((s) => ({
  ...s,
  href: `#${s.id}`,
}))
