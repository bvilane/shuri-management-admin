import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { sanityClient } from "@/lib/sanity";
import { Mail, Users, UserCheck, FileText, Eye } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const [stats, setStats] = useState({ contacts: 0, leads: 0, subscribers: 0, blogs: 0 });

  useEffect(() => {
    async function load() {
      const [contactsRes, leadsRes, subscribersRes, blogs] = await Promise.all([
        supabase.from("contact_submissions").select("*", { count: "exact", head: true }),
        supabase.from("lead_submissions").select("*", { count: "exact", head: true }),
        supabase.from("newsletter_subscribers").select("*", { count: "exact", head: true }),
        sanityClient.fetch<number>(`count(*[_type == "blog"])`),
      ]);

      setStats({
        contacts: contactsRes.count ?? 0,
        leads: leadsRes.count ?? 0,
        subscribers: subscribersRes.count ?? 0,
        blogs,
      });
    }
    load();
  }, []);

  return (
    <div className="px-8 py-10">
      <div className="mb-10">
        <p className="font-mark text-bone/60">Overview</p>
        <h1 className="mt-2 font-display text-4xl text-ivory">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Mail} label="Enquiries" value={stats.contacts} accent={false} />
        <StatCard icon={UserCheck} label="Leads" value={stats.leads} accent={false} />
        <StatCard icon={Users} label="Subscribers" value={stats.subscribers} accent={false} />
        <StatCard icon={FileText} label="Blog Posts" value={stats.blogs} accent={false} />
      </div>

      <div className="mt-16 border-t border-border pt-10">
        <p className="font-mark text-bone/60">Quick Actions</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <a
            href="/studio"
            className="inline-flex items-center gap-3 border border-brown/40 px-6 py-3 text-sm text-brown hover:bg-brown hover:text-background transition-colors"
          >
            <FileText size={16} />
            Write a Blog Post
          </a>
          <a
            href="/enquiries"
            className="inline-flex items-center gap-3 border border-border px-6 py-3 text-sm text-bone/70 hover:border-brown/40 hover:text-brown transition-colors"
          >
            <Mail size={16} />
            View Enquiries
          </a>
          <a
            href="/leads"
            className="inline-flex items-center gap-3 border border-border px-6 py-3 text-sm text-bone/70 hover:border-brown/40 hover:text-brown transition-colors"
          >
            <UserCheck size={16} />
            View Leads
          </a>
          <a
            href="/subscribers"
            className="inline-flex items-center gap-3 border border-border px-6 py-3 text-sm text-bone/70 hover:border-brown/40 hover:text-brown transition-colors"
          >
            <Users size={16} />
            View Subscribers
          </a>
          <a
            href="https://shurimanagementgroup.com"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-3 border border-border px-6 py-3 text-sm text-bone/70 hover:border-brown/40 hover:text-brown transition-colors"
          >
            <Eye size={16} />
            View Live Site
          </a>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }: { icon: typeof Mail; label: string; value: number; accent: boolean }) {
  return (
    <div className="border border-border bg-card p-6">
      <div className="flex items-center gap-3 mb-4">
        <Icon size={18} className={accent ? "text-brown" : "text-bone/50"} />
        <span className="font-mark text-bone/50">{label}</span>
      </div>
      <p className={`font-display text-5xl ${accent ? "text-brown" : "text-ivory"}`}>{value}</p>
    </div>
  );
}
