import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/subscribers")({
  component: Subscribers,
});

type Subscriber = {
  id: string;
  first_name?: string;
  email: string;
  created_at: string;
};

function Subscribers() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setSubscribers(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="px-8 py-10">
      <div className="mb-10">
        <p className="font-mark text-bone/60">Newsletter</p>
        <h1 className="mt-2 font-display text-4xl text-ivory">Subscribers</h1>
      </div>

      {loading ? (
        <p className="text-bone/50">Loading...</p>
      ) : subscribers.length === 0 ? (
        <div className="border border-border bg-card p-12 text-center">
          <p className="font-display text-2xl text-bone/60">No subscribers yet.</p>
          <p className="mt-3 text-sm text-bone/40">
            When visitors subscribe to the newsletter, they will appear here.
          </p>
        </div>
      ) : (
        <div className="border border-border">
          <div className="grid grid-cols-[1fr_1fr_auto] px-6 py-3 border-b border-border text-[0.65rem] uppercase tracking-wider text-bone/40">
            <span>Name</span>
            <span>Email</span>
            <span>Subscribed</span>
          </div>
          {subscribers.map((s) => (
            <div
              key={s.id}
              className="grid grid-cols-[1fr_1fr_auto] items-center px-6 py-4 border-b border-border last:border-b-0 hover:bg-muted transition-colors gap-4"
            >
              <p className="text-sm text-ivory">{s.first_name || "—"}</p>
              <p className="text-sm text-ivory">{s.email}</p>
              <span className="text-xs text-bone/40">
                {s.created_at ? formatDistanceToNow(new Date(s.created_at), { addSuffix: true }) : ""}
              </span>
            </div>
          ))}
          <div className="px-6 py-3 border-t border-border">
            <p className="text-xs text-bone/40">{subscribers.length} total subscriber{subscribers.length !== 1 ? "s" : ""}</p>
          </div>
        </div>
      )}
    </div>
  );
}
