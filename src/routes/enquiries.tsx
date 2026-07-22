import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/enquiries")({
  component: Enquiries,
});

type ContactSubmission = {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  country?: string;
  message?: string;
  lodge_type?: string;
  service_needed?: string;
  lodge_size?: string;
  created_at: string;
};

function Enquiries() {
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [selected, setSelected] = useState<ContactSubmission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("contact_submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setContacts(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="px-8 py-10">
      <div className="mb-10">
        <p className="font-mark text-bone/60">Inbox</p>
        <h1 className="mt-2 font-display text-4xl text-ivory">Enquiries</h1>
      </div>

      {loading ? (
        <p className="text-bone/50">Loading...</p>
      ) : contacts.length === 0 ? (
        <div className="border border-border bg-card p-12 text-center">
          <p className="font-display text-2xl text-bone/60">No enquiries yet.</p>
          <p className="mt-3 text-sm text-bone/40">
            When visitors submit the contact form on the website, their enquiries will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 border border-border divide-y divide-border max-h-[80vh] overflow-y-auto">
            {contacts.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelected(c)}
                className={`w-full text-left px-6 py-5 hover:bg-muted transition-colors ${selected?.id === c.id ? "bg-muted" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-ivory">{c.full_name || "Unknown"}</p>
                    <p className="text-xs text-bone/50 mt-1">{c.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {c.service_needed && (
                      <span className="text-[0.6rem] uppercase tracking-wider px-2 py-0.5 border border-border text-bone/50">
                        {c.service_needed}
                      </span>
                    )}
                    <span className="text-xs text-bone/40">
                      {c.created_at ? formatDistanceToNow(new Date(c.created_at), { addSuffix: true }) : ""}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="border border-border bg-card p-6">
            {selected ? (
              <>
                <p className="font-mark text-bone/50 mb-4">Detail</p>
                <h2 className="font-display text-2xl text-ivory">{selected.full_name || "Unknown"}</h2>
                <dl className="mt-6 space-y-4 text-sm">
                  <div>
                    <dt className="text-bone/50">Email</dt>
                    <dd className="mt-1 text-ivory">
                      <a href={`mailto:${selected.email}`} className="text-brown hover:underline">{selected.email}</a>
                    </dd>
                  </div>
                  {selected.phone && (
                    <div>
                      <dt className="text-bone/50">Phone</dt>
                      <dd className="mt-1 text-ivory">{selected.phone}</dd>
                    </div>
                  )}
                  {selected.country && (
                    <div>
                      <dt className="text-bone/50">Country</dt>
                      <dd className="mt-1 text-ivory">{selected.country}</dd>
                    </div>
                  )}
                  {selected.lodge_type && (
                    <div>
                      <dt className="text-bone/50">Lodge Type</dt>
                      <dd className="mt-1 text-ivory">{selected.lodge_type}</dd>
                    </div>
                  )}
                  {selected.lodge_size && (
                    <div>
                      <dt className="text-bone/50">Lodge Size</dt>
                      <dd className="mt-1 text-ivory">{selected.lodge_size}</dd>
                    </div>
                  )}
                  {selected.service_needed && (
                    <div>
                      <dt className="text-bone/50">Service Needed</dt>
                      <dd className="mt-1 text-ivory">{selected.service_needed}</dd>
                    </div>
                  )}
                  {selected.message && (
                    <div>
                      <dt className="text-bone/50">Message</dt>
                      <dd className="mt-1 text-ivory whitespace-pre-wrap">{selected.message}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-bone/50">Received</dt>
                    <dd className="mt-1 text-ivory">
                      {selected.created_at ? new Date(selected.created_at).toLocaleString() : "—"}
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="text-bone/40 text-sm">Select an enquiry to view details.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
