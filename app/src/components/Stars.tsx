export function Stars({ rating, big = false }: { rating: number; big?: boolean }) {
  const cls = big ? 'text-xs' : 'text-[7.5px]'
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={`${cls} ${i + 1 > rating ? 'text-neutral-300' : 'text-brand-gld'}`}>
          ★
        </span>
      ))}
    </>
  )
}
