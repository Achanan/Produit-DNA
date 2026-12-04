/** Height lines of a map, behind the whole page. */
export default function TentBackdrop() {
  return (
    <div className="backdrop topo" aria-hidden>
      <svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={i} transform={`translate(${i * 14} ${i * 9}) scale(${1.25 - i * 0.1})`} d="M60 420C120 180 380 90 620 170s440 10 500 230-140 400-420 380-340-60-480-110S20 560 60 420Z" />
        ))}
      </svg>
    </div>
  )
}
