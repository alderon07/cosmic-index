const STAR_POSITIONS = Array.from({ length: 24 }, (_, index) => ({
  id: `bg-star-${index}`,
  left: (index * 37 + 11) % 100,
  top: (index * 53 + 7) % 100,
}));

export default function AppTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative z-0 flex-1 overflow-x-hidden">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,rgba(255,200,135,0.2)_1px,transparent_0)] [background-size:30px_30px]" />
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />
        <div className="absolute -right-24 bottom-8 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        {STAR_POSITIONS.map((star) => (
          <span
            key={star.id}
            className="absolute h-1 w-1 rounded-full bg-orange-100/20"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
