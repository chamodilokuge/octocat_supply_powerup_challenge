// SupplierBrowser — lists suppliers with basic search/filter
// Added as part of the supplier-facing browse view.
import { useState, useEffect } from 'react';
import axios from 'axios';
import { api } from '../../../api/config';

// ⚠️ anti-pattern ❼ — interface duplicated locally instead of imported from shared DTO
interface Supplier {
  supplierId: number;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  status: string;
}

// ⚠️ anti-pattern ❼ — `any` in the sort helper return type
function sortSuppliers(suppliers: any[], field: string): any[] {
  return [...suppliers].sort((a, b) => (a[field] > b[field] ? 1 : -1));
}

export default function SupplierBrowser() {
  // ⚠️ anti-pattern ❽ — all state (fetch + filter + sort + UI) lives in one component
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('name');
  const [loading, setLoading] = useState(false);

  // ⚠️ anti-pattern ❶ — direct useEffect + axios instead of React Query
  useEffect(() => {
    setLoading(true);
    axios
      .get(`${api.baseURL}${api.endpoints.suppliers}`)
      .then((res) => {
        setSuppliers(res.data);
      })
      .catch((err) => console.error('Failed to fetch suppliers', err))
      .finally(() => setLoading(false));
  }, []);

  const filtered = sortSuppliers(
    suppliers.filter((s) => s.name.toLowerCase().includes(search.toLowerCase())),
    sortField,
  );

  if (loading) return <p className="p-4">Loading suppliers…</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Suppliers</h1>

      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded px-3 py-2 flex-1"
        />
        <select
          value={sortField}
          // ⚠️ anti-pattern ❸ — inline arrow function on every render
          onChange={(e) => setSortField(e.target.value)}
          className="border rounded px-3 py-2"
        >
          <option value="name">Sort: Name</option>
          <option value="status">Sort: Status</option>
        </select>
      </div>

      <ul className="divide-y">
        {filtered.map((supplier) => (
          // ⚠️ anti-pattern ❸ — inline arrow function passed as onClick on each list child
          // ⚠️ anti-pattern ❹ — child not wrapped in React.memo; re-renders on every keystroke
          <li
            key={supplier.supplierId}
            className="py-3 flex justify-between items-center cursor-pointer hover:bg-gray-50"
            onClick={() => alert(`Selected: ${supplier.name}`)}
          >
            <div>
              <p className="font-medium">{supplier.name}</p>
              <p className="text-sm text-gray-500">{supplier.contactPerson} · {supplier.email}</p>
            </div>
            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700">
              {supplier.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
