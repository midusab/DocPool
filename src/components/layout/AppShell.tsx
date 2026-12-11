import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Mail, MessageSquare, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';

export function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMessage, setSupportMessage] = useState('');

  const handleSubmitSupport = () => {
    if (!supportSubject.trim()) {
      toast.error('Please enter a subject for your support ticket');
      return;
    }
    toast.success('Support request submitted to DocPool Engineering');
    setSupportSubject('');
    setSupportMessage('');
    setSupportOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0B172A]">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenSupport={() => setSupportOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      {/* Help & Support Dialog */}
      <Dialog
        open={supportOpen}
        onClose={() => setSupportOpen(false)}
        title="Help & Engineering Support"
        description="Reach the DocPool infrastructure team or consult API integration guides."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSupportOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmitSupport}>
              Submit Ticket
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3">
              <BookOpen className="h-4 w-4 text-[#1E90FF]" />
              <p className="mt-2 text-xs font-semibold text-[#0B172A]">API Reference</p>
              <p className="mt-0.5 text-[11px] text-slate-500">REST v1 &amp; SDK docs</p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3">
              <MessageSquare className="h-4 w-4 text-[#1E90FF]" />
              <p className="mt-2 text-xs font-semibold text-[#0B172A]">Discord Community</p>
              <p className="mt-0.5 text-[11px] text-slate-500">Avg response &lt; 20m</p>
            </div>
            <div className="rounded-md border border-slate-200 bg-slate-50/70 p-3">
              <Mail className="h-4 w-4 text-[#1E90FF]" />
              <p className="mt-2 text-xs font-semibold text-[#0B172A]">Enterprise SLA</p>
              <p className="mt-0.5 text-[11px] text-slate-500">support@docpool.dev</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="support-subject"
                className="block text-xs font-medium text-slate-700"
              >
                Subject
              </label>
              <input
                id="support-subject"
                type="text"
                value={supportSubject}
                onChange={(e) => setSupportSubject(e.target.value)}
                placeholder="e.g., Custom webhook retry cadence or PDF/A conversion flag"
                className="mt-1 h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none focus:ring-2 focus:ring-[#1E90FF]/15"
              />
            </div>
            <div>
              <label
                htmlFor="support-details"
                className="block text-xs font-medium text-slate-700"
              >
                Details (include Asset ID or Job ID if relevant)
              </label>
              <textarea
                id="support-details"
                rows={4}
                value={supportMessage}
                onChange={(e) => setSupportMessage(e.target.value)}
                placeholder="Describe the pipeline behavior or question..."
                className="mt-1 w-full rounded-md border border-slate-200 bg-white p-3 text-xs text-[#0B172A] focus:border-[#1E90FF] focus:outline-none focus:ring-2 focus:ring-[#1E90FF]/15"
              />
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
