/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  GraduationCap,
  IndianRupee,
  Link as LinkIcon,
  Edit2,
  Trash2,
  X,
  Image as ImageIcon,
  ExternalLink,
  Tag as TagIcon,
  BookOpen,
  Briefcase,
  Clock,
  Globe,
  Users,
  Star,
  Zap,
  Percent
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Course } from '../types';
import { getAll, addItem, updateItem, deleteItem } from '../services/firestoreService';
import ImageUploadField from '../components/ImageUploadField';
import Pagination from '../components/Pagination';
import { usePagination } from '../hooks/usePagination';

const COLLECTION = 'courses';
const PAGE_SIZE = 12;

const CATEGORY_OPTIONS = ['GATE / ESE', 'SSC JE', 'Govt R&D / PSUs', 'RRB / State AE JE', 'IIT-JEE / NEET', 'Non-Tech', 'Class 9th - 12th', 'Excellence Courses'];

const isRelativeImagePath = (url?: string) => !!url && url.startsWith('/');

const getInitials = (title?: string) => {
  if (!title) return '?';
  return title.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase()).join('');
};

function CourseImagePlaceholder({ title, compact = false }: { title?: string; compact?: boolean }) {
  return (
    <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center gap-1 text-slate-400">
      <span className={compact ? 'text-sm font-bold text-slate-300' : 'text-2xl font-bold text-slate-300'}>
        {getInitials(title)}
      </span>
      <span className={`font-bold uppercase tracking-wide text-center leading-tight ${compact ? 'text-[7px]' : 'text-[9px]'}`}>
        Image on website
      </span>
    </div>
  );
}

function courseSortKey(course: Course): number {
  return course.createdAt ? new Date(course.createdAt).getTime() : 0;
}

