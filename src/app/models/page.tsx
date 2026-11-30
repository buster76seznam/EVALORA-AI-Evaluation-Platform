"use client";
import * as React from "react";
import { Search, Plus, Cpu, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

import { useAppStore } from "@/lib/app-store";
import { toast } from "@/components/notifications";
import type { Model, ModelProvider } from "@/types";

export default function ModelsPage() {
  const { models, addModel, updateModel, removeModel, runs } = useAppStore();
  const [search, setSearch] = React.useState("");
  const [providerFilter, setProviderFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const pageSize = 8;
  const [openAdd, setOpenAdd] = React.useState(false);
  const [editId, setEditId] = React.useState<string | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ name: "", displayName: "", provider: "openai" as ModelProvider, description: "" });

  const filtered = models.filter((m) => {
    const ms = m.name.toLowerCase().includes(search.toLowerCase()) || m.displayName.toLowerCase().includes(search.toLowerCase());
    const mp = providerFilter === "all" || m.provider === providerFilter;
    const mst = statusFilter === "all" || m.status === statusFilter;
    return ms && mp && mst;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const resetForm = () => setForm({ name: "", displayName: "", provider: "openai", description: "" });

  const handleAdd = () => {
    if (!form.name || !form.displayName) { toast("Name and display name required", { variant: "destructive" }); return; }
    const m: Model = {
      id: form.name.toLowerCase().replace(/\s+/g, "-"),
      name: form.name,
      provider: form.provider,
      displayName: form.displayName,
      description: form.description,
      overallScore: 0, accuracy: 0, reasoning: 0, instructionFollowing: 0, factuality: 0,
      latencyMs: 0, costPerEval: 0, status: "active", trend: 0,
    };
    addModel(m);
    setOpenAdd(false);
    resetForm();
    toast("Model added");
  };

  const handleEditSave = () => {
    if (!editId) return;
    updateModel(editId, { displayName: form.displayName, description: form.description, provider: form.provider });
    setEditId(null);
    resetForm();
    toast("Model updated");
  };

  const handleDelete = () => {
    if (!deleteId) return;
    const referenced = runs.some((r) => r.modelId === deleteId);
    if (referenced) {
      updateModel(deleteId, { status: "deprecated" });
      toast("Model referenced by runs; deactivated instead");
    } else {
      removeModel(deleteId);
      toast("Model deleted");
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Models</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage AI models available for evaluation.</p>
        </div>
        <Button onClick={() => setOpenAdd(true)} iconLeft={<Plus className="h-4 w-4" />}>Add Model</Button>
      </div>

      <Card>
        <CardHeader className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          <CardTitle className="text-base">All Models</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search..." className="pl-8 w-48" />
            </div>
            <select value={providerFilter} onChange={(e) => { setProviderFilter(e.target.value); setPage(1); }} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
              <option value="all">All providers</option>
              <option value="anthropic">Anthropic</option>
              <option value="openai">OpenAI</option>
              <option value="google">Google</option>
              <option value="meta">Meta</option>
              <option value="xai">xAI</option>
              <option value="cohere">Cohere</option>
            </select>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="beta">Beta</option>
              <option value="deprecated">Deprecated</option>
            </select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Score</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{m.displayName}</div>
                        <div className="text-xs text-muted-foreground">{m.name}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{m.provider}</TableCell>
                  <TableCell><Badge variant={m.status === "active" ? "default" : "secondary"}>{m.status}</Badge></TableCell>
                  <TableCell>{m.overallScore}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button size="sm" variant="ghost" onClick={() => { setEditId(m.id); setForm({ name: m.name, displayName: m.displayName, provider: m.provider, description: m.description ?? "" }); }}><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => setDeleteId(m.id)}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
            <div className="space-x-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</Button>
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={openAdd} onOpenChange={setOpenAdd} title="Add Model">
        <DialogContent>
          <div className="space-y-3">
            <Input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input placeholder="Display name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
            <select value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value as ModelProvider })} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
              <option value="anthropic">Anthropic</option>
              <option value="openai">OpenAI</option>
              <option value="google">Google</option>
              <option value="meta">Meta</option>
              <option value="xai">xAI</option>
              <option value="cohere">Cohere</option>
            </select>
            <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenAdd(false)}>Cancel</Button>
            <Button onClick={handleAdd}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editId} onOpenChange={(o) => { if (!o) setEditId(null); }} title="Edit Model">
        <DialogContent>
          <div className="space-y-3">
            <Input placeholder="Display name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
            <select value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value as ModelProvider })} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
              <option value="anthropic">Anthropic</option>
              <option value="openai">OpenAI</option>
              <option value="google">Google</option>
              <option value="meta">Meta</option>
              <option value="xai">xAI</option>
              <option value="cohere">Cohere</option>
            </select>
            <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditId(null)}>Cancel</Button>
            <Button onClick={handleEditSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteId} onOpenChange={(o) => { if (!o) setDeleteId(null); }} title="Delete model?">
        <DialogContent>
          <p className="text-sm text-muted-foreground">If referenced by runs, it will be deactivated instead.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
