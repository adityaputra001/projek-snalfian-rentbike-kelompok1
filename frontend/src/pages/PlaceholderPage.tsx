type PlaceholderPageProps = {
  title: string
  description: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-8 shadow-sm">
      <h2 className="text-2xl font-semibold tracking-normal text-[#0a0a0a]">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-500">
        {description}
      </p>
    </section>
  )
}
