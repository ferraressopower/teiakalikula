export function AnimatedStrip() {
  return (
    <div 
      className="w-full py-2.5 px-4 rounded-xl text-center overflow-hidden"
      style={{
        background: 'linear-gradient(90deg, hsl(0 75% 50%), hsl(25 95% 55%), hsl(0 75% 50%), hsl(25 95% 55%), hsl(0 75% 50%))',
        backgroundSize: '300% 100%',
        animation: 'moving-gradient 4s ease infinite',
      }}
    >
      <span className="text-white font-semibold text-sm md:text-base">
        ✨ Atualizações novas toda semana!
      </span>
    </div>
  );
}
