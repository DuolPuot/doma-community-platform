'use client'

import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import {
  HiAdjustments,
  HiBell,
  HiCheck,
  HiChevronDown,
  HiChevronLeft,
  HiChevronRight,
  HiCog,
  HiCollection,
  HiDocumentText,
  HiDotsHorizontal,
  HiGlobe,
  HiKey,
  HiMail,
  HiMenu,
  HiPlus,
  HiSearch,
  HiShieldCheck,
  HiTrash,
  HiUserGroup,
  HiX,
} from 'react-icons/hi'

type AdminUser = {
  id: number
  firstName: string
  lastName: string
  jobTitle: string
  email: string
  role: string
  username: string
  cmsAccess: boolean
  status: 'Active' | 'Invited' | 'Incomplete'
}

type UserDraft = Omit<AdminUser, 'id' | 'status'>
type DialogMode = 'create' | 'edit' | 'delete' | null
const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL || 'http://localhost:1337'

const settingsGroups = [
  {
    title: 'Global settings',
    items: [
      { label: 'Overview', href: 'application-infos', icon: HiDocumentText },
      { label: 'API Tokens', href: 'api-tokens?sort=name:ASC', icon: HiKey },
      { label: 'Internationalization', href: 'internationalization', icon: HiGlobe },
      { label: 'Media Library', href: 'media-library', icon: HiCollection },
      { label: 'Review Workflows', href: 'purchase-review-workflows', icon: HiCheck },
      { label: 'Single Sign-On', href: 'purchase-single-sign-on', icon: HiShieldCheck },
      { label: 'Transfer Tokens', href: 'transfer-tokens?sort=name:ASC', icon: HiKey },
      { label: 'Webhooks', href: 'webhooks', icon: HiAdjustments },
    ],
  },
  {
    title: 'Administration panel',
    items: [
      { label: 'Roles', href: 'roles', icon: HiShieldCheck },
      { label: 'Users', href: 'users', icon: HiUserGroup },
      { label: 'Audit Logs', href: 'purchase-audit-logs', icon: HiDocumentText },
    ],
  },
  {
    title: 'Email plugin',
    items: [{ label: 'Configuration', href: 'email', icon: HiMail }],
  },
  {
    title: 'Users & Permissions',
    items: [
      { label: 'Roles', href: 'users-permissions/roles', icon: HiShieldCheck },
      { label: 'Providers', href: 'users-permissions/providers', icon: HiGlobe },
      { label: 'Email templates', href: 'users-permissions/email-templates', icon: HiMail },
      { label: 'Advanced settings', href: 'users-permissions/advanced-settings', icon: HiCog },
    ],
  },
]

const emptyDraft: UserDraft = {
  firstName: '',
  lastName: '',
  jobTitle: '',
  email: '',
  role: 'Editor',
  username: '',
  cmsAccess: false,
}

