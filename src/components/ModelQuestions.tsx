import clsx from 'clsx'
import catalogStyles from '../styles/catalog.module.css'
import layout from '../styles/layout.module.css'
import { Sections, type Group } from '../ui'

export function ModelQuestions({ groups }: { groups: Group[] }) {
  return (
    <section className={clsx(layout.stack, layout.g16, catalogStyles.modelQuestions)}>
      <h2>Frequently asked questions</h2>
      <Sections groups={groups} />
    </section>
  )
}
