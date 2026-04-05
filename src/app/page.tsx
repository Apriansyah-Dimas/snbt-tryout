'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  GraduationCap, 
  Target, 
  Clock, 
  BarChart3, 
  BookOpen, 
  ArrowRight,
  Brain,
  FileText,
  Calculator,
  Globe,
  Languages,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.25, 1, 0.5, 1] as const,
    },
  },
};

const subtests = [
  { code: 'PU', name: 'Penalaran Umum', icon: Brain, color: 'bg-emerald-500', description: 'Tes kemampuan berpikir logis dan analitis' },
  { code: 'PPU', name: 'Pengetahuan Umum', icon: BookOpen, color: 'bg-blue-500', description: 'Tes pengetahuan umum dan kekinian' },
  { code: 'PBM', name: 'Pemahaman Bacaan', icon: FileText, color: 'bg-violet-500', description: 'Tes kemampuan memahami teks' },
  { code: 'PM', name: 'Penalaran Matematika', icon: Calculator, color: 'bg-amber-500', description: 'Tes logika matematika' },
  { code: 'LBI', name: 'Literasi Indonesia', icon: Languages, color: 'bg-pink-500', description: 'Tes literasi Bahasa Indonesia' },
  { code: 'LBE', name: 'Literasi Inggris', icon: Globe, color: 'bg-cyan-500', description: 'Tes literasi Bahasa Inggris' },
];

const features = [
  {
    icon: Target,
    title: 'Soal Sesuai Standar SNBT',
    description: 'Semua soal disusun berdasarkan kisi-kisi UTBK-SNBT terbaru dengan berbagai tingkat kesulitan.',
  },
  {
    icon: Clock,
    title: 'Sistem Timer Real-time',
    description: 'Latih manajemen waktu dengan timer yang sama persis dengan ujian sesungguhnya.',
  },
  {
    icon: BarChart3,
    title: 'Analisis Hasil Detail',
    description: 'Dapatkan analisis mendalam tentang kekuatan dan kelemahan di setiap subtest.',
  },
  {
    icon: BookOpen,
    title: 'Pembahasan Lengkap',
    description: 'Setiap soal dilengkapi dengan pembahasan yang jelas dan mudah dipahami.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #f8faf9 50%, #d1fae5 100%)' }} />
        <div className="absolute top-0 right-0 w-1/2 h-full" style={{ background: 'linear-gradient(to left, rgba(16, 185, 129, 0.1), transparent)' }} />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 lg:pt-32 lg:pb-40">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-8">
              <span className="flex h-2 w-2 rounded-full bg-primary-500 animate-pulse" />
              Platform Tryout SNBT Terbaik
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 leading-tight mb-6"
            >
              Persiapkan <span className="text-transparent bg-clip-text" style={{ backgroundImage: 'linear-gradient(135deg, #10b981, #059669)' }}>SNBT-mu</span> dengan Tryout Berkualitas
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-lg sm:text-xl text-neutral-600 max-w-2xl mx-auto mb-10"
            >
              Latih kemampuanmu dengan soal-soal yang sesuai standar UTBK-SNBT. 
              Tingkatkan peluang lolos ke PTN impian!
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto text-lg px-8">
                  Mulai Tryout
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <a href="#subtest">
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg px-8">
                  Lihat Subtest
                </Button>
              </a>
            </motion.div>

            {/* Stats */}
            <motion.div
              variants={itemVariants}
              className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8"
            >
              {[
                { value: '1000+', label: 'Soal Tersedia' },
                { value: '7', label: 'Subtest Lengkap' },
                { value: '24/7', label: 'Akses Kapan Saja' },
                { value: '100%', label: 'Gratis' },
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl sm:text-4xl font-bold text-primary-600">{stat.value}</div>
                  <div className="text-sm text-neutral-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Subtest Section */}
      <section id="subtest" className="py-20 lg:py-28 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
              7 Subtest Lengkap
            </h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Kerjakan tryout per subtest sesuai kebutuhanmu. Fokus pada subtest yang perlu ditingkatkan.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {subtests.map((subtest) => (
              <motion.div key={subtest.code} variants={itemVariants}>
                <Card isHoverable className="h-full">
                  <CardContent className="p-6">
                    <div className={`w-14 h-14 ${subtest.color} rounded-2xl flex items-center justify-center mb-4 shadow-soft`}>
                      <subtest.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-sm font-semibold text-neutral-400 mb-1">{subtest.code}</div>
                    <h3 className="text-xl font-bold text-neutral-900 mb-2">{subtest.name}</h3>
                    <p className="text-neutral-600">{subtest.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="fitur" className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
              Kenapa Memilih Kami?
            </h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Platform tryout dengan fitur lengkap untuk memaksimalkan persiapan SNBT-mu
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="flex gap-5 p-6 rounded-2xl bg-white border border-neutral-200 shadow-soft hover:shadow-medium transition-all duration-250"
              >
                <div className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center shadow-soft" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-neutral-900 mb-2">{feature.title}</h3>
                  <p className="text-neutral-600 leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 lg:py-28 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-900 mb-4">
              Cara Menggunakan
            </h2>
            <p className="text-lg text-neutral-600 max-w-2xl mx-auto">
              Tiga langkah mudah untuk mulai berlatih
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              {
                step: '01',
                title: 'Masuk Akun',
                description: 'Hubungi admin untuk membuat akun dan dapatkan akses ke platform.',
              },
              {
                step: '02',
                title: 'Pilih Subtest',
                description: 'Pilih subtest yang ingin kamu kerjakan sesuai kebutuhan belajar.',
              },
              {
                step: '03',
                title: 'Kerjakan & Evaluasi',
                description: 'Kerjakan soal dalam batas waktu dan lihat hasil serta pembahasan.',
              },
            ].map((item, index) => (
              <motion.div key={index} variants={itemVariants} className="text-center">
                <div className="text-5xl font-bold text-primary-200 mb-4">{item.step}</div>
                <h3 className="text-xl font-bold text-neutral-900 mb-3">{item.title}</h3>
                <p className="text-neutral-600">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-28">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-3xl p-8 sm:p-12 lg:p-16 text-center"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Siap Mulai Berlatih?
              </h2>
              <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8">
                Jangan tunggu sampai terlambat. Mulai persiapkan SNBT-mu dari sekarang dengan tryout berkualitas.
              </p>
              <Link href="/login">
                <Button size="lg" className="bg-white text-primary-600 hover:bg-neutral-100 shadow-large">
                  Masuk Sekarang
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold">
                SNBT<span className="text-primary-400">Tryout</span>
              </span>
            </div>
            <p className="text-neutral-400 text-sm">
              &copy; {new Date().getFullYear()} SNBT Tryout. Platform latihan UTBK-SNBT.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
