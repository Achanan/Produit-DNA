const FLOAT = [
  { img: '8795952-1', style: { left: '-3%', top: '12%', width: 260, '--d': '19s' } },
  { img: '8795952-1', style: { right: '-2%', top: '6%', width: 320, '--d': '24s' } },
  { img: '8795952-1', style: { left: '8%', bottom: '-12%', width: 210, '--d': '28s' } },
  { img: '8795952-1', style: { right: '10%', bottom: '-8%', width: 190, '--d': '22s' } },
]

/** Soft clouds of colour and out-of-focus socks drifting behind the page. */
export default function SockBackdrop() {
  return (
    <div className="backdrop soft" aria-hidden>
      <span className="cloud c1" /><span className="cloud c2" /><span className="cloud c3" /><span className="cloud c4" />
      {FLOAT.map((f, i) => <img key={i} src={`${import.meta.env.BASE_URL}cutouts/${f.img}.webp`} alt="" className="drift" style={f.style as React.CSSProperties} />)}
    </div>
  )
}
