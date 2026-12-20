import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import Navbar from '../components/Navbar'

interface UserRecord {
  id: string
  email: string
  fullName: string | null
  state: string | null
  active: boolean
  roles: string[]
  createdAt: string
}

interface UserPage {
  content: UserRecord[]
  totalElements: number
  totalPages: number
  number: number
}

interface Application {
  id: string
  serviceCode: string
  serviceName: string
  status: string
  createdAt: string
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-[#F1F5F9] text-[#475569]',
  SUBMITTED: 'bg-[#EFF6FF] text-[#1D4ED8]',
  UNDER_REVIEW: 'bg-[#FFF7ED] text-[#C2410C]',
  APPROVED: 'bg-[#DCFCE7] text-[#15803D]',
  REJECTED: 'bg-[#FEE2E2] text-[#B91C1C]',
}

export default function UserManagement() {
  const navigate = useNavigate()
  const [page, setPage] = useState<UserPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentPage, setCurrentPage] = useState(0)
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null)
  const [userApps, setUserApps] = useState<Application[]>([])
  const [appsLoading, setAppsLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState('')

  useEffect(() => {
    loadUsers(currentPage)
  }, [currentPage])

  async function loadUsers(p: number) {
    setLoading(true)
    setError('')
    try {
      const data = await api.get<UserPage>(`/api/v1/admin/users?page=${p}&size=20`)
      setPage(data)
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        navigate('/dashboard')
        return
      }
      setError(err instanceof ApiError ? err.message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  async function openUser(user: UserRecord) {
    setSelectedUser(user)
    setAppsLoading(true)
    setUserApps([])
    try {
      const apps = await api.get<Application[]>(`/api/v1/admin/users/${user.id}/applications`)
      setUserApps(apps)
    } catch {
      setUserApps([])
    } finally {
      setAppsLoading(false)
    }
  }

  async function toggleActive(user: UserRecord) {
    setActionLoading(user.id)
    try {
      const path = user.active ? 'deactivate' : 'activate'
      await api.put(`/api/v1/admin/users/${user.id}/${path}`, {})
      await loadUsers(currentPage)
      if (selectedUser?.id === user.id) setSelectedUser(u => u ? { ...u, active: !u.active } : null)
    } catch {
      // silent
    } finally {
      setActionLoading('')
    }
  }

  const stats = page ? {
    total: page.totalElements,
    active: page.content.filter(u => u.active).length,
    admins: page.content.filter(u => u.roles.includes('ADMIN')).length,
  } : null

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />

      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <h1 className="text-xl font-bold">User Management</h1>
          <p className="text-blue-200 text-sm mt-0.5">View all registered users, their status and applications</p>
          {stats && (
            <div className="flex gap-4 mt-4">
              {[
                { label: 'Total Users', value: stats.total },
                { label: 'Active (this page)', value: stats.active },
                { label: 'Admins (this page)', value: stats.admins },
              ].map(s => (
                <div key={s.label} className="bg-white/10 rounded-xl px-4 py-2 text-center min-w-[90px]">
                  <div className="text-xl font-bold">{s.value}</div>
                  <div className="text-xs text-blue-200">{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 flex gap-6">
        {/* User list */}
        <div className={`${selectedUser ? 'hidden lg:block lg:flex-1' : 'flex-1'}`}>
          {error && (
            <div className="bg-[#FEE2E2] border border-[#FCA5A5] text-[#B91C1C] rounded-xl p-4 mb-4 text-sm">{error}</div>
          )}
          {loading ? (
            <div className="text-center py-16 text-[#475569]">Loading users…</div>
          ) : (
            <div className="bg-white dark:bg-[#111A2E] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] overflow-hidden shadow-sm">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#F8FAFC] dark:bg-[#0B1220] border-b border-[#E2E8F0] dark:border-[#22304A]">
                    <th className="text-left px-4 py-3 font-semibold text-[#475569] text-xs uppercase tracking-wide">User</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#475569] text-xs uppercase tracking-wide hidden sm:table-cell">State</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#475569] text-xs uppercase tracking-wide">Role</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#475569] text-xs uppercase tracking-wide">Status</th>
                    <th className="text-left px-4 py-3 font-semibold text-[#475569] text-xs uppercase tracking-wide">Joined</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {page?.content.map(user => (
                    <tr key={user.id}
                      className={`border-b border-[#E2E8F0] dark:border-[#22304A] hover:bg-[#F8FAFC] dark:hover:bg-[#0B1220] cursor-pointer transition-colors ${selectedUser?.id === user.id ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/20' : ''}`}
                      onClick={() => openUser(user)}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#0F172A] dark:text-[#E5EAF3]">{user.fullName || '—'}</div>
                        <div className="text-xs text-[#475569]">{user.email}</div>
                      </td>
                      <td className="px-4 py-3 text-[#475569] hidden sm:table-cell">{user.state || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          user.roles.includes('ADMIN') ? 'bg-[#EDE9FE] text-[#6D28D9]' : 'bg-[#F1F5F9] text-[#475569]'
                        }`}>
                          {user.roles[0] || 'CITIZEN'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          user.active ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'
                        }`}>
                          {user.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#475569]">
                        {new Date(user.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          disabled={actionLoading === user.id}
                          onClick={e => { e.stopPropagation(); toggleActive(user) }}
                          className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                            user.active
                              ? 'bg-[#FEE2E2] text-[#B91C1C] hover:bg-red-200'
                              : 'bg-[#DCFCE7] text-[#15803D] hover:bg-green-200'
                          } disabled:opacity-50`}>
                          {actionLoading === user.id ? '…' : user.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {page && page.totalPages > 1 && (
                <div className="flex justify-between items-center px-4 py-3 border-t border-[#E2E8F0] dark:border-[#22304A]">
                  <span className="text-xs text-[#475569]">
                    Page {page.number + 1} of {page.totalPages} · {page.totalElements} users
                  </span>
                  <div className="flex gap-2">
                    <button disabled={page.number === 0} onClick={() => setCurrentPage(p => p - 1)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#1D4ED8] disabled:opacity-40 transition-colors">
                      Previous
                    </button>
                    <button disabled={page.number >= page.totalPages - 1} onClick={() => setCurrentPage(p => p + 1)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#1D4ED8] disabled:opacity-40 transition-colors">
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User detail panel */}
        {selectedUser && (
          <div className="w-full lg:w-80 shrink-0">
            <div className="bg-white dark:bg-[#111A2E] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] p-4 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold">{selectedUser.fullName || selectedUser.email}</div>
                    <div className="text-blue-200 text-xs mt-0.5">{selectedUser.email}</div>
                  </div>
                  <button onClick={() => setSelectedUser(null)} className="text-blue-200 hover:text-white text-lg leading-none">×</button>
                </div>
                <div className="flex gap-2 mt-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${selectedUser.active ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#FEE2E2] text-[#B91C1C]'}`}>
                    {selectedUser.active ? 'Active' : 'Inactive'}
                  </span>
                  <span className="text-xs px-2 py-0.5 bg-white/20 rounded-full">
                    {selectedUser.roles[0] || 'CITIZEN'}
                  </span>
                </div>
              </div>

              <div className="p-4">
                <div className="text-xs text-[#475569] space-y-1 mb-4">
                  <div><span className="font-medium">State:</span> {selectedUser.state || '—'}</div>
                  <div><span className="font-medium">Joined:</span> {new Date(selectedUser.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                </div>

                <p className="text-xs font-semibold text-[#475569] uppercase tracking-wide mb-2">Applications</p>
                {appsLoading ? (
                  <div className="text-xs text-[#475569] text-center py-4">Loading…</div>
                ) : userApps.length === 0 ? (
                  <div className="text-xs text-[#475569] text-center py-4">No applications yet</div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {userApps.map(app => (
                      <div key={app.id} className="border border-[#E2E8F0] dark:border-[#22304A] rounded-xl p-3">
                        <div className="font-medium text-xs text-[#0F172A] dark:text-[#E5EAF3] leading-tight mb-1">{app.serviceName || app.serviceCode}</div>
                        <div className="flex justify-between items-center">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[app.status] || 'bg-[#F1F5F9] text-[#475569]'}`}>
                            {app.status}
                          </span>
                          <span className="text-xs text-[#475569]">{new Date(app.createdAt).toLocaleDateString('en-IN')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
