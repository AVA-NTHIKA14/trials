import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data";
import { PROJECTS, pad2 } from "@/lib/data";

const sequence = [
  ["01", "Input", "A floor selection or control input"],
  ["02", "Program", "The code interprets the requested operation"],
  ["03", "Response", "The trainer board represents the operation"],
  ["04", "Check", "Observe whether the expected response occurs"],
];

export default function ElevatorStory({ project }: { project: Project }) {
  const previous = PROJECTS[(project.number + PROJECTS.length - 2) % PROJECTS.length];
  const next = PROJECTS[project.number % PROJECTS.length];

  return (
    <main className="editorial-story elevator-story">
      <nav className="story-nav" aria-label="Project story navigation">
        <Link className="story-back label" href="/#index"><ArrowLeft size={14} aria-hidden="true" /> Back to projects</Link>
        <Link className="story-index label" href="/#top">Avanthika K S</Link>
        <span className="label story-counter">PROJECT / {pad2(project.number)}</span>
      </nav>

      <header className="elevator-hero">
        <div className="elevator-hero-copy">
          <p className="label elevator-kicker">Academic micro project / Embedded systems</p>
          <h1>Elevator<br /><em>Control System</em></h1>
          <p className="elevator-tagline">Understanding the logic behind a lift, one floor at a time.</p>
          <p className="elevator-lede">{project.lede}</p>
          <dl className="elevator-meta">
            <div><dt className="label">PROJECT TYPE</dt><dd>Academic Micro Project</dd></div>
            <div><dt className="label">DEPARTMENT</dt><dd>Electronics and Communication Engineering</dd></div>
            <div><dt className="label">INSTITUTION</dt><dd>Government Engineering College Palakkad</dd></div>
            <div><dt className="label">GUIDANCE</dt><dd>Gayathri Ma&apos;am</dd></div>
          </dl>
        </div>
        <figure className="elevator-hero-visual">
          <div className="elevator-photo-note">
            <span className="label">ELEVATOR CONTROL SYSTEM</span>
            <span className="elevator-photo-mark" aria-hidden="true">↕</span>
            <p>Inputs, control logic, physical response.</p>
          </div>
          <figcaption className="label">A small embedded-systems learning project</figcaption>
        </figure>
      </header>

      <section className="elevator-section elevator-idea">
        <p className="label elevator-kicker">01 / The idea</p>
        <div>
          <h2>Understanding<br />how a lift works.</h2>
          <p>We use elevators regularly, but the sequence behind a lift brings inputs, control logic and outputs together. For this micro project, we explored that basic operation with a trainer board.</p>
          <p>The aim was modest: understand how a program can represent lift operation, then check whether the expected behaviour is reflected on the board.</p>
        </div>
      </section>

      <section className="elevator-section elevator-board">
        <div className="elevator-board-copy">
          <p className="label elevator-kicker">02 / The trainer board</p>
          <h2>Learning<br /><em>through the board.</em></h2>
          <p>A trainer board gives a practical setting for exploring a system: a program is connected to a physical learning setup, and its response can be observed.</p>
          <p>The project focused on writing a program and observing its response on an elevator trainer board.</p>
        </div>
        <aside className="elevator-fact-note">
          <span className="label">LEARNING BY OBSERVING</span>
          <p>Connecting the program to a trainer board made the relationship between code and physical output easier to understand.</p>
        </aside>
      </section>

      <section className="elevator-logic">
        <div className="elevator-logic-head">
          <p className="label elevator-kicker">03 / The programming logic</p>
          <h2>Turning operation<br /><em>into code.</em></h2>
          <p>The project moved from an input, through program logic, to an observable board response. This sequence summarizes the learning process.</p>
        </div>
        <ol className="elevator-sequence" aria-label="Conceptual programming and verification sequence">
          {sequence.map(([number, title, detail]) => (
            <li key={number}>
              <span className="label">{number}</span>
              <strong>{title}</strong>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="elevator-section elevator-testing">
        <p className="label elevator-kicker">04 / Coding and testing</p>
        <div>
          <h2>Making sure<br />it works.</h2>
          <p>A major part of the project was writing the program and checking whether its expected behaviour was represented on the elevator trainer board. We tested the code, observed the board’s response and checked it against the intended operation.</p>
        </div>
      </section>

      <section className="elevator-contribution">
        <p className="label elevator-kicker">05 / My contribution</p>
        <h2>What I<br /><em>worked on.</em></h2>
        <div>
          <p>This was a team academic project. My part was primarily focused on understanding the basic lift operation, writing the program and checking that it worked as expected on the trainer board.</p>
          <p>Seeing the board respond helped connect the code with a physical output. I’m not claiming hardware circuit design or development of a complete elevator controller.</p>
        </div>
      </section>

      <section className="elevator-reflection">
        <p className="label elevator-kicker">06 / Learning experience</p>
        <h2>More than just<br />writing code.</h2>
        <blockquote>“This project helped me understand how basic control logic translates into the operation of a physical system.”</blockquote>
        <p>Working with the trainer board made the learning more practical. Instead of only thinking through the sequence theoretically, we could write the program, test it and observe the board’s response. With guidance from Gayathri Ma&apos;am, this simple project gave me a clearer sense of how programming and electronics work together.</p>
      </section>

      <section className="elevator-photo-journal">
        <p className="label elevator-kicker">Photo journal / Process notes</p>
        <h2>A little look<br /><em>at the process.</em></h2>
        <p>From understanding the board to seeing the code work.</p>
        <div className="elevator-journal-note">
          <span className="label">PROCESS</span>
          <p>Understand the operation · write the program · test on the trainer board · observe the response</p>
        </div>
      </section>

      <section className="elevator-close">
        <p className="label elevator-kicker">A small project, a useful lesson</p>
        <h2>Learning how systems work,<br /><em>one step at a time.</em></h2>
        <p>Sometimes, a small project is enough to make a concept much clearer. This experience gave me an opportunity to move beyond theory, write the code, test it on hardware and see how a basic control system behaves.</p>
        <div className="elevator-close-links">
          <Link className="story-external-link label" href="/#index"><ArrowLeft size={14} aria-hidden="true" /> Back to projects</Link>
        </div>
      </section>

      <nav className="story-pagination" aria-label="Adjacent project stories">
        <Link href={`/projects/${previous.slug}`}><span className="label"><ArrowLeft size={13} aria-hidden="true" /> Previous project</span><strong>{previous.title}</strong></Link>
        <Link href={`/projects/${next.slug}`}><span className="label">Next project <ArrowRight size={13} aria-hidden="true" /></span><strong>{next.title}<ArrowUpRight size={15} aria-hidden="true" /></strong></Link>
      </nav>
    </main>
  );
}
