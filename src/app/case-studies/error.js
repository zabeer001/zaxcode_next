'use client';
export default function CaseStudyError({ reset }) {
  return <section className="py-36"><h1 className="text-3xl font-bold">Case studies are temporarily unavailable</h1><p className="mt-4">Please try again in a moment.</p><button className="btn btn-primary mt-6" onClick={reset}>Try again</button></section>;
}
