import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import Navbar from '../components/Navbar'

interface ProfileForm {
  age: string
  annualIncome: string
  occupation: string
  category: string
  disabilityStatus: boolean
  state: string
  studentStatus: boolean
}

const CATEGORIES = ['GENERAL', 'SC', 'ST', 'OBC']
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh'
]

const inputCls = 'w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1B3A6B] focus:border-transparent text-sm'

export default function Onboarding() {
  const navigate = useNavigate()
  const [form, setForm] = useState<ProfileForm>({
    age: '', annualIncome: '', occupation: '', category: 'GENERAL',
    disabilityStatus: false, state: '', studentStatus: false
  })
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadDone, setUploadDone] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleUpload() {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      await api.postForm('/api/v1/documents/upload', fd)
      setUploadDone(true)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        age: form.age ? parseInt(form.age, 10) : undefined,
        annualIncome: form.annualIncome ? parseInt(form.annualIncome, 10) : undefined,
        occupation: form.occupation || undefined,
        category: form.category || undefined,
        disabilityStatus: form.disabilityStatus,
        state: form.state || undefined,
        studentStatus: form.studentStatus
      }
      await api.put('/api/v1/profile/me', payload)
      navigate('/dashboard')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F6FB]">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1A1A2E]">Complete Your Profile</h1>
          <p className="text-gray-500 text-sm mt-1">
            This information is used to match you with government schemes. The more you fill in, the better the recommendations.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="font-semibold text-[#1A1A2E] mb-1 flex items-center gap-2">
            <span>📄</span> Auto-fill from document
          </h2>
          <p className="text-sm text-gray-500 mb-4">Upload a PDF or text document and we'll extract your profile details automatically.</p>
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-4">
            <div className="flex gap-3 items-center flex-wrap">
              <input type="file" accept=".pdf,.txt"
                className="text-sm text-gray-600 flex-1 min-w-0"
                onChange={e => { setFile(e.target.files?.[0] ?? null); setUploadDone(false) }} />
              <button type="button" onClick={handleUpload} disabled={!file || uploading}
                className="bg-[#1B3A6B] text-white px-4 py-2 rounded-xl text-sm hover:bg-blue-900 disabled:opacity-50 shrink-0">
                {uploading ? 'Uploading…' : 'Upload'}
              </button>
            </div>
            {uploadDone && (
              <p className="text-green-600 text-xs mt-2 flex items-center gap-1">
                <span>✓</span> Document uploaded successfully
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-semibold text-[#1A1A2E] mb-4 flex items-center gap-2">
            <span>👤</span> Your Details
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Age</label>
                <input type="number" min="0" max="120" placeholder="e.g. 28"
                  value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))}
                  className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Annual Income (₹)</label>
                <input type="number" min="0" placeholder="e.g. 240000"
                  value={form.annualIncome} onChange={e => setForm(f => ({ ...f, annualIncome: e.target.value }))}
                  className={inputCls} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Occupation</label>
              <input type="text" placeholder="e.g. Farmer, Student, Self-employed"
                value={form.occupation} onChange={e => setForm(f => ({ ...f, occupation: e.target.value }))}
                className={inputCls} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Category</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className={inputCls}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">State</label>
                <select value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                  className={inputCls}>
                  <option value="">Select state</option>
                  {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-6 pt-1">
              <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                <input type="checkbox" checked={form.disabilityStatus}
                  onChange={e => setForm(f => ({ ...f, disabilityStatus: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-[#1B3A6B] accent-[#1B3A6B]" />
                Person with disability
              </label>
              <label className="flex items-center gap-2.5 text-sm text-gray-700 cursor-pointer">
                <input type="checkbox" checked={form.studentStatus}
                  onChange={e => setForm(f => ({ ...f, studentStatus: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-[#1B3A6B] accent-[#1B3A6B]" />
                Currently a student
              </label>
            </div>

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <button type="submit" disabled={saving}
              className="w-full bg-[#FF6B00] text-white py-3 rounded-xl font-medium hover:bg-orange-700 disabled:opacity-50 transition-colors">
              {saving ? 'Saving…' : 'Save Profile & Continue'}
            </button>
            <button type="button" onClick={() => navigate('/dashboard')}
              className="w-full text-gray-500 text-sm py-1.5 hover:text-gray-700 transition-colors">
              Skip for now
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
