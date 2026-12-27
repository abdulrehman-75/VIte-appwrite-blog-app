import { Download, FileText, Search, RotateCcw, Check, X, Clock3, CircleHelp, CheckCircle2, XCircle } from "lucide-react"
import { exportCsv, exportPdf } from "../../lib/exports"
import { useToast } from "../ToastContext"

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h1>{title}</h1>{description && <p className="page-description">{description}</p>}</div>{action && <div className="heading-action">{action}</div>}</div>
}

export function Panel({ title, description, action, children, className = "" }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div>{title && <h2>{title}</h2>}{description && <p>{description}</p>}</div>{action}</div>{children}</section>
}

export function MetricCard({ label, value, detail, icon: Icon }) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span>{Icon && <span className="metric-icon"><Icon size={18} /></span>}</div><strong>{value}</strong>{detail && <small>{detail}</small>}</div>
}

export function StatusBadge({ status }) {
  const icons = { Present: Check, Late: Clock3, Absent: X, Pending: CircleHelp, Approved: CheckCircle2, Rejected: XCircle }
  const Icon = icons[status] || CircleHelp
  return <span className={`status-badge status-${status.toLowerCase()}`}><Icon size={13} aria-hidden="true" />{status}</span>
}

export function EmptyState({ title = "Nothing to show yet", children = "Try adjusting your filters or check back later." }) {
  return <div className="empty-state"><span className="empty-icon"><FileText size={20} /></span><strong>{title}</strong><p>{children}</p></div>
}

export function SearchField({ value, onChange, placeholder = "Search…" }) {
  return <label className="search-field"><Search size={16} aria-hidden="true" /><span className="sr-only">{placeholder}</span><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>
}

export function ExportActions({ rows, filename, columns }) {
  return <div className="export-actions"><button className="button button-secondary button-small" type="button" onClick={() => exportCsv(rows, columns, filename)}><Download size={15} />CSV</button><button className="button button-secondary button-small" type="button" onClick={() => exportPdf(rows, columns, filename)}><FileText size={15} />PDF</button></div>
}

export function ResetButton({ onReset }) {
 const showToast = useToast()
 return <button type="button" className="button button-quiet button-small" onClick={() => { if (window.confirm("Reset demo changes and load the UET Version B sample data?")) { onReset(); showToast("Demo data was reset to the Version B sample.", "danger") } }}><RotateCcw size={14} />Reset demo data</button>
}

export function SelectField({ label, value, onChange, options, id }) {
  return <label className="field" htmlFor={id}><span>{label}</span><select id={id} value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
}

export function TextField({ label, value, onChange, type = "text", placeholder = "", required = false, id, ...props }) {
  return <label className="field" htmlFor={id}><span>{label}</span><input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} {...props} /></label>
}
