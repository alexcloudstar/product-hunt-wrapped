type TBigStatProps = {
  label: string;
  val: number | string;
  sub: string;
  icon: React.ReactNode;
};

const BigStat = ({ label, val, sub, icon }: TBigStatProps) => (
  <div className='text-center'>
    <div className='mb-[clamp(1.25rem,5dvh,2.5rem)] opacity-20 flex justify-center'>
      {icon}
    </div>
    <div className='text-[#FF6154] font-black uppercase tracking-[0.4em] text-[10px] mb-[clamp(0.75rem,3dvh,1.25rem)]'>
      {label}
    </div>
    <div className='text-stat font-black leading-none mb-[clamp(0.75rem,3dvh,1.25rem)]'>
      {val}
    </div>
    <div className='text-white/50 font-bold uppercase text-xs tracking-widest'>
      {sub}
    </div>
  </div>
);

export default BigStat;
