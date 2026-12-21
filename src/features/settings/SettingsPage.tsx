import React, { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Upload, RotateCcw, Save, Sun, Moon } from 'lucide-react';
import { toast } from 'sonner';
import { db, exportFullBackup, restoreFullBackup } from '@/database/db';
import { resetAndReseedDemoData } from '@/database/seed/seedDemoData';
import { useAppStore } from '@/stores/useAppStore';
import { BRANDING } from '@/config/branding';
import { ALL_ROLES, ROLE_DESCRIPTIONS, type UserRole } from '@/config/permissions';
import { Button, Card, FieldLabel, Input, PageHeader, Select } from '@/components/ui/primitives';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, tableDensity, setTableDensity, activeRole, setActiveRole } = useAppStore();
  const profile = useLiveQuery(() => db.businessProfile.get('default'), []);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<{
    businessName: string;
    address: string;
    phone: string;
    email: string;
    gstin: string;
    authorizedSignatory: string;
  }>({
    businessName: BRANDING.shortName,
    address: BRANDING.defaultAddress,
    phone: BRANDING.defaultPhone,
    email: BRANDING.defaultEmail,
    gstin: BRANDING.defaultGstin,
    authorizedSignatory: 'Arjun Subramanian — Principal Director',
  });

  useEffect(() => {
    if (profile) {
      setForm({
        businessName: profile.businessName,
        address: profile.address,
        phone: profile.phone,
        email: profile.email,
        gstin: profile.gstin,
        authorizedSignatory: profile.authorizedSignatory,
      });
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await db.businessProfile.update('default', { ...form, updatedAt: new Date().toISOString() });
    toast.success('Business profile saved locally.');
  };

  const handleBackup = async () => {
    const payload = await exportFullBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leo-interior-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success('Full IndexedDB JSON backup downloaded.');
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      const count = await restoreFullBackup(json);
      toast.success(`Restored ${count} records from backup.`);
    } catch (err: any) {
      toast.error(`Restore failed: ${err?.message || 'Invalid JSON file'}`);
    }
    e.target.value = '';
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all local data back to default demo dataset?')) return;
    await resetAndReseedDemoData();
    toast.success('Demo database reset and re-seeded.');
  };

  return (
    <div className="space-y-5">
      <PageHeader title="System Settings" subtitle="Business profile, theme appearance, demo role permissions, JSON backup & restore, and database reset." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <h3 className="text-sm font-bold font-heading mb-3">Business Profile</h3>
          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div><FieldLabel>Studio Name</FieldLabel><Input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></div>
            <div><FieldLabel>Address</FieldLabel><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><FieldLabel>Phone</FieldLabel><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div><FieldLabel>Email</FieldLabel><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><FieldLabel>GSTIN (Demo)</FieldLabel><Input value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} /></div>
              <div><FieldLabel>Authorized Signatory</FieldLabel><Input value={form.authorizedSignatory} onChange={(e) => setForm({ ...form, authorizedSignatory: e.target.value })} /></div>
            </div>
            <Button type="submit" size="sm"><Save className="w-3.5 h-3.5" /> Save Profile</Button>
          </form>
        </Card>

        <div className="space-y-4">
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-bold font-heading">Appearance & Density</h3>
            <div className="flex items-center gap-2">
              <Button variant={theme === 'light' ? 'primary' : 'outline'} size="sm" onClick={() => setTheme('light')}>
                <Sun className="w-3.5 h-3.5" /> Warm Ivory (Light)
              </Button>
              <Button variant={theme === 'dark' ? 'primary' : 'outline'} size="sm" onClick={() => setTheme('dark')}>
                <Moon className="w-3.5 h-3.5" /> Espresso Slate (Dark)
              </Button>
            </div>
            <div className="pt-2">
              <FieldLabel>Table Density</FieldLabel>
              <Select value={tableDensity} onChange={(e) => setTableDensity(e.target.value as 'comfortable' | 'compact')}>
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
              </Select>
            </div>
          </Card>

          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-bold font-heading">Demo Role Switcher (Simulated Permissions)</h3>
            <Select value={activeRole} onChange={(e) => setActiveRole(e.target.value as UserRole)}>
              {ALL_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
            <p className="text-xs text-brand-muted">{ROLE_DESCRIPTIONS[activeRole]}</p>
            <p className="text-[11px] text-brand-warning">Frontend role permissions are for demonstration only, not production security.</p>
          </Card>

          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-bold font-heading">Backup, Restore & Reset</h3>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleBackup}><Download className="w-3.5 h-3.5" /> Export JSON Backup</Button>
              <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload className="w-3.5 h-3.5" /> Restore Backup</Button>
              <Button variant="danger" size="sm" onClick={handleReset}><RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data</Button>
              <input ref={fileRef} type="file" accept=".json" onChange={handleRestore} className="hidden" />
            </div>
            <p className="text-[11px] text-brand-muted">{BRANDING.demoDisclaimer}</p>
          </Card>
        </div>
      </div>
    </div>
  );
};
