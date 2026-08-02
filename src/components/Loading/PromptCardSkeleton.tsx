import { motion } from 'framer-motion';

export const PromptCardSkeleton = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-3"
    >
      <div className="flex items-start justify-between">
        <div className="h-5 w-32 bg-white/10 rounded-lg animate-pulse" />
        <div className="h-5 w-5 bg-white/10 rounded animate-pulse" />
      </div>
      <div className="h-4 w-48 bg-white/5 rounded animate-pulse" />
      <div className="space-y-2">
        <div className="h-3 w-full bg-white/5 rounded animate-pulse" />
        <div className="h-3 w-3/4 bg-white/5 rounded animate-pulse" />
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-16 bg-white/5 rounded-full animate-pulse" />
        <div className="h-6 w-20 bg-white/5 rounded-full animate-pulse" />
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <div className="h-3 w-24 bg-white/5 rounded animate-pulse" />
        <div className="flex gap-2">
          <div className="h-7 w-7 bg-white/5 rounded-lg animate-pulse" />
          <div className="h-7 w-7 bg-white/5 rounded-lg animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
};
