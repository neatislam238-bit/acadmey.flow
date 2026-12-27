import { useState } from 'react';
import { Plus, Pencil, Archive, ArchiveRestore, MapPin, Phone, Building2, Search } from 'lucide-react';
import { Button, Card, CardHeader, EmptyState, Input, TableWrap, Td, Th } from '../components/ui';
import { DeleteConfirmDialog } from '../components/DeleteConfirmDialog';
import { PageHeader } from '../components/Sidebar';
import { useApp } from '../store/AppContext';
import type { Branch } from '../types';

function BranchFormModal({ existing, onClose }: { existing?: Branch; onClose: (saved: boolean) => void }) {
  const { addBranch, editBranch, branches } = useApp();
  const [form, setForm] = useState({
    name: existing?.name ?? '',
    address: existing?.address ?? '',
    phone: existing?.phone ?? '',
  });
  const [errors, setErrors] = useState<Partial<Record<'name' | 'phone', string>>>({});
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');

  const submit = async () => {
    setSaveError('');
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = 'Branch name is required.';
    else if (form.name.trim().length > 80) e.name = 'Branch name must be 80 characters or fewer.';
    else if (branches.some((b) => b.name.toLowerCase() === form.name.trim().toLowerCase() && b.id !== existing?.id))
      e.name = 'Another branch already uses this name.';
    if (form.phone.trim() && !/^[\d\s()+-]+$/.test(form.phone.trim())) e.phone = 'Enter a valid phone number.';
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;

    setBusy(true);
    try {
      if (existing) {
        await editBranch(existing.id, {
          name: form.name.trim(),
          address: form.address.trim() || null,
          phone: form.phone.trim() || null,
        });
      } else {
        await addBranch({ name: form.name.trim(), address: form.address.trim(), phone: form.phone.trim() });
      }
      onClose(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save the branch.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50" onClick={() => onClose(false)} />
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{existing ? 'Edit Branch' : 'Add Branch'}</h2>
        </div>
        <div className="overflow-y-auto px-6 py-5">
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Branch Name <span className="text-red-500">*</span></label>
              <Input value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="e.g. North Campus" />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Address</label>
              <Input value={form.address} onChange={(v) => setForm({ ...form, address: v })} placeholder="Street, city" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
              <Input value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} placeholder="+1 (555) 000-0000" />
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
            </div>
          </div>
          {saveError && <p className="mt-3 text-xs text-red-600">{saveError}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => onClose(false)}>Cancel</Button>
            <Button onClick={() => void submit()} disabled={busy}>{busy ? 'Saving…' : existing ? 'Save Changes' : 'Add Branch'}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BranchesPage() {
  const { branches, archiveBranch, loading } = useApp();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<{ kind: 'add' } | { kind: 'edit'; branch: Branch } | { kind: 'archive'; branch: Branch } | null>(null);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const activeBranches = branches.filter((b) => !b.archived);
  const archivedBranches = branches.filter((b) => b.archived);
  const q = search.trim().toLowerCase();
  const visible = (list: Branch[]) =>
    list.filter((b) => !q || `${b.name} ${b.address} ${b.phone}`.toLowerCase().includes(q));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Branch Management"
        subtitle="Campus locations within your academy. Operational data is isolated per branch."
        action={
          <Button onClick={() => setModal({ kind: 'add' })}>
            <Plus className="h-4 w-4" /> Add Branch
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Active Branches"
          subtitle={`${activeBranches.length} active`}
          action={
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search branches..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          }
        />
        {loading ? (
          <EmptyState title="Loading branches…" />
        ) : visible(activeBranches).length === 0 ? (
          <EmptyState
            title="No branches found"
            description={q ? 'Try a different search term.' : 'Add your first branch to start organizing data by campus.'}
          />
        ) : (
          <TableWrap>
            <thead className="bg-slate-50">
              <tr>
                <Th>Branch</Th>
                <Th>Address</Th>
                <Th>Phone</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible(activeBranches).map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <Td className="font-medium text-slate-900">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-blue-600" />
                      {b.name}
                    </div>
                  </Td>
                  <Td className="text-slate-600">
                    {b.address ? (
                      <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" /> {b.address}</span>
                    ) : <span className="text-slate-400">—</span>}
                  </Td>
                  <Td className="font-mono text-xs">
                    {b.phone ? (
                      <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-slate-400" /> {b.phone}</span>
                    ) : <span className="text-slate-400">—</span>}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => setModal({ kind: 'edit', branch: b })} aria-label={`Edit ${b.name}`}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={activeBranches.length === 1}
                        onClick={() => setModal({ kind: 'archive', branch: b })}
                        aria-label={activeBranches.length === 1 ? 'The last active branch cannot be archived' : `Archive ${b.name}`}
                      >
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </Card>

      {archivedBranches.length > 0 && (
        <Card>
          <CardHeader title="Archived Branches" subtitle={`${archivedBranches.length} archived — restore to make active again`} />
          {visible(archivedBranches).length === 0 ? (
            <EmptyState title="No archived branches match your search." />
          ) : (
            <TableWrap>
              <thead className="bg-slate-50">
                <tr>
                  <Th>Branch</Th>
                  <Th>Address</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible(archivedBranches).map((b) => (
                  <tr key={b.id} className="bg-slate-50/50 hover:bg-slate-100">
                    <Td className="font-medium text-slate-500">
                      <div className="flex items-center gap-2">
                        <Archive className="h-4 w-4 text-slate-400" />
                        {b.name}
                      </div>
                    </Td>
                    <Td className="text-slate-500">{b.address || '—'}</Td>
                    <Td>
                      <div className="flex justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="success"
                          onClick={() => {
                            void archiveBranch(b.id, false)
                              .then(() => showToast(`${b.name} restored and active again.`))
                              .catch(() => showToast('Could not restore the branch.'));
                          }}
                          aria-label={`Restore ${b.name}`}
                        >
                          <ArchiveRestore className="h-3.5 w-3.5" /> Restore
                        </Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          )}
        </Card>
      )}

      {modal?.kind === 'add' && (
        <BranchFormModal onClose={(saved) => { setModal(null); if (saved) showToast('Branch created. Its staff and data now live under it.'); }} />
      )}
      {modal?.kind === 'edit' && (
        <BranchFormModal existing={modal.branch} onClose={(saved) => { setModal(null); if (saved) showToast('Branch details updated.'); }} />
      )}
      {modal?.kind === 'archive' && (() => {
        const b = modal.branch;
        return (
          <DeleteConfirmDialog
            recordName={`branch "${b.name}"`}
            description="Archiving hides the branch from daily operations but keeps all of its history. Nothing is deleted."
            warnings={[
              'Staff, students, classes and records of this branch become hidden from the app until the branch is restored.',
              'If this is the only active branch, archiving is blocked — create another branch first.',
            ]}
            confirmLabel="Archive Branch"
            headingVerb="Archive"
            permanenceNote="Archiving is reversible — restore the branch any time."
            onConfirm={() => archiveBranch(b.id, true)}
            onClose={(archived) => {
              setModal(null);
              if (archived) showToast(`${b.name} archived. Restore it any time from Branch Management.`);
            }}
          />
        );
      })()}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