function initials(user: AdminUser) {
  return `${user.firstName[0] || ''}${user.lastName[0] || ''}`.toUpperCase()
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [roleFilter, setRoleFilter] = useState('All roles')
  const [sortAscending, setSortAscending] = useState(true)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [cmsAccess, setCmsAccess] = useState(false)
  const [dialog, setDialog] = useState<DialogMode>(null)
  const [activeUserId, setActiveUserId] = useState<number | null>(null)
  const [draft, setDraft] = useState<UserDraft>(emptyDraft)
  const [websitePassword, setWebsitePassword] = useState('')
  const [websitePasswordConfirmation, setWebsitePasswordConfirmation] = useState('')
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let active = true

    async function loadUsers() {
      try {
        const session = await fetch('/api/auth/session', { cache: 'no-store' })
        if (!session.ok) {
          window.location.assign('/login')
          return
        }
        const sessionResult = await session.json()
        if (sessionResult.user.role?.type !== 'doma-demo-api-admin') {
          window.location.assign('/dashboard')
          return
        }
        if (active) setCmsAccess(sessionResult.user.cmsAccess === true)

        const response = await fetch('/api/admin/users', { cache: 'no-store' })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Users could not be loaded.')
        if (active) setUsers(result.users || [])
      } catch (error) {
        if (active) setNotice(error instanceof Error ? error.message : 'Users could not be loaded.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadUsers()
    return () => { active = false }
  }, [])

  const activeUser = users.find((user) => user.id === activeUserId) ?? null
  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    return users
      .filter((user) => {
        const matchesSearch = !term || [
          user.firstName,
          user.lastName,
          user.email,
          user.username,
          user.role,
        ].some((value) => value.toLowerCase().includes(term))
        const matchesStatus = statusFilter === 'All statuses' || user.status === statusFilter
        const matchesRole = roleFilter === 'All roles' || user.role === roleFilter
        return matchesSearch && matchesStatus && matchesRole
      })
      .sort((a, b) => {
        const comparison = a.firstName.localeCompare(b.firstName)
        return sortAscending ? comparison : -comparison
      })
  }, [users, search, statusFilter, roleFilter, sortAscending])

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const visibleUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize)
  const activeCount = users.filter((user) => user.status === 'Active').length
  const cmsAccessCount = users.filter((user) => user.cmsAccess).length

  useEffect(() => {
    if (dialog !== 'edit') {
      setWebsitePassword('')
      setWebsitePasswordConfirmation('')
    }
  }, [dialog])

  function openInvite() {
    setActiveUserId(null)
    setDraft(emptyDraft)
    setDialog('create')
  }

  function openEdit(user: AdminUser) {
    setActiveUserId(user.id)
    setWebsitePassword('')
    setWebsitePasswordConfirmation('')
    setDraft({
      firstName: user.firstName,
      lastName: user.lastName,
      jobTitle: user.jobTitle,
      email: user.email,
      role: user.role,
      username: user.username,
      cmsAccess: user.cmsAccess,
    })
    setOpenMenuId(null)
    setDialog('edit')
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setNotice('')

    try {
      const response = await fetch('/api/admin/users', {
        method: dialog === 'edit' ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dialog === 'edit'
          ? {
              id: activeUserId,
              ...draft,
              ...(websitePassword || websitePasswordConfirmation
                ? { websitePassword, websitePasswordConfirmation }
                : {}),
            }
          : draft),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The user could not be saved.')

      if (dialog === 'edit') {
        setUsers((current) => current.map((user) =>
          user.id === activeUserId ? result.user : user,
        ))
        setNotice(result.auditWarning || (
          result.passwordUpdated
            ? 'User details and website password updated.'
            : 'User details updated.'
        ))
      } else {
        setUsers((current) => [result.user, ...current])
        setPage(1)
        const warnings = [result.inviteWarning, result.auditWarning].filter(Boolean).join(' ')
        setNotice(warnings || `Doma account created for ${draft.email}. A password-setup email was sent.`)
      }
      setDialog(null)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The user could not be saved.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    if (activeUserId === null) return
    setIsSaving(true)
    setNotice('')
    try {
      const response = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: activeUserId }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The user could not be removed.')
      setUsers((current) => current.filter((user) => user.id !== activeUserId))
      setDialog(null)
      setOpenMenuId(null)
      setNotice(result.auditWarning || 'User removed.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'The user could not be removed.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-[#20213a]">
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#e9eaf2] bg-white/95 px-4 backdrop-blur-md sm:px-7">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#5b5e78] hover:bg-[#f4f3fc] lg:hidden"
            aria-label={mobileNavOpen ? 'Close settings menu' : 'Open settings menu'}
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? <HiX className="h-5 w-5" /> : <HiMenu className="h-5 w-5" />}
          </button>
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7558e8] to-[#a276fa] text-sm font-black text-white shadow-[0_5px_14px_rgba(117,88,232,.25)]">D</span>
            <span className="hidden text-[15px] font-extrabold tracking-[-.03em] text-[#252641] sm:block">Doma<span className="ml-1 font-medium text-[#9293a7]">Studio</span></span>
          </Link>
          <span className="mx-1 hidden h-6 w-px bg-[#ececf2] sm:block" />
          <span className="hidden text-sm font-semibold text-[#85869d] sm:block">Settings</span>
        </div>
        <div className="flex items-center gap-2.5">
          {cmsAccess && <a href={`${CMS_URL}/admin`} target="_blank" rel="noreferrer" className="hidden rounded-xl border border-[#e9eaf2] px-3.5 py-2 text-xs font-bold text-[#656780] transition hover:border-[#d8d1fa] hover:bg-[#f8f6ff] sm:block">
            Open CMS
          </a>}
          <button type="button" aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-xl text-[#74768e] transition hover:bg-[#f5f4fa]">
            <HiBell className="h-[18px] w-[18px]" />
            <span className="absolute right-[9px] top-[8px] h-1.5 w-1.5 rounded-full bg-[#f48a70] ring-2 ring-white" />
          </button>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1eaff] text-xs font-extrabold text-[#7959dc] ring-2 ring-white">DP</div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1480px]">
        {mobileNavOpen && (
          <button
            type="button"
            aria-label="Close settings menu"
            className="fixed inset-0 z-10 bg-[#18182e]/35 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        )}
        <aside className={`fixed bottom-0 left-0 top-[68px] z-20 w-[284px] overflow-y-auto border-r border-[#e9eaf2] bg-white px-4 pb-8 pt-5 transition-transform lg:sticky lg:top-[68px] lg:h-[calc(100vh-68px)] lg:translate-x-0 ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <Link href="/dashboard" className="mb-5 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#666880] transition hover:bg-[#f7f6fc]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f5f4fa] text-[#7b7c94]"><HiChevronLeft className="h-4 w-4" /></span>
            Back to workspace
          </Link>
          <p className="mb-3 px-3 text-[10px] font-extrabold uppercase tracking-[.15em] text-[#a3a4b5]">Workspace settings</p>
          <nav aria-label="Settings navigation" className="space-y-5">
            {settingsGroups.map((group) => {
              const items = group.items.filter((item) => cmsAccess || item.href === 'users')
              if (!items.length) return null
              return (
              <section key={group.title}>
                <h2 className="mb-1.5 px-3 text-[10px] font-extrabold uppercase tracking-[.12em] text-[#a3a4b5]">{group.title}</h2>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    const Icon = item.icon
                    const isCurrent = item.href === 'users'
                    const href = isCurrent
                      ? '/admin/settings/users?pageSize=10&page=1&sort=firstname'
                      : `${CMS_URL}/admin/settings/${item.href}`
                    return (
                      <Link
                        key={`${group.title}-${item.label}`}
                        href={href}
                        onClick={() => setMobileNavOpen(false)}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`group flex items-center gap-3 rounded-[10px] px-3 py-[9px] text-[12px] font-semibold transition ${isCurrent ? 'bg-[#f1edff] text-[#7558dc] shadow-[inset_2px_0_0_#8062ec]' : 'text-[#6f7189] hover:bg-[#f7f6fb] hover:text-[#333550]'}`}
                      >
                        <Icon className={`h-[16px] w-[16px] shrink-0 ${isCurrent ? 'text-[#8062ec]' : 'text-[#a1a2b3] group-hover:text-[#777990]'}`} />
                        {item.label}
                        {isCurrent && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#8568ec]" />}
                      </Link>
                    )
                  })}
                </div>
              </section>
              )
            })}
          </nav>
          {cmsAccess && <div className="mt-7 rounded-2xl border border-[#eeeaf9] bg-gradient-to-br from-[#faf8ff] to-[#f5f0ff] p-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#8062ec] shadow-sm"><HiShieldCheck className="h-4 w-4" /></div>
            <p className="mt-3 text-xs font-extrabold text-[#39364f]">Your workspace, secure</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#85839c]">Review team access and keep your community in safe hands.</p>
            <a href={`${CMS_URL}/admin/settings/roles`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#795cdb] hover:text-[#5f43c0]">Manage roles <HiChevronRight className="h-3 w-3" /></a>
          </div>}
        </aside>

        <main className="min-w-0 flex-1 px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-[1100px]">
            <div className="mb-6 flex items-center gap-2 text-[11px] font-semibold text-[#a0a1b1]">
              <span>Administration panel</span>
              <HiChevronRight className="h-3 w-3" />
              <span className="text-[#686a83]">Users</span>
            </div>

            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#f0ecff] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[.11em] text-[#795bdb]">
                  <HiUserGroup className="h-3.5 w-3.5" /> Administration
                </div>
                <h1 className="text-[30px] font-extrabold tracking-[-.045em] text-[#252641] sm:text-[36px]">Users</h1>
                <p className="mt-1 text-[13px] leading-relaxed text-[#85869a]">Everyone with access to your Doma admin workspace.</p>
              </div>
              <button type="button" onClick={openInvite} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#7659df] px-5 text-[12px] font-bold text-white shadow-[0_7px_18px_rgba(118,89,223,.22)] transition hover:-translate-y-0.5 hover:bg-[#684bd0] hover:shadow-[0_10px_22px_rgba(118,89,223,.28)] active:translate-y-0">
                <HiPlus className="h-4 w-4" /> Create user
              </button>
            </div>

            <section aria-label="User summary" className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <article className="flex items-center gap-3.5 rounded-2xl border border-[#ececf3] bg-white p-4 shadow-[0_3px_14px_rgba(40,39,75,.025)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f1edff] text-[#7b5ce1]"><HiUserGroup className="h-[19px] w-[19px]" /></span>
                <div><p className="text-[11px] font-semibold text-[#9394a6]">Total members</p><p className="mt-0.5 text-xl font-extrabold tracking-tight text-[#292a45]">{users.length}</p></div>
                <span className="ml-auto rounded-full bg-[#f7f6fc] px-2 py-1 text-[9px] font-bold text-[#8f90a5]">TEAM</span>
              </article>
              <article className="flex items-center gap-3.5 rounded-2xl border border-[#ececf3] bg-white p-4 shadow-[0_3px_14px_rgba(40,39,75,.025)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf8f1] text-[#35a576]"><HiCheck className="h-[19px] w-[19px]" /></span>
                <div><p className="text-[11px] font-semibold text-[#9394a6]">Active users</p><p className="mt-0.5 text-xl font-extrabold tracking-tight text-[#292a45]">{activeCount}</p></div>
                <span className="ml-auto flex items-center gap-1 rounded-full bg-[#eaf8f1] px-2 py-1 text-[9px] font-bold text-[#32956a]"><i className="h-1.5 w-1.5 rounded-full bg-[#43b681]" /> LIVE</span>
              </article>
              <article className="flex items-center gap-3.5 rounded-2xl border border-[#ececf3] bg-white p-4 shadow-[0_3px_14px_rgba(40,39,75,.025)]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff4e8] text-[#e39746]"><HiMail className="h-[18px] w-[18px]" /></span>
                <div><p className="text-[11px] font-semibold text-[#9394a6]">CMS access granted</p><p className="mt-0.5 text-xl font-extrabold tracking-tight text-[#292a45]">{cmsAccessCount}</p></div>
                <span className="ml-auto rounded-full bg-[#eaf8f1] px-2 py-1 text-[9px] font-bold text-[#32956a]">CMS</span>
              </article>
            </section>

            <section className="mt-6 overflow-hidden rounded-2xl border border-[#e9eaf1] bg-white shadow-[0_8px_28px_rgba(37,36,72,.035)]">
              <div className="flex flex-col gap-3 border-b border-[#efeff4] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <h2 className="text-[13px] font-extrabold text-[#30314c]">All users <span className="ml-1 rounded-md bg-[#f3f2f8] px-1.5 py-0.5 text-[10px] font-bold text-[#8d8ea2]">{filteredUsers.length}</span></h2>
                  <p className="mt-1 text-[10px] text-[#a0a1b1]">Manage who can access your workspace</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="relative min-w-[190px] flex-1 sm:flex-none">
                    <HiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a2a3b3]" />
                    <input
                      type="search"
                      value={search}
                      onChange={(event) => { setSearch(event.target.value); setPage(1) }}
                      placeholder="Search users..."
                      aria-label="Search users"
                      className="h-9 w-full rounded-lg border border-[#e9eaf1] bg-[#fdfdfe] pl-9 pr-3 text-[11px] font-medium text-[#41425c] outline-none transition placeholder:text-[#b2b3c0] focus:border-[#b6a7ef] focus:ring-2 focus:ring-[#8c70ec]/10 sm:w-[205px]"
                    />
                  </label>
                  <label className="relative">
                    <HiAdjustments className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9091a6]" />
                    <select aria-label="Filter by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }} className="h-9 appearance-none rounded-lg border border-[#e9eaf1] bg-white pl-8 pr-7 text-[10px] font-bold text-[#6e7087] outline-none hover:bg-[#faf9fd] focus:border-[#b6a7ef]">
                      <option>All statuses</option><option>Active</option><option>Invited</option><option>Incomplete</option>
                    </select>
                    <HiChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#a2a3b3]" />
                  </label>
                  <label className="relative">
                    <select aria-label="Filter by role" value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(1) }} className="h-9 appearance-none rounded-lg border border-[#e9eaf1] bg-white pl-3 pr-7 text-[10px] font-bold text-[#6e7087] outline-none hover:bg-[#faf9fd] focus:border-[#b6a7ef]">
                      <option>All roles</option><option>Super Admin</option><option>Editor</option><option>Author</option>
                    </select>
                    <HiChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#a2a3b3]" />
                  </label>
                </div>
              </div>

              {notice && (
                <div role="status" className="flex items-center justify-between border-b border-[#dcefe5] bg-[#f1fbf5] px-5 py-2.5 text-[11px] font-semibold text-[#348661]">
                  <span className="flex items-center gap-2"><HiCheck className="h-4 w-4" />{notice}</span>
                  <button type="button" aria-label="Dismiss notification" onClick={() => setNotice('')} className="rounded p-1 hover:bg-[#e2f5ea]"><HiX className="h-3.5 w-3.5" /></button>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#fbfbfd]">
                      <th scope="col" className="px-5 py-3.5">
                        <button type="button" onClick={() => setSortAscending((value) => !value)} className="inline-flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[.09em] text-[#9798aa] transition hover:text-[#6f61bf]">
                          User <span className="text-[8px] text-[#b0b1bf]">{sortAscending ? 'A-Z' : 'Z-A'}</span>
                        </button>
                      </th>
                      <th scope="col" className="px-4 py-3.5 text-[9px] font-extrabold uppercase tracking-[.09em] text-[#9798aa]">Role</th>
                      <th scope="col" className="px-4 py-3.5 text-[9px] font-extrabold uppercase tracking-[.09em] text-[#9798aa]">Username</th>
                      <th scope="col" className="px-4 py-3.5 text-[9px] font-extrabold uppercase tracking-[.09em] text-[#9798aa]">CMS access</th>
                      <th scope="col" className="px-4 py-3.5 text-[9px] font-extrabold uppercase tracking-[.09em] text-[#9798aa]">Status</th>
                      <th scope="col" className="px-4 py-3.5 text-[9px] font-extrabold uppercase tracking-[.09em] text-[#9798aa]">Added</th>
                      <th scope="col" className="px-4 py-3.5 text-right text-[9px] font-extrabold uppercase tracking-[.09em] text-[#9798aa]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f0f5]">
                    {visibleUsers.map((user, index) => (
                      <tr key={user.id} className="group transition-colors hover:bg-[#fcfbff]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${index % 2 === 0 ? 'bg-[#eee9ff] text-[#7758db]' : 'bg-[#e9f5ff] text-[#438bc2]'}`}>{initials(user)}</span>
                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-extrabold text-[#393a54]">{user.firstName} {user.lastName}</p>
                              <p className="mt-0.5 truncate text-[10px] text-[#9697a9]">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-bold ${user.role === 'Super Admin' ? 'bg-[#f1edff] text-[#765bd4]' : 'bg-[#f2f4f8] text-[#73758c]'}`}>
                            {user.role === 'Super Admin' && <HiShieldCheck className="h-3 w-3" />}{user.role}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-[10px] font-medium text-[#a2a3b2]">{user.username || '-'}</td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold ${user.cmsAccess ? 'bg-[#eaf8f1] text-[#32956a]' : 'bg-[#f2f4f8] text-[#73758c]'}`}>
                            {user.cmsAccess ? 'Granted' : 'Not granted'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${user.status === 'Active' ? 'text-[#39966e]' : 'text-[#c68437]'}`}>
                            <i className={`h-1.5 w-1.5 rounded-full ${user.status === 'Active' ? 'bg-[#49b985]' : 'bg-[#e9aa56]'}`} />{user.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-[10px] font-medium text-[#9a9bad]">{user.id === 1 ? 'May 18, 2024' : 'Just now'}</td>
                        <td className="px-4 py-4 text-right">
                          <div className="relative inline-block">
                            <button type="button" aria-label={`Actions for ${user.firstName} ${user.lastName}`} aria-expanded={openMenuId === user.id} onClick={() => setOpenMenuId(openMenuId === user.id ? null : user.id)} className="flex h-8 w-8 items-center justify-center rounded-lg text-[#a1a2b3] transition hover:bg-[#f2effb] hover:text-[#7558dc]">
                              <HiDotsHorizontal className="h-[17px] w-[17px]" />
                            </button>
                            {openMenuId === user.id && (
                              <div className="absolute right-0 top-9 z-20 w-36 rounded-xl border border-[#ececf2] bg-white p-1.5 text-left shadow-[0_10px_30px_rgba(30,28,63,.12)]">
                                <button type="button" onClick={() => openEdit(user)} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[10px] font-bold text-[#5d5f78] hover:bg-[#f7f5ff] hover:text-[#7558dc]"><HiCog className="h-3.5 w-3.5" /> Edit user</button>
                                <button type="button" onClick={() => { setActiveUserId(user.id); setOpenMenuId(null); setDialog('delete') }} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[10px] font-bold text-[#c36b68] hover:bg-[#fff3f2]"><HiTrash className="h-3.5 w-3.5" /> Remove user</button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {isLoading ? (
                      <tr>
                        <td colSpan={7} className="px-5 py-16 text-center text-[11px] font-semibold text-[#999aab]">Loading users…</td>
                      </tr>
                    ) : visibleUsers.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-5 py-16 text-center">
                          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f5f2ff] text-[#8568e6]"><HiSearch className="h-5 w-5" /></span>
                          <p className="mt-3 text-sm font-bold text-[#4a4b65]">No users found</p>
                          <p className="mt-1 text-[11px] text-[#999aab]">Try a different search or update your filters.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#efeff4] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <label className="flex items-center gap-2 text-[10px] font-semibold text-[#999aab]">
                  Rows per page
                  <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1) }} className="h-8 rounded-lg border border-[#e9eaf1] bg-white px-2 text-[10px] font-bold text-[#686a82] outline-none focus:border-[#b6a7ef]">
                    <option value={10}>10</option><option value={20}>20</option><option value={50}>50</option>
                  </select>
                  <span className="ml-1">Showing {filteredUsers.length === 0 ? 0 : (page - 1) * pageSize + 1}-{Math.min(page * pageSize, filteredUsers.length)} of {filteredUsers.length}</span>
                </label>
                <div className="flex items-center gap-1 self-end sm:self-auto">
                  <button type="button" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} aria-label="Go to previous page" className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e9eaf1] text-[#83849a] transition hover:bg-[#f7f5ff] disabled:cursor-not-allowed disabled:opacity-40"><HiChevronLeft className="h-4 w-4" /></button>
                  <span className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#f1edff] px-2 text-[10px] font-extrabold text-[#7659d8]">{page}</span>
                  <span className="px-0.5 text-[10px] text-[#adaebc]">of</span>
                  <span className="flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[10px] font-bold text-[#777990]">{totalPages}</span>
                  <button type="button" disabled={page >= totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} aria-label="Go to next page" className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e9eaf1] text-[#83849a] transition hover:bg-[#f7f5ff] disabled:cursor-not-allowed disabled:opacity-40"><HiChevronRight className="h-4 w-4" /></button>
                </div>
              </div>
            </section>

            {cmsAccess && <p className="mt-5 text-center text-[10px] text-[#b0b1bf]">Need to adjust permissions? <a href={`${CMS_URL}/admin/settings/roles`} target="_blank" rel="noreferrer" className="font-bold text-[#8063dc] hover:underline">Manage roles</a></p>}
          </div>
        </main>
      </div>

      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#211e3c]/40 p-4 backdrop-blur-[3px]" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="user-dialog-title" className="max-h-[90vh] w-full max-w-[440px] overflow-y-auto rounded-2xl border border-white/60 bg-white shadow-[0_24px_80px_rgba(28,24,61,.25)]">
            <div className="flex items-start justify-between border-b border-[#f0eff5] px-6 py-5">
              <div>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f1edff] text-[#795cdb]"><HiUserGroup className="h-4 w-4" /></span>
                <h2 id="user-dialog-title" className="mt-3 text-lg font-extrabold tracking-tight text-[#30314b]">{dialog === 'create' ? 'Create a Doma account' : dialog === 'edit' ? 'Edit user' : 'Remove user?'}</h2>
                <p className="mt-1 text-[11px] leading-relaxed text-[#9293a6]">{dialog === 'create' ? 'Create a Doma Community account and email a password-setup link.' : dialog === 'edit' ? "Update this member's profile, role or CMS access." : `This will remove ${activeUser?.firstName ?? 'this user'} from your workspace.`}</p>
              </div>
              <button type="button" aria-label="Close dialog" onClick={() => setDialog(null)} className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9b9cad] hover:bg-[#f5f4f9] hover:text-[#55566e]"><HiX className="h-4 w-4" /></button>
            </div>
            {dialog === 'delete' ? (
              <div className="flex justify-end gap-2 px-6 py-5">
                <button type="button" onClick={() => setDialog(null)} className="h-9 rounded-lg border border-[#e9eaf1] px-4 text-[11px] font-bold text-[#73758c] hover:bg-[#f8f8fb]">Keep user</button>
                <button type="button" disabled={isSaving} onClick={handleDelete} className="h-9 rounded-lg bg-[#d76568] px-4 text-[11px] font-bold text-white transition hover:bg-[#c9565a] disabled:cursor-not-allowed disabled:opacity-60">{isSaving ? 'Removing…' : 'Remove user'}</button>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-4 px-6 py-5">
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-[10px] font-bold text-[#686a82]">First name
                    <input required autoFocus value={draft.firstName} onChange={(event) => setDraft({ ...draft, firstName: event.target.value })} placeholder="e.g. Alex" className="mt-1.5 h-10 w-full rounded-lg border border-[#e9eaf1] px-3 text-[11px] font-medium text-[#3d3e58] outline-none placeholder:text-[#b5b6c2] focus:border-[#aa98ec] focus:ring-2 focus:ring-[#8c70ec]/10" />
                  </label>
                  <label className="block text-[10px] font-bold text-[#686a82]">Last name
                    <input required value={draft.lastName} onChange={(event) => setDraft({ ...draft, lastName: event.target.value })} placeholder="e.g. Smith" className="mt-1.5 h-10 w-full rounded-lg border border-[#e9eaf1] px-3 text-[11px] font-medium text-[#3d3e58] outline-none placeholder:text-[#b5b6c2] focus:border-[#aa98ec] focus:ring-2 focus:ring-[#8c70ec]/10" />
                  </label>
                </div>
                <label className="block text-[10px] font-bold text-[#686a82]">Email address
                  <input required type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} placeholder="name@example.com" className="mt-1.5 h-10 w-full rounded-lg border border-[#e9eaf1] px-3 text-[11px] font-medium text-[#3d3e58] outline-none placeholder:text-[#b5b6c2] focus:border-[#aa98ec] focus:ring-2 focus:ring-[#8c70ec]/10" />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-[10px] font-bold text-[#686a82]">Role
                    <select value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })} className="mt-1.5 h-10 w-full rounded-lg border border-[#e9eaf1] bg-white px-3 text-[11px] font-semibold text-[#5a5c75] outline-none focus:border-[#aa98ec]">
                      <option>Editor</option><option>Author</option><option>Super Admin</option>
                    </select>
                  </label>
                  <label className="block text-[10px] font-bold text-[#686a82]">Username <span className="font-medium text-[#a6a7b5]">(optional)</span>
                    <input value={draft.username} onChange={(event) => setDraft({ ...draft, username: event.target.value })} placeholder="username" className="mt-1.5 h-10 w-full rounded-lg border border-[#e9eaf1] px-3 text-[11px] font-medium text-[#3d3e58] outline-none placeholder:text-[#b5b6c2] focus:border-[#aa98ec]" />
                  </label>
                </div>
                <label className="block text-[10px] font-bold text-[#686a82]">Job title <span className="font-medium text-[#a6a7b5]">(optional)</span>
                  <input maxLength={120} value={draft.jobTitle} onChange={(event) => setDraft({ ...draft, jobTitle: event.target.value })} placeholder="e.g. Community coordinator" className="mt-1.5 h-10 w-full rounded-lg border border-[#e9eaf1] px-3 text-[11px] font-medium text-[#3d3e58] outline-none placeholder:text-[#b5b6c2] focus:border-[#aa98ec]" />
                </label>
                <label className="flex items-start gap-2 rounded-xl border border-[#eeeaf9] bg-[#faf8ff] p-3 text-[10px] leading-relaxed text-[#686a82]">
                  <input type="checkbox" checked={draft.cmsAccess} onChange={(event) => setDraft({ ...draft, cmsAccess: event.target.checked })} className="mt-0.5 accent-[#7659df]" />
                  <span><strong>Grant Strapi CMS access.</strong> The person must also have a Strapi Admin account with this same email; this permission gates CMS sign-in and API access.</span>
                </label>
                {dialog === 'edit' && (
                  <div className="space-y-3 rounded-xl border border-[#eeeaf9] bg-[#faf8ff] p-3">
                    <p className="text-[10px] leading-relaxed text-[#686a82]">
                      Set a new website password. This does not change the separate Strapi Admin password. Leave both fields blank to keep the current website password.
                    </p>
                    <label className="block text-[10px] font-bold text-[#686a82]">New website password
                      <input
                        type="password"
                        autoComplete="new-password"
                        minLength={12}
                        maxLength={1024}
                        value={websitePassword}
                        onChange={(event) => setWebsitePassword(event.target.value)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-[#e9eaf1] bg-white px-3 text-[11px] font-medium text-[#3d3e58] outline-none focus:border-[#aa98ec] focus:ring-2 focus:ring-[#8c70ec]/10"
                      />
                    </label>
                    <label className="block text-[10px] font-bold text-[#686a82]">Confirm website password
                      <input
                        type="password"
                        autoComplete="new-password"
                        minLength={12}
                        maxLength={1024}
                        required={websitePassword.length > 0}
                        value={websitePasswordConfirmation}
                        onChange={(event) => setWebsitePasswordConfirmation(event.target.value)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-[#e9eaf1] bg-white px-3 text-[11px] font-medium text-[#3d3e58] outline-none focus:border-[#aa98ec] focus:ring-2 focus:ring-[#8c70ec]/10"
                      />
                    </label>
                  </div>
                )}
                <div className="flex justify-end gap-2 border-t border-[#f0eff5] pt-4">
                  <button type="button" onClick={() => setDialog(null)} className="h-9 rounded-lg border border-[#e9eaf1] px-4 text-[11px] font-bold text-[#73758c] hover:bg-[#f8f8fb]">Cancel</button>
                  <button type="submit" disabled={isSaving} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#7659df] px-4 text-[11px] font-bold text-white shadow-[0_4px_12px_rgba(118,89,223,.18)] transition hover:bg-[#684bd0] disabled:cursor-not-allowed disabled:opacity-60">{isSaving ? 'Saving…' : dialog === 'create' ? <><HiMail className="h-3.5 w-3.5" /> Create &amp; email</> : 'Save changes'}</button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
