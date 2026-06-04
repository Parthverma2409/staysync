'use client'

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="print:hidden font-label text-sm px-4 py-2 rounded-xl bg-primary text-on-primary hover:opacity-90 transition-opacity"
    >
      Print Invoice
    </button>
  )
}