function sortCoursesStable(list: Course[]): Course[] {
  return [...list].sort((a, b) => {
    const diff = courseSortKey(a) - courseSortKey(b);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState<Partial<Course>>({
    title: '',
    tagline: '',
    imageUrl: '',
    tag: '',
    category: '',
    categories: [],
    exam: '',
    branch: '',
    duration: '',
    eligibility: '',
    language: '',
    mentorship: 'No',
    price: '',
    originalPrice: '',
    discount: '',
    rating: 5,
    enrolledCount: '0',
    liveCount: '0',
    features: [],
    enrollLink: ''
  });

  const [featureInput, setFeatureInput] = useState('');
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const loadCourses = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getAll<Course>(COLLECTION);
      setCourses(sortCoursesStable(data));
    } catch (error) {
      console.error('Failed to load courses', error);
      setErrorMessage('Failed to load courses.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleOpenModal = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        ...course,
        categories: course.categories && course.categories.length > 0
          ? course.categories
          : (course.category ? [course.category] : [])
      });
    } else {
      setEditingCourse(null);
      setFormData({
        title: '',
        tagline: '',
        imageUrl: '',
        tag: '',
        category: '',
        categories: [],
        exam: '',
        branch: '',
        duration: '',
        eligibility: '',
        language: '',
        mentorship: 'No',
        price: '',
        originalPrice: '',
        discount: '',
        rating: 5,
        enrolledCount: '0',
        liveCount: '0',
        features: [],
        enrollLink: ''
      });
    }
    setCategoriesError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCourse(null);
  };

  const handleAddFeature = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && featureInput.trim()) {
      e.preventDefault();
      setFormData(prev => ({
        ...prev,
        features: [...(prev.features || []), featureInput.trim()]
      }));
      setFeatureInput('');
    }
  };

  const removeFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features?.filter((_, i) => i !== index)
    }));
  };

  const toggleCategory = (option: string) => {
    setFormData(prev => {
      const current = prev.categories || [];
      const next = current.includes(option)
        ? current.filter(c => c !== option)
        : [...current, option];
      return { ...prev, categories: next };
    });
    setCategoriesError(null);
  };

  // Discount % calculated from Price & Original Price, using the EXACT same
  // formula as the website course grid, so the panel always matches the site.
  const calcDiscount = (price?: string, originalPrice?: string) => {
    const p = parseInt((price || '').replace(/[^\d]/g, ''));
    const op = parseInt((originalPrice || '').replace(/[^\d]/g, ''));
    if (isNaN(p) || isNaN(op) || op <= 0 || p > op) return '';
    return `${Math.round(((op - p) / op) * 100)}% OFF`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const categories = formData.categories || [];
    if (categories.length === 0) {
      setCategoriesError('Select at least one category.');
      return;
    }
    setCategoriesError(null);

    // Always store the auto-calculated discount so it stays in sync with the site.
    const discount = calcDiscount(formData.price, formData.originalPrice);
    const dataToSave = { ...formData, discount, categories, category: categories[0] || '' };

    try {
      if (editingCourse) {
        await updateItem<Course>(COLLECTION, editingCourse.id, dataToSave);
      } else {
        await addItem<Course>(COLLECTION, { ...dataToSave, createdAt: new Date().toISOString() } as Course);
      }
      await loadCourses();
      handleCloseModal();
    } catch (error) {
      console.error('Failed to save course', error);
      setErrorMessage('Failed to save course.');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this course?')) {
      setErrorMessage(null);
      try {
        await deleteItem(COLLECTION, id);
        await loadCourses();
      } catch (error) {
        console.error('Failed to delete course', error);
        setErrorMessage('Failed to delete course.');
      }
    }
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.exam.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.branch.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { pagedItems: pagedCourses, currentPage, totalPages, setPage } = usePagination(filteredCourses, PAGE_SIZE);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Courses</h1>
            <p className="text-slate-500 mt-1">Manage and publish educational courses for competitive exams.</p>
          </div>
        </div>
        <div className="admin-card flex items-center justify-center py-16">
          <div className="w-8 h-8 border-2 border-slate-200 border-t-game-teal rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Courses</h1>
          <p className="text-slate-500 mt-1">Manage and publish educational courses for competitive exams.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn-primary">
          <Plus className="w-5 h-5" />
          Add Course
        </button>
      </div>

      {errorMessage && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl text-sm font-bold">
          {errorMessage}
        </div>
      )}

      <div className="admin-card">
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-11"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="text-center py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-100">
            <GraduationCap className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No courses found.</p>
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {pagedCourses.map((course) => (
            <motion.div
              key={course.id}
              layout
              className="group border border-slate-100 rounded-2xl overflow-hidden hover:border-game-teal transition-colors duration-200"
            >
              <div className="h-32 relative overflow-hidden bg-slate-100">
                {isRelativeImagePath(course.imageUrl) ? (
                  <CourseImagePlaceholder title={course.title} compact />
                ) : (
                  <img
                    src={course.imageUrl}
                    alt={course.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://placehold.co/600x400?text=No+Image';
                    }}
                  />
                )}
                <span
                  className="absolute top-2 left-2 max-w-[70%] truncate px-2 py-0.5 bg-game-teal text-white text-[9px] font-bold rounded-md uppercase shadow-sm"
                  title={course.categories?.length ? course.categories.join(', ') : course.category}
                >
                  {course.categories?.length ? course.categories.join(', ') : course.category}
                </span>
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    onClick={() => handleOpenModal(course)}
                    title="Edit course"
                    className="p-1.5 bg-white/90 backdrop-blur-md text-slate-600 hover:text-game-teal rounded-lg shadow-sm transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(course.id)}
                    title="Delete course"
                    className="p-1.5 bg-white/90 backdrop-blur-md text-slate-600 hover:text-red-500 rounded-lg shadow-sm transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-3">
                <h3 className="font-bold text-sm text-slate-900 line-clamp-2 leading-snug mb-1.5" title={course.title}>
                  {course.title}
                </h3>

                <div className="flex items-baseline gap-1.5 mb-2">
                  <span className="text-game-teal font-bold text-sm">{course.price}</span>
                  <span className="text-slate-400 text-[10px] line-through">{course.originalPrice}</span>
                </div>

                <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-500">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3 text-game-teal" />
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      <Star className="w-3 h-3 text-game-gold fill-game-gold" />
                      {course.rating}
                    </span>
                  </span>
                  <a
                    href={course.enrollLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="View landing page"
                    className="p-1 text-slate-400 hover:text-game-teal transition-colors shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        )}

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={handleCloseModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden relative z-10 max-h-[90vh] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
                <h2 className="text-xl font-bold text-slate-900">{editingCourse ? 'Edit Course' : 'Create New Course'}</h2>
                <button onClick={handleCloseModal} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><X className="w-5 h-5 text-slate-500" /></button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-8 overflow-y-auto">
                {/* Basic Info */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-game-teal font-bold text-sm uppercase tracking-wider">
                    <BookOpen className="w-4 h-4" />
                    Basic Information
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="label-text">Course Title</label>
                      <input 
                        type="text" 
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="input-field" placeholder="e.g. GATE 2027 Full Concept Batch" required 
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-text">Tagline / Short Description</label>
                      <textarea
                        value={formData.tagline}
                        onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                        className="input-field min-h-[80px]" placeholder="Briefly describe what this course offers..." required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-text">Display Order <span className="font-normal text-slate-400">(lower number shows first; leave blank for last)</span></label>
                      <input
                        type="number"
                        value={formData.order ?? ''}
                        onChange={(e) => setFormData({ ...formData, order: e.target.value === '' ? undefined : Number(e.target.value) })}
                        className="input-field"
                        placeholder="e.g. 1, 2, 3..."
                      />
                    </div>
                    <div>
                      <label className="label-text">Badge Tag</label>
                      <input 
                        type="text" 
                        value={formData.tag}
                        onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                        className="input-field" placeholder="e.g. PREMIUM BATCH" required 
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="label-text">Categories</label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 border border-slate-100 rounded-xl bg-slate-50/50">
                        {CATEGORY_OPTIONS.map((option) => (
                          <label
                            key={option}
                            className="flex items-center gap-2 text-sm text-slate-700 font-medium cursor-pointer select-none"
                          >
                            <input
                              type="checkbox"
                              checked={(formData.categories || []).includes(option)}
                              onChange={() => toggleCategory(option)}
                              className="w-4 h-4 rounded border-slate-300 text-game-teal focus:ring-game-teal"
                            />
                            {option}
                          </label>
                        ))}
                      </div>
                      {categoriesError && (
                        <p className="text-red-500 text-xs font-semibold mt-1.5">{categoriesError}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Pricing Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-game-teal font-bold text-sm uppercase tracking-wider">
                    <IndianRupee className="w-4 h-4" />
                    Pricing & Offers
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="label-text">Selling Price</label>
                      <input 
                        type="text" 
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="input-field" placeholder="e.g. Rs. 6,999" required 
                      />
                    </div>
                    <div>
                      <label className="label-text">Original Price</label>
                      <input 
                        type="text" 
                        value={formData.originalPrice}
                        onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                        className="input-field" placeholder="e.g. Rs. 13,999" required 
                      />
                    </div>
                    <div>
                      <label className="label-text">Discount (auto)</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={calcDiscount(formData.price, formData.originalPrice) || '—'}
                          readOnly
                          tabIndex={-1}
                          title="Calculated automatically from Selling Price and Original Price — matches the website."
                          className="input-field pl-10 bg-slate-50 text-slate-500 cursor-not-allowed font-bold"
                        />
                        <Percent className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">Auto-calculated from the two prices — same as the website.</p>
                    </div>
                  </div>
                </div>

                {/* Course Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-game-teal font-bold text-sm uppercase tracking-wider">
                    <Zap className="w-4 h-4" />
                    Course Details
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="label-text">Exams Covered</label>
                      <input 
                        type="text" 
                        value={formData.exam}
                        onChange={(e) => setFormData({ ...formData, exam: e.target.value })}
                        className="input-field" placeholder="e.g. GATE / ESE / PSUs / ISRO / BARC" required 
                      />
                    </div>
                    <div>
                      <label className="label-text">Engineering Branch</label>
                      <input 
                        type="text" 
                        value={formData.branch}
                        onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                        className="input-field" placeholder="e.g. Mechanical" required 
                      />
                    </div>
                    <div>
                      <label className="label-text">Duration</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          value={formData.duration}
                          onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                          className="input-field pl-10" placeholder="e.g. 12 Months" required 
                        />
                        <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                    <div>
                      <label className="label-text">Language</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          value={formData.language}
                          onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                          className="input-field pl-10" placeholder="e.g. Hinglish" required 
                        />
                        <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                    <div>
                      <label className="label-text">Mentorship Included?</label>
                      <select 
                        value={formData.mentorship}
                        onChange={(e) => setFormData({ ...formData, mentorship: e.target.value })}
                        className="input-field"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-text">Eligibility</label>
                      <input 
                        type="text" 
                        value={formData.eligibility}
                        onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                        className="input-field" placeholder="e.g. B.E. / B.Tech" required 
                      />
                    </div>
                    <div>
                      <label className="label-text">Course Rating</label>
                      <div className="relative">
                        <input 
                          type="number" 
                          step="0.1"
                          min="0"
                          max="5"
                          value={formData.rating}
                          onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                          className="input-field pl-10" required 
                        />
                        <Star className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                    <div>
                      <label className="label-text">Enrolled Students Count</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          value={formData.enrolledCount}
                          onChange={(e) => setFormData({ ...formData, enrolledCount: e.target.value })}
                          className="input-field pl-10" placeholder="e.g. 11.2k" required 
                        />
                        <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                    <div>
                      <label className="label-text">Current Live Students</label>
                      <div className="relative">
                        <input 
                          type="text" 
                          value={formData.liveCount}
                          onChange={(e) => setFormData({ ...formData, liveCount: e.target.value })}
                          className="input-field pl-10" placeholder="e.g. 350" required 
                        />
                        <Zap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Media & Features */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-game-teal font-bold text-sm uppercase tracking-wider">
                    <ImageIcon className="w-4 h-4" />
                    Media & Features
                  </div>
                  <div className="space-y-4">
                    <div>
                      <ImageUploadField
                        label="Course Banner"
                        value={formData.imageUrl}
                        onChange={(url) => setFormData({ ...formData, imageUrl: url })}
                        folder="courses"
                        hint="Recommended: 500 × 666 px (portrait)"
                        previewClassName="w-40 h-32"
                        renderPreview={(value) =>
                          isRelativeImagePath(value) ? (
                            <CourseImagePlaceholder title={formData.title} compact />
                          ) : (
                            <img src={value} alt="Course Banner" referrerPolicy="no-referrer" className="w-full h-full object-contain" />
                          )
                        }
                      />
                    </div>

                    <div>
                      <label className="label-text">Key Features (Press Enter)</label>
                      <div className="space-y-3">
                        <input 
                          type="text" 
                          value={featureInput}
                          onChange={(e) => setFeatureInput(e.target.value)}
                          onKeyDown={handleAddFeature}
                          className="input-field" 
                          placeholder="e.g. 300+ Live Classes"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {formData.features?.map((feature, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-2 p-2 px-3 bg-slate-50 border border-slate-100 rounded-xl">
                              <span className="text-sm text-slate-600 truncate">{feature}</span>
                              <button type="button" onClick={() => removeFeature(idx)} className="text-slate-400 hover:text-red-500"><X className="w-4 h-4" /></button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Enrollment Link */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-game-teal font-bold text-sm uppercase tracking-wider">
                    <LinkIcon className="w-4 h-4" />
                    Enrollment Link
                  </div>
                  <div>
                    <label className="label-text">Direct Enrollment / Landing Page URL</label>
                    <div className="relative">
                      <input 
                        type="url" 
                        value={formData.enrollLink}
                        onChange={(e) => setFormData({ ...formData, enrollLink: e.target.value })}
                        className="input-field pl-10" placeholder="https://courses.gameacademy.in/..." required 
                      />
                      <LinkIcon className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex gap-3 sticky bottom-0 bg-white pb-2">
                  <button type="button" onClick={handleCloseModal} className="btn-secondary flex-1 justify-center">Cancel</button>
                  <button type="submit" className="btn-primary flex-1 justify-center">{editingCourse ? 'Save Changes' : 'Publish Course'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
