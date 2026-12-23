/**
 * Reusable placeholder view for modules scheduled in upcoming phases.
 */
function PlaceholderPage({ title, description }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>

      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm text-slate-600">
          This module is wired into navigation and will be built in an upcoming step.
        </p>
      </div>
    </div>
  )
}

export default PlaceholderPage
