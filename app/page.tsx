import Link from "next/link";
import type { Metadata } from "next";
import Avatar from "@/components/Avatar";

export const metadata: Metadata = {
  title: "Veyra: make progress, earn value, help others",
  description: "Veyra is a social productivity game. Finish verified quests, earn VYR and XP, and build your player identity with friends.",
};

const steps = [
  { title: "Take a quest", text: "Pick something you want to get done and choose how hard it is. Every quest has a deadline, down to the hour." },
  { title: "Prove it", text: "Submit what you did. A friend you choose checks it and approves, so rewards are earned, not just claimed." },
  { title: "Collect VYR and XP", text: "VYR is the currency you can share. XP is your progress: it raises your rank and unlocks new looks." },
  { title: "Help each other", text: "Assign tasks to friends with the reward held in escrow, send VYR as thanks, and cheer on wins in the feed." },
];

const rules = [
  { term: "VYR has no cash value", text: "It is a virtual reward unit. It can’t be bought, sold or withdrawn." },
  { term: "XP is separate from VYR", text: "You can’t buy rank. XP only comes from verified work, and looks unlock by rank, never by spending." },
  { term: "Rewards are fixed", text: "Quests pay from a set catalogue and nothing is paid until someone else verifies the work." },
  { term: "Every movement is recorded", text: "Each transfer goes into a permanent ledger that can’t be edited or deleted." },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-night">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <span className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-vyr font-display text-sm font-bold text-cardink">V</span>
          <span className="font-display text-lg font-bold tracking-wide max-[400px]:hidden">VEYRA</span>
        </span>
        <nav className="flex items-center gap-2" aria-label="Account">
          <Link href="/login" className="btn-ghost">Sign in</Link>
          <Link href="/login" className="btn-primary">Join the beta</Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-5xl items-center gap-10 px-5 pb-16 pt-6 md:grid-cols-[1.15fr_1fr] md:pt-12">
          <div>
            <p className="eyebrow mb-4">Ember District awaits</p>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
              Make progress.<br />Earn value.<br />Help others.<br />Build together.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-mist">
              Veyra is a social productivity game. Turn real-life effort into quests, earn VYR and XP, grow your player identity and level up alongside your friends.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/login" className="btn-primary !px-6 !text-base">Join the beta</Link>
              <a href="#how" className="btn-ghost !px-5 !text-base">How it works</a>
            </div>
            <p className="mt-4 text-sm text-mist">Free to join. Works in your phone’s browser.</p>
          </div>

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#1B1466] to-night2 p-6" role="img" aria-label="Example player card: Rank Builder, with a quest worth 25 VYR and 20 XP">
            <div className="flex items-center gap-4">
              <Avatar config={{ skin: 3, hair: "afro", outfit: 0, frame: "double" }} size={96} ring={0.72} badge="Builder" />
              <div><p className="font-display text-lg font-bold">@daniel</p><p className="text-sm text-mist">Ember District</p><p className="mt-1 text-xs font-extrabold text-xp">Example player</p></div>
            </div>
            <div className="ticket mt-8">
              <div className="flex items-center justify-between gap-3">
                <p className="font-display text-[15px] font-bold">Read 20 pages</p>
                <div className="text-right"><span className="chip bg-cardink text-vyr">+25 VYR</span><p className="mt-1 text-xs font-extrabold text-xpd">+20 XP</p></div>
              </div>
              <div className="stub"><span className="notch -left-[9px]" aria-hidden="true" /><span className="notch -right-[9px]" aria-hidden="true" /><span className="text-[13px] font-extrabold text-badd">Due in 2h 15m</span><span className="chip bg-[#DDE0F5] text-cardink">Verifier: @amanda</span></div>
            </div>
          </div>
        </section>

        <section id="how" className="border-y border-line bg-night2">
          <div className="mx-auto max-w-5xl px-5 py-16">
            <h2 className="font-display text-3xl font-bold tracking-tight">How it works</h2>
            <ol className="mt-8 divide-y divide-line">
              {steps.map((s, i) => (
                <li key={s.title} className="grid gap-3 py-6 sm:grid-cols-[3rem_15rem_1fr] sm:items-baseline">
                  <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-full bg-xp font-display font-bold text-night">{i + 1}</span>
                  <h3 className="font-display text-lg font-bold">{s.title}</h3>
                  <p className="max-w-lg text-mist">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 py-16">
          <h2 className="font-display text-3xl font-bold tracking-tight">A fair, closed economy</h2>
          <p className="mt-3 max-w-xl text-lg text-mist">The rules are built into the database, not just promised.</p>
          <dl className="mt-8 grid gap-x-12 gap-y-7 sm:grid-cols-2">
            {rules.map((r) => (
              <div key={r.term} className="border-l-4 border-vyr pl-4"><dt className="font-display text-base font-bold">{r.term}</dt><dd className="mt-1 text-mist">{r.text}</dd></div>
            ))}
          </dl>
        </section>

        <section className="border-t border-line bg-night2">
          <div className="mx-auto max-w-5xl px-5 py-14">
            <h2 className="font-display text-3xl font-bold tracking-tight">What we hope to achieve</h2>
            <div className="mt-8 grid gap-10 md:grid-cols-3">
              <div><h3 className="font-display text-lg font-bold">Make effort feel rewarded</h3><p className="mt-2 text-mist">We want to find out whether visible progress helps people finish more of what they start.</p></div>
              <div><h3 className="font-display text-lg font-bold">Make helping normal</h3><p className="mt-2 text-mist">VYR is a thank-you. We want to see friends send it, and tasks get done for each other.</p></div>
              <div><h3 className="font-display text-lg font-bold">Keep it fair</h3><p className="mt-2 text-mist">Fixed rewards, daily limits and an open ledger, so VYR keeps meaning something as more people join.</p></div>
            </div>
          </div>
        </section>

        <section className="bg-xpd">
          <div className="mx-auto flex max-w-5xl flex-col items-start gap-6 px-5 py-12 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Ready to start your first quest?</h2>
            <Link href="/login" className="btn bg-white text-cardink !px-6 !text-base hover:bg-card">Join the beta</Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-5xl px-5 py-8 text-xs text-mist">
        VYR is a virtual reward unit with no monetary value. It cannot be exchanged for cash or cryptocurrency, and Veyra is not a payment service. This is an early beta.
      </footer>
    </div>
  );
}
