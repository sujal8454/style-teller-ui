type Props = {
  base: string
  layers?: {
    top?: string
    bottom?: string
    shoes?: string
  }
}

export default function CharacterRenderer({ base, layers }: Props) {
  return (
    <div className="relative w-fit mx-auto">
      {/* BASE BODY */}
      <img src={base} className="h-[550px]" />

      {/* TOP */}
      {layers?.top && (
        <img
          src={layers.top}
          className="absolute top-0 left-0 h-[550px] pointer-events-none"
        />
      )}

      {/* BOTTOM */}
      {layers?.bottom && (
        <img
          src={layers.bottom}
          className="absolute top-0 left-0 h-[550px] pointer-events-none"
        />
      )}

      {/* SHOES */}
      {layers?.shoes && (
        <img
          src={layers.shoes}
          className="absolute top-0 left-0 h-[550px] pointer-events-none"
        />
      )}
    </div>
  )
}
