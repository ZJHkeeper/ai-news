import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement>;
const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function SparkIcon(props: Props) { return <svg {...base} {...props}><path d="m12 3-1.1 4.1a5.5 5.5 0 0 1-3.8 3.8L3 12l4.1 1.1a5.5 5.5 0 0 1 3.8 3.8L12 21l1.1-4.1a5.5 5.5 0 0 1 3.8-3.8L21 12l-4.1-1.1a5.5 5.5 0 0 1-3.8-3.8Z" /></svg> }
export function ArrowIcon(props: Props) { return <svg {...base} {...props}><path d="M5 12h14M13 6l6 6-6 6" /></svg> }
export function CalendarIcon(props: Props) { return <svg {...base} {...props}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg> }
export function TimelineIcon(props: Props) { return <svg {...base} {...props}><circle cx="6" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><path d="M8 6h4a3 3 0 0 1 3 3v0M16 14v0a3 3 0 0 1-3 3H8"/></svg> }
export function ExternalIcon(props: Props) { return <svg {...base} {...props}><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg> }
export function RefreshIcon(props: Props) { return <svg {...base} {...props}><path d="M20 7h-6V1M4 17h6v6"/><path d="M19 12a7 7 0 0 0-12-5l-3 3M5 12a7 7 0 0 0 12 5l3-3"/></svg> }
export function ShieldIcon(props: Props) { return <svg {...base} {...props}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg> }
