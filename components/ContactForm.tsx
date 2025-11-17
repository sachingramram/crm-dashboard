import React, { useState } from "react";
import { Contact } from "../types";

type Props = {
  initial?: Partial<Contact>;
  onCancel: () => void;
  onSave: (c: Contact) => void;
};

export default function ContactForm({ initial = {}, onCancel, onSave }: Props) {
  const [name, setName] = useState(initial.name || "");
  const [email, setEmail] = useState(initial.email || "");
  const [phone, setPhone] = useState(initial.phone || "");
  const [company, setCompany] = useState(initial.company || "");
  const [role, setRole] = useState(initial.role || "");
  const [notes, setNotes] = useState(initial.notes || "");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const id = (initial as Contact).id || `c_${Date.now()}`;
    const createdAt = (initial as Contact)?.createdAt || new Date().toISOString();
    const contact: Contact = { id, name, email, phone, company, role, notes, createdAt };
    onSave(contact);
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium">Name</label>
        <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-md px-3 py-2" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border rounded-md px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-md px-3 py-2" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium">Company</label>
          <input value={company} onChange={(e) => setCompany(e.target.value)} className="w-full border rounded-md px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Role</label>
          <input value={role} onChange={(e) => setRole(e.target.value)} className="w-full border rounded-md px-3 py-2" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium">Notes</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full border rounded-md px-3 py-2" />
      </div>

      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded-md">Cancel</button>
        <button type="submit" className="px-4 py-2 bg-accent text-white rounded-md">Save</button>
      </div>
    </form>
  );
}
