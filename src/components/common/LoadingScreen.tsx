import { LoaderCircle } from 'lucide-react'

export default function LoadingScreen({ label = 'Loading...' }: { label?: string }) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-3 text-slate-500"
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="h-8 w-8 animate-spin text-indigo-600" aria-hidden="true" />
      <p className="text-sm">{label}</p>
    </div>
  )
}
