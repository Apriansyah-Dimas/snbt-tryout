'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Plus, 
  Trash2, 
  Search,
  Clock,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TryoutPackage, Subtest, Question } from '@/types';
import { createTryout, deleteTryout, getQuestionsBySubtest } from '@/actions/admin';

interface TryoutsClientProps {
  tryouts: TryoutPackage[];
  subtests: Subtest[];
  userId: number;
}

export function TryoutsClient({ tryouts: initialTryouts, subtests, userId }: TryoutsClientProps) {
  const [tryouts, setTryouts] = useState(initialTryouts);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    subtestId: subtests[0]?.id || 1,
    questionCount: 20,
    timeLimitMinutes: 25,
    selectedQuestions: [] as number[],
  });
  
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
  const [error, setError] = useState('');

  // Load questions when subtest changes
  useEffect(() => {
    const loadQuestions = async () => {
      setIsLoadingQuestions(true);
      const questions = await getQuestionsBySubtest(formData.subtestId);
      setAvailableQuestions(questions);
      setFormData(prev => ({ ...prev, selectedQuestions: [] }));
      setIsLoadingQuestions(false);
    };
    
    if (showCreateModal) {
      loadQuestions();
    }
  }, [formData.subtestId, showCreateModal]);

  const filteredTryouts = tryouts.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.subtestName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleQuestion = (questionId: number) => {
    setFormData(prev => {
      const isSelected = prev.selectedQuestions.includes(questionId);
      if (isSelected) {
        return { ...prev, selectedQuestions: prev.selectedQuestions.filter(id => id !== questionId) };
      } else {
        if (prev.selectedQuestions.length >= prev.questionCount) {
          return prev; // Don't exceed question count
        }
        return { ...prev, selectedQuestions: [...prev.selectedQuestions, questionId] };
      }
    });
  };

  const handleCreateTryout = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.selectedQuestions.length === 0) {
      setError('Pilih minimal 1 soal');
      return;
    }
    
    setIsCreating(true);
    setError('');

    const result = await createTryout({
      name: formData.name,
      description: formData.description,
      subtestId: formData.subtestId,
      questionCount: formData.selectedQuestions.length,
      timeLimitMinutes: formData.timeLimitMinutes,
      questionIds: formData.selectedQuestions,
      createdBy: userId,
    });

    if (result.success) {
      window.location.reload();
    } else {
      setError(result.error || 'Gagal membuat tryout');
    }

    setIsCreating(false);
  };

  const handleDeleteTryout = async (tryoutId: number) => {
    if (!confirm('Apakah kamu yakin ingin menghapus tryout ini?')) return;

    const result = await deleteTryout(tryoutId);

    if (result.success) {
      setTryouts(tryouts.filter(t => t.id !== tryoutId));
    } else {
      alert(result.error || 'Gagal menghapus tryout');
    }
  };

  const selectedSubtest = subtests.find(s => s.id === formData.subtestId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Manajemen Tryout</h1>
          <p className="text-neutral-600 mt-1">
            Buat dan kelola paket tryout untuk peserta
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Buat Tryout
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Cari tryout..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
            />
          </div>
        </CardContent>
      </Card>

      {/* Tryouts List */}
      <div className="space-y-4">
        {filteredTryouts.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BookOpen className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-500">
                {searchQuery ? 'Tidak ada tryout yang cocok' : 'Belum ada tryout'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredTryouts.map((tryout) => (
            <Card key={tryout.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="primary">{tryout.subtestCode}</Badge>
                      <Badge variant={tryout.status === 'published' ? 'success' : 'default'}>
                        {tryout.status === 'published' ? 'Published' : tryout.status}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">{tryout.name}</h3>
                    {tryout.description && (
                      <p className="text-neutral-600 text-sm mb-3">{tryout.description}</p>
                    )}
                    <div className="flex items-center gap-4 text-sm text-neutral-500">
                      <span className="flex items-center gap-1">
                        <HelpCircle className="w-4 h-4" />
                        {tryout.questionCount} Soal
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {tryout.timeLimitMinutes} Menit
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteTryout(tryout.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Tryout Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-4xl w-full shadow-2xl my-8"
          >
            <h2 className="text-2xl font-bold text-neutral-900 mb-6">Buat Tryout Baru</h2>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateTryout} className="space-y-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Nama Tryout</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none"
                  placeholder="Contoh: Tryout Penalaran Umum - Paket 1"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Deskripsi (Opsional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none resize-none"
                  placeholder="Deskripsi singkat tentang tryout ini..."
                />
              </div>

              {/* Subtest Selection */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">Subtest</label>
                <select
                  value={formData.subtestId}
                  onChange={(e) => setFormData({ ...formData, subtestId: parseInt(e.target.value) })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none"
                >
                  {subtests.map((subtest) => (
                    <option key={subtest.id} value={subtest.id}>
                      {subtest.code} - {subtest.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Time Limit */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Waktu (menit) 
                  <span className="text-neutral-400 font-normal ml-2">
                    (Default: {selectedSubtest?.defaultTimeMinutes} menit)
                  </span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={180}
                  value={formData.timeLimitMinutes}
                  onChange={(e) => setFormData({ ...formData, timeLimitMinutes: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none"
                  required
                />
              </div>

              {/* Question Selection */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Pilih Soal 
                  <span className="text-primary-600 ml-2">
                    ({formData.selectedQuestions.length} dipilih)
                  </span>
                </label>
                
                {isLoadingQuestions ? (
                  <div className="text-center py-8 text-neutral-500">Memuat soal...</div>
                ) : availableQuestions.length === 0 ? (
                  <div className="text-center py-8 text-neutral-500">
                    Tidak ada soal tersedia untuk subtest ini
                  </div>
                ) : (
                  <div className="max-h-64 overflow-y-auto border border-neutral-200 rounded-xl divide-y divide-neutral-100">
                    {availableQuestions.map((question) => (
                      <button
                        key={question.id}
                        type="button"
                        onClick={() => toggleQuestion(question.id)}
                        className={`w-full flex items-start gap-3 p-4 text-left hover:bg-neutral-50 transition-colors ${
                          formData.selectedQuestions.includes(question.id) ? 'bg-primary-50' : ''
                        }`}
                      >
                        <div className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center mt-0.5 ${
                          formData.selectedQuestions.includes(question.id)
                            ? 'bg-primary-500 border-primary-500'
                            : 'border-neutral-300'
                        }`}>
                          {formData.selectedQuestions.includes(question.id) && (
                            <CheckCircle2 className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm line-clamp-2 ${
                            formData.selectedQuestions.includes(question.id) ? 'text-primary-900' : 'text-neutral-700'
                          }`}>
                            {question.questionText}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-neutral-400">
                              Jawaban: {question.correctAnswer}
                            </span>
                            <span className="text-xs text-neutral-400">•</span>
                            <span className="text-xs text-neutral-400 capitalize">
                              {question.difficulty}
                            </span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setShowCreateModal(false)}
                  disabled={isCreating}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  isLoading={isCreating}
                  disabled={formData.selectedQuestions.length === 0}
                >
                  Buat Tryout
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
