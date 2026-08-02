import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { PromptEditor } from '@/components/PromptEditor/PromptEditor';
import { useFolders } from '@/hooks/useFolders';
import { useCreatePrompt } from '@/hooks/usePrompts';
import type { PromptFormData } from '@/types';

export const NewPromptPage = () => {
  const navigate = useNavigate();
  const { data: folders } = useFolders();
  const createPrompt = useCreatePrompt();

  const handleSubmit = async (data: PromptFormData) => {
    const id = await createPrompt.mutateAsync(data);
    navigate(`/prompts/${id}`);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Create New Prompt</h1>
            <p className="text-sm text-gray-400 mt-0.5">Write and save a new AI prompt</p>
          </div>
        </div>

        {/* Editor */}
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6">
          <PromptEditor
            folders={folders || []}
            onSubmit={handleSubmit}
            isSubmitting={createPrompt.isPending}
            submitLabel="Create Prompt"
          />
        </div>
      </motion.div>
    </div>
  );
};
