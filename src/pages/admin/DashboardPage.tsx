import { Link } from 'react-router-dom'

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-bg-page">
      <header className="bg-bg-surface border-b border-border">
        <div className="max-w-2xl mx-auto px-5 py-3 flex items-center gap-4">
          <Link to="/vault" className="text-navy hover:underline text-[13px]">&larr; Vault</Link>
          <h1 className="text-[15px] font-semibold text-text-primary">Admin</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 py-6">
        <div className="grid gap-3">
          {[
            { to: '/admin/users', title: 'Users', desc: 'Manage users, reset credentials, change roles' },
            { to: '/admin/invites', title: 'Invites', desc: 'Create and manage invite links' },
            { to: '/admin/audit', title: 'Audit Log', desc: 'View admin action history' },
          ].map(item => (
            <Link
              key={item.to}
              to={item.to}
              className="bg-bg-surface border border-border rounded-xl p-4 hover:border-border-hover transition-[border-color] flex items-center justify-between no-underline"
            >
              <div>
                <h2 className="text-[14px] font-semibold text-text-primary">{item.title}</h2>
                <p className="text-[12px] text-text-muted mt-0.5">{item.desc}</p>
              </div>
              <span className="text-text-muted">&rarr;</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
