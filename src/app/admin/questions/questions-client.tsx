'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  FileQuestion, 
  Plus, 
  Trash2, 
  Search,
  BookOpen,
  Image as ImageIcon,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Question, Subtest } from '@/types';
import { createQuestion, deleteQuestion } from '@/actions/admin';
import { getDifficultyLabel } from '@/utils/helpers';
import { QuillEditor } from '@/components/ui/quill-editor';
import { SafeHtml } from '@/components/ui/safe-html';

interface QuestionsClientProps {
  questions: Question[];
  subtests: Subtest[];
  userId: number;
}

export function QuestionsClient({ questions: initialQuestions, subtests, userId }: QuestionsClientProps) {
  const [questions, setQuestions] = useState(initialQuestions);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubtest, setSelectedSubtest] = useState<number | 'all'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    subtestId: subtests[0]?.id || 1,
    questionText: '',
    questionImages: [] as string[],
    options: [
      { label: 'A', text: '', image: null as string | null },
      { label: 'B', text: '', image: null as string | null },
      { label: 'C', text: '', image: null as string | null },
      { label: 'D', text: '', image: null as string | null },
      { label: 'E', text: '', image: null as string | null },
    ],
    correctAnswer: 'A',
    explanationText: '',
    explanationImages: [] as string[],
    difficulty: 'medium' as const,
  });
  const [error, setError] = useState('');

  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         q.subtestName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSubtest = selectedSubtest === 'all' || q.subtestId === selectedSubtest;
    return matchesSearch && matchesSubtest;
  });

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setError('');

    const result = await createQuestion({
      ...formData,
      createdBy: userId,
    });

    if (result.success) {
      window.location.reload();
    } else {
      setError(result.error || 'Gagal membuat soal');
    }

    setIsCreating(false);
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!confirm('Apakah kamu yakin ingin menghapus soal ini?')) return;

    const result = await deleteQuestion(questionId);

    if (result.success) {
      setQuestions(questions.filter(q => q.id !== questionId));
    } else {
      alert(result.error || 'Gagal menghapus soal');
    }
  };

  const updateOption = (index: number, field: 'text' | 'image', value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData({ ...formData, options: newOptions });
  };

  // Handle image upload untuk soal
  const handleQuestionImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setFormData(prev => ({
          ...prev,
          questionImages: [...prev.questionImages, base64]
        }));
      };
      reader.readAsDataURL(file);
    });
  }, []);

  // Handle image upload untuk pilihan
  const handleOptionImageUpload = useCallback((index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      updateOption(index, 'image', base64);
    };
    reader.readAsDataURL(file);
  }, []);

  // Handle image upload untuk pembahasan
  const handleExplanationImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setFormData(prev => ({
          ...prev,
          explanationImages: [...prev.explanationImages, base64]
        }));
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const removeQuestionImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      questionImages: prev.questionImages.filter((_, i) => i !== index)
    }));
  };

  const removeExplanationImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      explanationImages: prev.explanationImages.filter((_, i) => i !== index)
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Bank Soal</h1>
          <p className="text-neutral-600 mt-1">
            Kelola soal-soal untuk tryout
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Tambah Soal
        </Button>
      </div>

      {/* Search & Filter */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="text"
              placeholder="Cari soal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSubtest('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedSubtest === 'all'
                  ? 'bg-primary-500 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              Semua
            </button>
            {subtests.map((subtest) => (
              <button
                key={subtest.id}
                onClick={() => setSelectedSubtest(subtest.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedSubtest === subtest.id
                    ? 'bg-primary-500 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {subtest.code}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Questions List */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileQuestion className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
              <p className="text-neutral-500">
                {searchQuery ? 'Tidak ada soal yang cocok' : 'Belum ada soal'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredQuestions.map((question) => (
            <Card key={question.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="primary">{question.subtestCode}</Badge>
                      <Badge variant={question.difficulty === 'easy' ? 'success' : question.difficulty === 'medium' ? 'warning' : 'error'}>
                        {getDifficultyLabel(question.difficulty)}
                      </Badge>
                      {question.questionImages?.length > 0 && (
                        <Badge variant="info" className="flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />
                          {question.questionImages.length}
                        </Badge>
                      )}
                    </div>
                    <div className="text-neutral-900 mb-4">
                      <SafeHtml html={question.questionText} />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-neutral-500">
                      <span>Jawaban: <strong className="text-primary-600">{question.correctAnswer}</strong></span>
                      <span>•</span>
                      <span>{question.options.length} Pilihan</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteQuestion(question.id)}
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

      {/* Create Question Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 max-w-4xl w-full shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-neutral-900">Tambah Soal Baru</h2>
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                {showPreview ? 'Edit Mode' : 'Preview Mode'}
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                {error}
              </div>
            )}

            {showPreview ? (
              // Preview Mode
              <div className="space-y-6 border-2 border-primary-100 rounded-xl p-6 bg-primary-50/30">
                <h3 className="font-bold text-lg text-neutral-900">Preview Soal</h3>
                
                <div className="bg-white p-6 rounded-xl">
                  <SafeHtml html={formData.questionText} />
                  {formData.questionImages.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-4">
                      {formData.questionImages.map((img, idx) => (
                        <img key={idx} src={img} alt={`Gambar ${idx + 1}`} className="rounded-lg max-h-48 object-contain" />
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {formData.options.map((option) => (
                    <div key={option.label} className="flex items-start gap-3 bg-white p-4 rounded-xl">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm ${
                        option.label === formData.correctAnswer 
                          ? 'bg-primary-500 text-white' 
                          : 'bg-neutral-100 text-neutral-600'
                      }`}>
                        {option.label}
                      </span>
                      <div className="flex-1">
                        <p>{option.text}</p>
                        {option.image && (
                          <img src={option.image} alt={`Pilihan ${option.label}`} className="mt-2 max-h-32 rounded-lg" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {formData.explanationText && (
                  <div className="bg-emerald-50 p-4 rounded-xl">
                    <h4 className="font-semibold text-emerald-800 mb-2">Pembahasan:</h4>
                    <SafeHtml html={formData.explanationText} />
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setShowPreview(false)}
                  >
                    Kembali ke Edit
                  </Button>
                </div>
              </div>
            ) : (
              // Edit Mode
              <form onSubmit={handleCreateQuestion} className="space-y-6">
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

                {/* Question Text with Quill */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Teks Soal</label>
                  <QuillEditor
                    value={formData.questionText}
                    onChange={(value) => setFormData({ ...formData, questionText: value })}
                    placeholder="Tulis soal di sini... (support format rich text)"
                    height="150px"
                  />
                </div>

                {/* Question Images Upload */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Gambar Soal (Opsional)
                  </label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-lg cursor-pointer transition-colors">
                      <ImageIcon className="w-5 h-5 text-neutral-600" />
                      <span className="text-sm text-neutral-700">Upload Gambar</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleQuestionImageUpload}
                        className="hidden"
                      />
                    </label>
                    <span className="text-sm text-neutral-500">
                      {formData.questionImages.length} gambar dipilih
                    </span>
                  </div>
                  {formData.questionImages.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {formData.questionImages.map((img, idx) => (
                        <div key={idx} className="relative">
                          <img src={img} alt={`Preview ${idx + 1}`} className="h-20 w-20 object-cover rounded-lg" />
                          <button
                            type="button"
                            onClick={() => removeQuestionImage(idx)}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Options */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Pilihan Jawaban</label>
                  <div className="space-y-3">
                    {formData.options.map((option, index) => (
                      <div key={option.label} className="flex gap-3 items-start">
                        <span className="flex-shrink-0 w-10 h-10 rounded-lg bg-neutral-100 flex items-center justify-center font-semibold text-neutral-600 mt-1">
                          {option.label}
                        </span>
                        <div className="flex-1 space-y-2">
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => updateOption(index, 'text', e.target.value)}
                            placeholder={`Jawaban ${option.label}`}
                            className="w-full px-4 py-2 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none"
                            required
                          />
                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-2 px-3 py-1.5 bg-neutral-50 hover:bg-neutral-100 rounded-lg cursor-pointer transition-colors text-sm">
                              <ImageIcon className="w-4 h-4 text-neutral-500" />
                              <span className="text-neutral-600">Gambar</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleOptionImageUpload(index, e)}
                                className="hidden"
                              />
                            </label>
                            {option.image && (
                              <div className="relative">
                                <img src={option.image} alt="Preview" className="h-10 w-10 object-cover rounded" />
                                <button
                                  type="button"
                                  onClick={() => updateOption(index, 'image', '')}
                                  className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center"
                                >
                                  <X className="w-2 h-2" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Correct Answer */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Jawaban Benar</label>
                  <select
                    value={formData.correctAnswer}
                    onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none"
                  >
                    {['A', 'B', 'C', 'D', 'E'].map((label) => (
                      <option key={label} value={label}>{label}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Tingkat Kesulitan</label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                    className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none"
                  >
                    <option value="easy">Mudah</option>
                    <option value="medium">Sedang</option>
                    <option value="hard">Sulit</option>
                  </select>
                </div>

                {/* Explanation with Quill */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">Pembahasan (Opsional)</label>
                  <QuillEditor
                    value={formData.explanationText}
                    onChange={(value) => setFormData({ ...formData, explanationText: value })}
                    placeholder="Tulis pembahasan soal..."
                    height="120px"
                  />
                </div>

                {/* Explanation Images */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Gambar Pembahasan (Opsional)
                  </label>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-lg cursor-pointer transition-colors">
                      <ImageIcon className="w-5 h-5 text-neutral-600" />
                      <span className="text-sm text-neutral-700">Upload Gambar</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleExplanationImageUpload}
                        className="hidden"
                      />
                    </label>
                    <span className="text-sm text-neutral-500">
                      {formData.explanationImages.length} gambar dipilih
                    </span>
                  </div>
                  {formData.explanationImages.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {formData.explanationImages.map((img, idx) => (
                        <div key={idx} className="relative">
                          <img src={img} alt={`Preview ${idx + 1}`} className="h-20 w-20 object-cover rounded-lg" />
                          <button
                            type="button"
                            onClick={() => removeExplanationImage(idx)}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4 sticky bottom-0 bg-white pb-2">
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
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setShowPreview(true)}
                  >
                    Preview
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    isLoading={isCreating}
                  >
                    Simpan Soal
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
