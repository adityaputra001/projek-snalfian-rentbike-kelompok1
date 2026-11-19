import type { ReactNode } from 'react'

export function PageHeading({ title, description, actions }: { title: string; description: string; actions?: ReactNode }) {
  return (
    <header className="flex flex-col justify-between gap-5 border-b border-neutral-200 pb-6 pt-2 sm:pb-8 lg:flex-row lg:items-start">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">{description}</p>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-3">{actions}</div> : null}
    </header>
  )
}
