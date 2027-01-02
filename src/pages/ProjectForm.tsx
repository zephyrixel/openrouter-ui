import { useState } from 'react'
import { Building2, KeyRound } from 'lucide-react'
import {
  Badge,
  Button,
  Field,
  ImageUpload,
  Input,
  RadioGroup,
  SearchSelect,
  TagInput,
  TextArea,
  Toggle,
  toast,
} from '../ui'
import styles from './components.module.css'

const initial = {
  name: 'Research',
  key: 'sk-demo-0310',
  notes: '',
  tags: ['production'],
  logo: null as File | null,
  team: 1 as number | null,
  access: 'Read only',
  alerts: true,
}
const teams = [
  {
    value: 1,
    label: 'Engineering',
    icon: Building2,
    description: 'Production services',
    detail: <Badge tone="accent">Default</Badge>,
  },
  {
    value: 2,
    label: 'Product',
    icon: Building2,
    description: 'App development',
    keywords: ['mobile', 'web'],
  },
  { value: 3, label: 'Research', icon: Building2, description: 'Experiments and evaluations' },
  { value: 4, label: 'Archived', icon: Building2, description: 'Read-only workspace', disabled: true },
]

export function ProjectForm() {
  const [data, setData] = useState(initial)
  const [submitted, setSubmitted] = useState(false)
  const invalid = data.name.trim().length < 3

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        if (invalid) {
          event.currentTarget.querySelector<HTMLInputElement>('[name=name]')?.focus()
          return
        }
        toast.add({
          type: 'success',
          title: 'Project settings applied',
          description: 'This preview lasts until you leave the page.',
        })
      }}
      onReset={() => {
        setSubmitted(false)
        setData(initial)
      }}
    >
      <Input
        name="name"
        label="Project name"
        required
        maxLength={48}
        value={data.name}
        onChange={(e) => setData({ ...data, name: e.target.value })}
        error={submitted && invalid ? 'Enter at least 3 characters.' : undefined}
      />
      <Field label="Team">
        {(control) => (
          <SearchSelect
            {...control}
            name="team"
            clearable
            placeholder="No team"
            label="Team"
            items={teams}
            value={data.team}
            onChange={(team) => setData({ ...data, team })}
          />
        )}
      </Field>
      <Input
        label="API key"
        type="password"
        name="key"
        value={data.key}
        prefix={<KeyRound />}
        autoComplete="off"
        onChange={(e) => setData({ ...data, key: e.target.value })}
        hint="Use a demo value only."
      />
      <RadioGroup
        inline
        name="access"
        label="Key access"
        items={['Read only', 'Full access', { label: 'Admin', disabled: true }]}
        value={data.access}
        onChange={(access) => setData({ ...data, access })}
      />
      <TextArea
        label="Description"
        placeholder="What is this project for?"
        maxLength={240}
        value={data.notes}
        onChange={(e) => setData({ ...data, notes: e.target.value })}
        hint={data.notes.length + ' / 240'}
      />
      <ImageUpload
        label="Project icon"
        value={data.logo}
        onChange={(logo) => setData({ ...data, logo })}
      />
      <TagInput
        label="Project tags"
        name="tags"
        className={styles.tags}
        hint="Press Enter or paste a comma-separated list."
        value={data.tags}
        onChange={(tags) => setData({ ...data, tags })}
      />
      <Toggle
        name="alerts"
        checked={data.alerts}
        onChange={(alerts) => setData({ ...data, alerts })}
        label="Usage alerts"
        description="Notify the team when spending reaches 80% of its limit."
      />
      <div className={styles.formActions}>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
        <Button type="submit" variant="primary">
          Apply changes
        </Button>
      </div>
    </form>
  )
}
