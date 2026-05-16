import React from 'react';
import { useInView } from 'react-intersection-observer';
import { motion } from 'motion/react';

interface LazyCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  onMouseMove?: React.MouseEventHandler<HTMLDivElement>;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

export const LazyCard: React.FC<LazyCardProps> = ({
  children,
  className = '',
  delay = 0,
  onMouseMove,
  onClick
}) => {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{
        delay: inView ? delay * 0.05 : 0,
        y: { duration: 0.2, ease: "easeOut" }
      }}
      className={className}
      onMouseMove={onMouseMove}
      onClick={onClick}
    >
      {inView ? children : (
        <div className="h-full bg-slate-800/50 rounded-xl animate-pulse">
          <div className="aspect-[16/10] bg-slate-700 rounded-t-xl"></div>
          <div className="p-5 space-y-3">
            <div className="h-4 bg-slate-700 rounded w-3/4"></div>
            <div className="h-3 bg-slate-700 rounded w-1/2"></div>
            <div className="h-3 bg-slate-700 rounded w-2/3"></div>
          </div>
        </div>
      )}
    </motion.div>
  );
};