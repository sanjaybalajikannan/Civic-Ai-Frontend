import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

interface AuditLog {
  id: string
  userId: string
  action: string
  serviceCode: string | null
  reason: string | null
  createdAt: string
}

interface AuditPage {
  content: AuditLog[]
  totalElements: number
  totalPages: number
  number: number
}

const ACTION_COLORS: Record<string, string> = {
  SERVICE_CREATED:    'bg-green-100 text-green-700',
  SERVICE_UPDATED:    'bg-blue-100 text-blue-700',
  SERVICE_DEACTIVATED:'bg-orange-100 text-orange-700',
  AI_REJECTION:       'bg-red-100 text-red-700',
}

export default function Admin() {
  const [auditPage, setAuditPage] = useState<AuditPage | null>(null)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)

  useEffect(() => {
    api.get<AuditPage>(`/api/v1/admin/audit-logs?page=${page}`)
      .then(setAuditPage)
      .catch(e => setError(e.message))
  }, [page])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Admin — Audit Log</h1>
          <Link to="/dashboard" className="text-blue-600 hover:underline text-sm">← Dashboard</Link>
        </div>

        {error && <p className="text-red-600 mb-4">{error}</p>}

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Action</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Service</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Reason</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">When</th>
              </tr>
            </thead>
            <tbody>
              {auditPage?.content.map(log => (
                <tr key={log.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${ACTION_COLORS[log.action] ?? 'bg-gray-100 text-gray-700'}`}>
                      {log.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{log.serviceCode ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{log.reason ?? '—'}</td>
                  <td className="px-4 py-3 text-gray-400 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
              {auditPage?.content.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">No audit log entries.</td></tr>
              )}
            </tbody>
          </table>

          {auditPage && auditPage.totalPages > 1 && (
            <div className="flex justify-between items-center px-4 py-3 border-t">
              <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
                className="text-sm text-blue-600 hover:underline disabled:text-gray-300">← Previous</button>
              <span className="text-xs text-gray-500">Page {page + 1} of {auditPage.totalPages}</span>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= auditPage.totalPages - 1}
                className="text-sm text-blue-600 hover:underline disabled:text-gray-300">Next →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
