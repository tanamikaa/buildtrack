"use client";

import { useMemo, useState } from "react";

type Project = { id: string; name: string; status: string; location: string | null; workerCount: number; workerIds: string[]; expenseTotal: number };
type Attendance = { projectId: string; projectName: string; workerName: string; status: string; attendanceDate: string };
type Salary = { projectId: string | null; workerName: string; daysWorked: number; grossSalary: number; advancesTaken: number };
type Expense = { id: string; projectId: string | null; projectName: string; category: string; description: string | null; amount: number; expenseDate: string };
type Advance = { id: string; projectId: string | null; projectName: string; workerName: string; amount: number; advanceDate: string; reason: string | null };

const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export function ReportSummary({ projects, attendance, salaries, expenses, advances, initialMonth, totalWorkers: totalWorkersOverride }: { projects: Project[]; attendance: Attendance[]; salaries: Salary[]; expenses: Expense[]; advances: Advance[]; initialMonth: string; totalWorkers?: number }) {
  const [projectId, setProjectId] = useState("all");
  const [month, setMonth] = useState(initialMonth);
  const visibleProjects = useMemo(() => projectId === "all" ? projects : projects.filter((project) => project.id === projectId), [projects, projectId]);
  const visibleExpenses = useMemo(() => expenses.filter((expense) => (projectId === "all" || expense.projectId === projectId) && (!month || expense.expenseDate.startsWith(month))), [expenses, projectId, month]);
  const projectAdvances = useMemo(() => advances.filter((advance) => projectId === "all" || advance.projectId === projectId), [advances, projectId]);
  const visibleAdvances = useMemo(() => projectAdvances.filter((advance) => !month || advance.advanceDate.startsWith(month)), [projectAdvances, month]);
  const visibleAttendance = useMemo(() => attendance.filter((entry) => (projectId === "all" || entry.projectId === projectId) && (!month || entry.attendanceDate.startsWith(month))), [attendance, projectId, month]);
  const visibleSalaries = useMemo(() => salaries.filter((salary) => projectId === "all" || salary.projectId === projectId), [salaries, projectId]);
  const activeProjects = visibleProjects.filter((project) => project.status === "active").length;
  const totalWorkers = projectId === "all" && totalWorkersOverride !== undefined ? totalWorkersOverride : new Set(visibleProjects.flatMap((project) => project.workerIds)).size;
  const expenseTotal = visibleExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const advanceTotal = projectAdvances.reduce((sum, advance) => sum + advance.amount, 0);
  const salaryGross = visibleSalaries.reduce((sum, salary) => sum + salary.grossSalary, 0);
  const salaryPayable = salaryGross - advanceTotal;
  const attendanceCounts = visibleAttendance.reduce<Record<string, number>>((counts, entry) => { counts[entry.status] = (counts[entry.status] ?? 0) + 1; return counts; }, {});

  return <div className="space-y-6">
    <div className="flex flex-wrap gap-3 rounded-xl border bg-white p-4"><select value={projectId} onChange={(event) => setProjectId(event.target.value)} className="rounded-lg border px-3 py-2 text-sm"><option value="all">All projects</option>{projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select><input type="month" value={month} onChange={(event) => setMonth(event.target.value)} className="rounded-lg border px-3 py-2 text-sm"/><button type="button" onClick={() => { setProjectId("all"); setMonth(initialMonth); }} className="rounded-lg border px-3 py-2 text-sm text-slate-600">Reset filters</button></div>
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5"><Card label="Active projects" value={activeProjects}/><Card label="Total workers" value={totalWorkers}/><Card label="Monthly expenses" value={money(expenseTotal)}/><Card label="Total advances" value={money(advanceTotal)}/><Card label="Salary payable" value={money(salaryPayable)}/></div>
    <div className="grid gap-6 xl:grid-cols-2"><Section title="Project summary"><Table headers={["Project", "Status", "Workers", "Expenses"]} rows={visibleProjects.map((project) => [project.name, project.status, project.workerCount, money(visibleExpenses.filter((expense) => expense.projectId === project.id).reduce((sum, expense) => sum + expense.amount, 0))])}/></Section><Section title="Attendance summary"><Table headers={["Status", "Count"]} rows={Object.entries(attendanceCounts).map(([status, count]) => [status.replace("_", " "), count])}/></Section></div>
    <Section title="Worker salary summary"><Table headers={["Worker", "Days", "Gross", "Advances", "Net payable"]} rows={visibleSalaries.map((salary) => [salary.workerName, salary.daysWorked, money(salary.grossSalary), money(salary.advancesTaken), money(salary.grossSalary - salary.advancesTaken)])}/></Section>
    <div className="grid gap-6 xl:grid-cols-2"><Section title="Recent expenses"><Table headers={["Date", "Project", "Category", "Description", "Amount"]} rows={visibleExpenses.slice(0, 20).map((expense) => [expense.expenseDate, expense.projectName, expense.category, expense.description || "-", money(expense.amount)])}/></Section><Section title="Recent advances"><Table headers={["Date", "Worker", "Project", "Reason", "Amount"]} rows={visibleAdvances.slice(0, 20).map((advance) => [advance.advanceDate, advance.workerName, advance.projectName, advance.reason || "-", money(advance.amount)])}/></Section></div>
  </div>;
}

function Card({ label, value }: { label: string; value: string | number }) { return <article className="rounded-xl border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></article>; }
function Section({ title, children }: { title: string; children: React.ReactNode }) { return <section className="rounded-xl border bg-white p-5 shadow-sm"><h2 className="font-bold">{title}</h2><div className="mt-4">{children}</div></section>; }
function Table({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) { return <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr>{headers.map((header) => <th key={header} className="px-3 py-2 font-medium">{header}</th>)}</tr></thead><tbody>{rows.length ? rows.map((row, index) => <tr key={index} className="border-t">{row.map((value, cell) => <td key={cell} className="px-3 py-2">{value}</td>)}</tr>) : <tr><td colSpan={headers.length} className="px-3 py-6 text-center text-slate-500">No records found.</td></tr>}</tbody></table></div>; }
