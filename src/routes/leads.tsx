import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/leads")({
  component: Leads,
});

type LeadSubmission = {
  id: string;
  full_name: string;
  email: string;
  whatsapp?: string;
  preferred_contact?: string;
  lodge_name?: string;
  location?: string;
  biggest_challenge?: string;
  existing_services?: string;
  timeline?: string;
  areas_of_interest?: string;
  created_at: string;
};

function Leads() {
  const [leads, setLeads] = useState<LeadSubmission[]>([]);
  const [selected, setSelected] = useState<LeadSubmission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("lead_submissions")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setLeads(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="px-8 py-10">
      <div className="mb-10">
        <p className="font-mark text-bone/60">Qualified</p>
        <h1 className="mt-2 font-display text-4xl text-ivory">Leads</h1>
      </div>

      {loading ? (
        <p className="text-bone/50">Loading...</p>
      ) : leads.length === 0 ? (
        <div className="border border-border bg-card p-12 text-center">
          <p className="font-display text-2xl text-bone/60">No leads yet.</p>
          <p className="mt-3 text-sm text-bone/40">
            When visitors submit detailed lead forms on the website, they will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 border border-border divide-y divide-border max-h-[80vh] overflow-y-auto">
            {leads.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelected(l)}
                className={`w-full text-left px-6 py-5 hover:bg-muted transition-colors ${selected?.id === l.id ? "bg-muted" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-ivory">{l.full_name || "Unknown"}</p>
                    <p className="text-xs text-bone/50 mt-1">{l.email}</p>
                    {l.lodge_name && (
                      <p className="text-xs text-brown/70 mt-1">{l.lodge_name}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {l.timeline && (
                      <span className="text-[0.6rem] uppercase tracking-wider px-2 py-0.5 border border-border text-bone/50">
                        {l.timeline}
                      </span>
                    )}
                    <span className="text-xs text-bone/40">
                      {l.created_at ? formatDistanceToNow(new Date(l.created_at), { addSuffix: true }) : ""}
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
                  {selected.whatsapp && (
                    <div>
                      <dt className="text-bone/50">WhatsApp</dt>
                      <dd className="mt-1 text-ivory">{selected.whatsapp}</dd>
                    </div>
                  )}
                  {selected.preferred_contact && (
                    <div>
                      <dt className="text-bone/50">Preferred Contact</dt>
                      <dd className="mt-1 text-ivory">{selected.preferred_contact}</dd>
                    </div>
                  )}
                  {selected.lodge_name && (
                    <div>
                      <dt className="text-bone/50">Lodge Name</dt>
                      <dd className="mt-1 text-ivory">{selected.lodge_name}</dd>
                    </div>
                  )}
                  {selected.location && (
                    <div>
                      <dt className="text-bone/50">Location</dt>
                      <dd className="mt-1 text-ivory">{selected.location}</dd>
                    </div>
                  )}
                  {selected.biggest_challenge && (
                    <div>
                      <dt className="text-bone/50">Biggest Challenge</dt>
                      <dd className="mt-1 text-ivory whitespace-pre-wrap">{selected.biggest_challenge}</dd>
                    </div>
                  )}
                  {selected.existing_services && (
                    <div>
                      <dt className="text-bone/50">Existing Services</dt>
                      <dd className="mt-1 text-ivory whitespace-pre-wrap">{selected.existing_services}</dd>
                    </div>
                  )}
                  {selected.areas_of_interest && (
                    <div>
                      <dt className="text-bone/50">Areas of Interest</dt>
                      <dd className="mt-1 text-ivory whitespace-pre-wrap">{selected.areas_of_interest}</dd>
                    </div>
                  )}
                  {selected.timeline && (
                    <div>
                      <dt className="text-bone/50">Timeline</dt>
                      <dd className="mt-1 text-ivory">{selected.timeline}</dd>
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
              <p className="text-bone/40 text-sm">Select a lead to view details.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
