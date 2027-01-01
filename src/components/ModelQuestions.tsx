import { Sections, type Group } from '../ui/controls'

export function ModelQuestions({ groups }: { groups: Group[] }) {
  return (
    <section className="stack g16 model-questions">
      <h2>Frequently asked questions</h2>
      <Sections groups={groups} />
    </section>
  )
}
