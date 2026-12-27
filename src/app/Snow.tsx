/** A few slow flakes behind everything. Hidden for people who prefer less motion. */
export function Snow() {
  return (
    <div className="snow" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDuration: `${11 + ((i * 7) % 10)}s`, animationDelay: `${-((i * 5) % 19)}s`, scale: `${0.5 + ((i * 3) % 7) / 8}` }} />
      ))}
    </div>
  )
}
