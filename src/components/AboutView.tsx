// HostelSplit — © 2026 P Om Shiva. All rights reserved.
import { useInstall } from '../pwa.ts';

export function AboutView() {
  const install = useInstall();
  return (
    <>
      <section className="section letter">
        <h2>Why I made this</h2>
        <p className="hand">
          Every hostel trip ends the same way. One friend paid for the bus, another for the food, someone else for the room,
          and nobody remembers who owes whom.
        </p>
        <p>
          We open a notebook, do the maths three times, and still one person ends up paying extra and feels too shy to ask for
          it back. The amounts are small, but they quietly spoil good friendships.
        </p>
        <p>
          So I built HostelSplit for my friends and for every student who has lived this. Write down what each person paid,
          and it works out a short list of payments that settles everyone, with a UPI button for each one. Your data stays on
          your phone: no login, no server, no ads.
        </p>
        <p>
          I also built it live in my TechVibe24 vibe coding video, to show that a student can plan, build, test and launch a
          real app with AI, as long as you stay in charge of the plan, the tests and the security.
        </p>
        <p className="signature">
          P Om Shiva
          <small>M.Tech CSE (2nd year), Pondicherry University</small>
        </p>
      </section>

      <section className="section">
        <h2>Your data</h2>
        <p>
          Everything is saved only in this browser on this phone. Sharing a group puts it inside the link you send; nothing is
          uploaded to any server. Clearing your browser data deletes your groups, so share the link to keep a copy.
        </p>
      </section>

      {install && (
        <section className="section">
          <h2>Keep it on your phone</h2>
          <p className="section-note">Install HostelSplit to open it from your home screen, even with no internet.</p>
          <button type="button" className="btn" onClick={install}>
            Install app
          </button>
        </section>
      )}

      <section className="section fine">
        <p>
          © 2026 P Om Shiva. All rights reserved. The code, design and content of HostelSplit may not be copied, reused or
          published without his written permission.
        </p>
        <p>
          See how it was built on{' '}
          <a href="https://www.youtube.com/@TECHVIBE24" target="_blank" rel="noopener noreferrer">
            TechVibe24 on YouTube
          </a>
          . Source code to read:{' '}
          <a href="https://github.com/omshiva24/hostelsplit" target="_blank" rel="noopener noreferrer">
            github.com/omshiva24/hostelsplit
          </a>
          .
        </p>
        <p>Version 1.0. Handwriting font: Kalam by Indian Type Foundry, under the SIL Open Font License.</p>
      </section>
    </>
  );
}
