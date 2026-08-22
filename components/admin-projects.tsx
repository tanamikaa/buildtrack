import { assignWorkerToProject, createProject, removeWorkerFromProject, updateProject } from "@/lib/actions";

type Project = {
  id: string;
  name: string;
  client_name: string | null;
  location: string | null;
  description: string | null;
  start_date: string | null;
  expected_end_date: string | null;
  status: string;
  budget: number;
  manager_id: string | null;
};
type Person = { id: string; full_name: string; role?: string; phone?: string | null; is_active?: boolean };
type Assignment = { id: string; worker_id: string; project_id: string; daily_wage: number; status: string; profiles: { full_name: string } | { full_name: string }[] | null };

const input = "rounded-lg border px-3 py-2 text-sm";

export function AdminProjects({ projects, workers, managers, assignments }: { projects: Project[]; workers: Person[]; managers: Person[]; assignments: Assignment[] }) {
  return <div className="space-y-6">
    <form action={createProject} className="grid gap-3 rounded-xl border bg-white p-5 md:grid-cols-3">
      <input required name="name" placeholder="Project name" className={input}/>
      <input name="client_name" placeholder="Client name" className={input}/>
      <input name="location" placeholder="Location / site" className={input}/>
      <input required name="budget" type="number" min="0" placeholder="Budget" className={input}/>
      <select name="status" className={input}><option value="planning">Planning</option><option value="active">Active</option><option value="paused">Paused</option><option value="completed">Completed</option></select>
      <select name="manager_id" className={input}><option value="">No manager assigned</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.full_name} ({manager.role?.replace("_", " ")})</option>)}</select>
      <input name="start_date" type="date" className={input}/><input name="expected_end_date" type="date" className={input}/>
      <input name="description" placeholder="Description" className={input}/>
      <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-medium text-white">Add project</button>
    </form>
    {projects.map((project) => {
      const projectAssignments = assignments.filter((assignment) => assignment.project_id === project.id && assignment.status === "active");
      return <section key={project.id} className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2"><div><h2 className="text-lg font-bold">{project.name}</h2><p className="text-sm text-slate-500">{project.location || "No site location"}</p></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize text-slate-600">{project.status}</span></div>
        <form action={updateProject} className="grid gap-3 border-t pt-4 md:grid-cols-3">
          <input type="hidden" name="project_id" value={project.id}/><input required name="name" defaultValue={project.name} className={input}/><input name="client_name" defaultValue={project.client_name ?? ""} placeholder="Client name" className={input}/><input name="location" defaultValue={project.location ?? ""} placeholder="Location / site" className={input}/><input required name="budget" type="number" min="0" defaultValue={project.budget} className={input}/><select name="status" defaultValue={project.status} className={input}><option value="planning">Planning</option><option value="active">Active</option><option value="paused">Paused</option><option value="completed">Completed</option></select><select name="manager_id" defaultValue={project.manager_id ?? ""} className={input}><option value="">No manager assigned</option>{managers.map((manager) => <option key={manager.id} value={manager.id}>{manager.full_name} ({manager.role?.replace("_", " ")})</option>)}</select><input name="start_date" type="date" defaultValue={project.start_date ?? ""} className={input}/><input name="expected_end_date" type="date" defaultValue={project.expected_end_date ?? ""} className={input}/><input name="description" defaultValue={project.description ?? ""} placeholder="Description" className={input}/><button className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">Save project</button>
        </form>
        <div className="mt-5 border-t pt-4"><div className="flex items-center justify-between"><h3 className="font-semibold">Assigned workers</h3><span className="text-xs text-slate-500">{projectAssignments.length} active</span></div>
          {projectAssignments.length ? <ul className="mt-3 divide-y rounded-lg border">{projectAssignments.map((assignment) => { const workerName = Array.isArray(assignment.profiles) ? assignment.profiles[0]?.full_name : assignment.profiles?.full_name; return <li key={assignment.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-3 text-sm"><span className="font-medium">{workerName ?? "Worker"}</span><span className="text-slate-500">₹{Number(assignment.daily_wage).toLocaleString("en-IN")} / day</span><form action={removeWorkerFromProject}><input type="hidden" name="assignment_id" value={assignment.id}/><button className="text-xs font-medium text-red-700 hover:underline">Remove</button></form></li>; })}</ul> : <p className="mt-3 rounded-lg border border-dashed px-3 py-4 text-sm text-slate-500">No workers assigned.</p>}
          <form action={assignWorkerToProject} className="mt-3 flex flex-wrap gap-2"><input type="hidden" name="project_id" value={project.id}/><select required name="worker_id" className={input}><option value="">Assign worker</option>{workers.map((worker) => <option key={worker.id} value={worker.id}>{worker.full_name}</option>)}</select><input required name="daily_wage" type="number" min="0" placeholder="Daily wage" className={`${input} w-32`}/><button className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-semibold text-slate-950">Assign worker</button></form>
        </div>
      </section>;
    })}
    {!projects.length ? <p className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-500">No projects yet.</p> : null}
  </div>;
}
