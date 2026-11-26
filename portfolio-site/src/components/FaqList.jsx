const questions = [
  ['What kind of projects do you build?', 'MERN web apps, multi-role platforms, dashboards and secure APIs.'],
  ['How fast is the delivery?', 'It depends on the scope. I share a clear timeline after understanding your goals.'],
  ['Can I request revisions?', 'Yes. Scope and revision milestones are agreed before development starts.'],
];

export default function FaqList() {
  return (
    <div className="mx-auto mt-10 max-w-3xl space-y-3">
      {questions.map(([question, answer]) => (
        <details key={question} className="rounded-xl border border-line bg-panel p-5 text-left">
          <summary className="cursor-pointer font-medium">{question}</summary>
          <p className="mt-3 text-sm leading-6 text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
