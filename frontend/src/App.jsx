import { useMemo, useState } from "react";

function App() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    description: "",
    price: "",
    quantity: "",
  });
  const [editingId, setEditingId] = useState(null);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return products;
    }

    return products.filter((product) => {
      return (
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        String(product.id).includes(query)
      );
    });
  }, [products, searchTerm]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ id: "", name: "", description: "", price: "", quantity: "" });
    setEditingId(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextProduct = {
      id: Number(formData.id),
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      quantity: Number(formData.quantity),
    };

    if (
      !nextProduct.id ||
      !nextProduct.name ||
      !nextProduct.description ||
      Number.isNaN(nextProduct.price) ||
      Number.isNaN(nextProduct.quantity)
    ) {
      return;
    }

    if (editingId !== null) {
      setProducts((prev) =>
        prev.map((product) => (product.id === editingId ? nextProduct : product)),
      );
      resetForm();
      return;
    }

    const idExists = products.some((product) => product.id === nextProduct.id);
    if (idExists) {
      return;
    }

    setProducts((prev) => [nextProduct, ...prev]);
    resetForm();
  };

  const handleDelete = (id) => {
    setProducts((prev) => prev.filter((product) => product.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      id: String(product.id),
      name: product.name,
      description: product.description,
      price: String(product.price),
      quantity: String(product.quantity),
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950 p-4 text-slate-100 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <Header
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          productCount={products.length}
        />

        <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
          <main className="space-y-6">
            <AddProductForm
              formData={formData}
              onInputChange={handleInputChange}
              onSubmit={handleSubmit}
              isEditing={editingId !== null}
            />
            <ProductTable
              products={filteredProducts}
              hasActiveSearch={Boolean(searchTerm.trim())}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          </main>
          <SidebarCard />
        </div>
      </div>
    </div>
  );
}







function Header({ searchTerm, onSearchChange, productCount }) {
  return (
    <header className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-lg shadow-indigo-900/20 backdrop-blur-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Abdullah Track
          </h1>
          
          <p className="mt-1 text-sm text-indigo-100/80">
            Total Products:{" "}
            <span className="font-semibold text-white">{productCount}</span>
          </p>
        </div>
        <div className="w-full sm:max-w-xs">
          <input
            type="text"
            placeholder="Search by id, name, description..."
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            className="w-full rounded-xl border border-white/25 bg-white/90 px-4 py-2.5 text-sm text-slate-700 shadow-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-300"
          />
        </div>
      </div>
    </header>
  );
}

function AddProductForm({ formData, onInputChange, onSubmit, isEditing }) {
  return (
    <section className="rounded-2xl bg-white p-5 text-slate-700 shadow-xl shadow-black/10 sm:p-6">
      <h2 className="text-xl font-semibold text-slate-800">Add Product</h2>
      <form onSubmit={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
        <InputField
          label="ID"
          name="id"
          type="number"
          value={formData.id}
          onChange={onInputChange}
        />
        <InputField
          label="Name"
          name="name"
          type="text"
          value={formData.name}
          onChange={onInputChange}
        />
        <InputField
          label="Description"
          name="description"
          type="text"
          value={formData.description}
          onChange={onInputChange}
        />
        <InputField
          label="Price"
          name="price"
          type="number"
          value={formData.price}
          onChange={onInputChange}
        />
        <InputField
          label="Quantity"
          name="quantity"
          type="number"
          value={formData.quantity}
          onChange={onInputChange}
        />
        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:scale-[1.02] hover:from-purple-500 hover:to-indigo-500 active:scale-[0.98]"
          >
            {isEditing ? "Update" : "Add"}
          </button>
        </div>
      </form>
    </section>
  );
}

function InputField({ label, name, type, value, onChange }) {
  return (
    <label className="text-sm">
      <span className="mb-1.5 block font-medium text-slate-600">{label}</span>
      <input
        required
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100"
      />
    </label>
  );
}

function ProductTable({ products, hasActiveSearch, onEdit, onDelete }) {
  const emptyMessage = hasActiveSearch
    ? "No products match your search."
    : "No products yet. Add one above or load them from your API.";

  return (
    <section className="rounded-2xl bg-white p-5 text-slate-700 shadow-xl shadow-black/10 sm:p-6">
      <h2 className="text-xl font-semibold text-slate-800">Product Listings</h2>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-3 py-3">ID</th>
              <th className="px-3 py-3">Name</th>
              <th className="px-3 py-3">Description</th>
              <th className="px-3 py-3">Price</th>
              <th className="px-3 py-3">Quantity</th>
              <th className="px-3 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length ? (
              products.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-3 py-8 text-center text-sm text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ProductRow({ product, onEdit, onDelete }) {
  return (
    <tr className="border-b border-slate-100 transition hover:bg-slate-50">
      <td className="px-3 py-3 text-sm">{product.id}</td>
      <td className="px-3 py-3 text-sm font-medium text-slate-800">{product.name}</td>
      <td className="px-3 py-3 text-sm">{product.description}</td>
      <td className="px-3 py-3 text-sm font-semibold text-purple-600">${product.price}</td>
      <td className="px-3 py-3 text-sm">
        <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-700">
          {product.quantity}
        </span>
      </td>
      <td className="px-3 py-3 text-sm">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onEdit(product)}
            className="rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-400 active:scale-95"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(product.id)}
            className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-400 active:scale-95"
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

function SidebarCard() {
  return (
    <aside className="h-fit rounded-2xl border border-white/15 bg-white/10 p-6 shadow-lg shadow-indigo-900/20 backdrop-blur-md">
      <h3 className="text-lg font-semibold text-white">Track. Manage. Grow.</h3>
      <p className="mt-2 text-sm leading-6 text-indigo-100/85">
        Keep your product flow organized with a clean workflow designed for modern
        teams. Add, review, and update stock in seconds.
      </p>
      <div className="mt-5 rounded-xl bg-white/15 p-4 text-sm text-indigo-50">
        Built for a minimal, professional inventory dashboard experience.
      </div>
    </aside>
  );
}

export default App;
