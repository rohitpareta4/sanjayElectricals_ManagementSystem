
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const API_URL = "http://127.0.0.1:8000";
const LOW_STOCK_LIMIT = 5;

interface Product {
  id: number;
  name: string;
  category: string;
  stock: number;
  purchase_price: number;
  selling_price: number;
}

interface ProductForm {
  name: string;
  category: string;
  stock: number;
  purchase_price: number;
  selling_price: number;
}

type ProductField =
  | "name"
  | "category"
  | "stock"
  | "purchase_price"
  | "selling_price";

type SortField = ProductField | "id";
type VoiceLanguage = "hi-IN" | "en-IN";

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionResultList {
  0: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

const emptyForm: ProductForm = {
  name: "",
  category: "General",
  stock: 0,
  purchase_price: 0,
  selling_price: 0,
};

const currency = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState<ProductForm>({ ...emptyForm });
  const [editForm, setEditForm] = useState<ProductForm>({ ...emptyForm });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");

  const [sortField, setSortField] = useState<SortField>("id");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const [voiceLanguage, setVoiceLanguage] =
    useState<VoiceLanguage>("hi-IN");

  const loadProducts = useCallback(async () => {
    setFetching(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/products`);

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data: Product[] = await response.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError("Backend se connection nahi ho pa raha. Check FastAPI server.");
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  // ADD PRODUCT
  async function addProduct() {
    if (!newProduct.name.trim()) {
      alert("Please enter a product name.");
      return;
    }

    if (
      newProduct.stock < 0 ||
      newProduct.purchase_price < 0 ||
      newProduct.selling_price < 0
    ) {
      alert("Values cannot be negative.");
      return;
    }

    setLoading(true);
    setNotice("");

    try {
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProduct,
          name: newProduct.name.trim(),
          category: newProduct.category.trim() || "General",
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const savedProduct: Product = await response.json();

      setProducts((previous) => [...previous, savedProduct]);
      setNewProduct({ ...emptyForm });
      setNotice("Product added successfully.");
    } catch (err) {
      console.error(err);
      alert("Unable to add product. Check the backend.");
    } finally {
      setLoading(false);
    }
  }

  // START FULL EDIT
  function startEditing(product: Product) {
    setEditingId(product.id);

    setEditForm({
      name: product.name,
      category: product.category || "General",
      stock: product.stock,
      purchase_price: product.purchase_price,
      selling_price: product.selling_price,
    });
  }

  // SAVE FULL EDIT
  async function saveEdit() {
    if (!editForm.name.trim()) {
      alert("Product name cannot be empty.");
      return;
    }

    if (
      editForm.stock < 0 ||
      editForm.purchase_price < 0 ||
      editForm.selling_price < 0
    ) {
      alert("Values cannot be negative.");
      return;
    }

    if (editingId === null) return;

    setSavingEdit(true);

    try {
      const response = await fetch(`${API_URL}/products/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editForm,
          name: editForm.name.trim(),
          category: editForm.category.trim() || "General",
        }),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const updatedProduct: Product = await response.json();

      setProducts((previous) =>
        previous.map((product) =>
          product.id === editingId ? updatedProduct : product
        )
      );

      setEditingId(null);
      setEditForm({ ...emptyForm });
      setNotice("Product updated successfully.");
    } catch (err) {
      console.error(err);
      alert("Unable to update product. Check the backend.");
    } finally {
      setSavingEdit(false);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm({ ...emptyForm });
  }

  // DELETE PRODUCT
  async function deleteProduct(productId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/products/${productId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      setProducts((previous) =>
        previous.filter((product) => product.id !== productId)
      );

      if (editingId === productId) cancelEdit();

      setNotice("Product deleted successfully.");
    } catch (err) {
      console.error(err);
      alert("Unable to delete product.");
    }
  }

  // INLINE CELL UPDATE
  async function updateProductField(
    product: Product,
    field: ProductField,
    rawValue: string
  ) {
    const value =
      field === "stock" ||
      field === "purchase_price" ||
      field === "selling_price"
        ? Number(rawValue)
        : rawValue.trim();

    if (field === "name" && !String(value).trim()) {
      throw new Error("Product name cannot be empty.");
    }

    if (
      (field === "stock" ||
        field === "purchase_price" ||
        field === "selling_price") &&
      (!Number.isFinite(Number(value)) || Number(value) < 0)
    ) {
      throw new Error("Please enter a valid non-negative number.");
    }

    const updatedProduct = {
      ...product,
      [field]: value,
    };

    const response = await fetch(`${API_URL}/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedProduct),
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }

    const savedProduct: Product = await response.json();

    setProducts((previous) =>
      previous.map((item) =>
        item.id === product.id ? savedProduct : item
      )
    );

    setNotice("Cell saved.");
  }

  // FILTER AND SORT
  const categories = useMemo(
    () =>
      Array.from(
        new Set(products.map((product) => product.category || "General"))
      ).sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        String(product.id).includes(query);

      const matchesCategory =
        categoryFilter === "All" ||
        product.category === categoryFilter;

      const matchesStock =
        stockFilter === "All" ||
        (stockFilter === "Low Stock" && product.stock <= LOW_STOCK_LIMIT) ||
        (stockFilter === "In Stock" && product.stock > LOW_STOCK_LIMIT);

      return matchesSearch && matchesCategory && matchesStock;
    });

    return [...filtered].sort((a, b) => {
      const first = a[sortField];
      const second = b[sortField];

      let comparison: number;

      if (typeof first === "string" && typeof second === "string") {
        comparison = first.localeCompare(second);
      } else {
        comparison = Number(first) - Number(second);
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [
    products,
    search,
    categoryFilter,
    stockFilter,
    sortField,
    sortDirection,
  ]);

  function changeSort(field: SortField) {
    if (sortField === field) {
      setSortDirection((previous) =>
        previous === "asc" ? "desc" : "asc"
      );
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  }

  // DASHBOARD CALCULATIONS
  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const stockValue = products.reduce(
    (total, product) =>
      total + product.stock * product.purchase_price,
    0
  );

  const sellingValue = products.reduce(
    (total, product) =>
      total + product.stock * product.selling_price,
    0
  );

  const lowStock = products.filter(
    (product) => product.stock <= LOW_STOCK_LIMIT
  ).length;

  // EXPORT CSV
  function exportCSV() {
    if (filteredProducts.length === 0) {
      alert("There are no products to export.");
      return;
    }

    const headers = [
      "ID",
      "Product Name",
      "Category",
      "Stock",
      "Purchase Price",
      "Selling Price",
      "Stock Purchase Value",
    ];

    const rows = filteredProducts.map((product) => [
      product.id,
      product.name,
      product.category,
      product.stock,
      product.purchase_price,
      product.selling_price,
      product.stock * product.purchase_price,
    ]);

    const escapeCSV = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "sanjay-electricals-inventory.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 bg-slate-950 p-6 text-white md:block">
          <h1 className="text-2xl font-bold">
            Sanjay <span className="text-amber-400">Electricals</span>
          </h1>

          <p className="mt-2 text-xs text-slate-400">
            SHOP MANAGEMENT SYSTEM
          </p>

          <div className="mt-12 rounded-lg bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950">
            Dashboard & Inventory
          </div>

          <div className="mt-4 space-y-2 text-sm text-slate-400">
            <p className="rounded-lg px-4 py-3">Sales — Coming next</p>
            <p className="rounded-lg px-4 py-3">Purchases — Coming next</p>
            <p className="rounded-lg px-4 py-3">Customers — Coming next</p>
            <p className="rounded-lg px-4 py-3">Expenses — Coming next</p>
            <p className="rounded-lg px-4 py-3">Reports — Coming next</p>
          </div>

          <p className="mt-16 text-xs text-slate-500">Version 1.3</p>
        </aside>

        {/* MAIN */}
        <section className="min-w-0 flex-1 p-4 md:p-8">

          {/* HEADER */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Welcome back!</p>
              <h2 className="text-3xl font-bold">Dashboard</h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage your electrical shop in one place.
              </p>
            </div>

            <button
              onClick={() => void loadProducts()}
              disabled={fetching}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
            >
              {fetching ? "Refreshing..." : "↻ Refresh"}
            </button>
          </header>

          {/* VOICE LANGUAGE SELECTOR */}
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <span className="text-sm font-semibold text-slate-700">
              🎤 Voice Input Language
            </span>

            <select
              value={voiceLanguage}
              onChange={(event) =>
                setVoiceLanguage(event.target.value as VoiceLanguage)
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
            >
              <option value="hi-IN">Hindi</option>
              <option value="en-IN">English</option>
            </select>

            <span className="text-xs text-slate-500">
              Select language before using the microphone.
            </span>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mb-5 rounded-lg bg-red-100 p-4 text-sm text-red-700">
              {error}
              <button
                onClick={() => void loadProducts()}
                className="ml-3 font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {notice && (
            <div className="mb-5 flex items-center justify-between rounded-lg bg-green-100 px-4 py-3 text-sm text-green-800">
              {notice}
              <button
                onClick={() => setNotice("")}
                className="ml-4 font-bold"
                aria-label="Dismiss message"
              >
                ×
              </button>
            </div>
          )}

          {/* ADD PRODUCT */}
          <div className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xl font-bold">Add New Product</h3>
            <p className="mt-1 text-sm text-slate-500">
              Enter product details or use the microphone.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormInput
                label="Product Name"
                value={newProduct.name}
                voiceLanguage={voiceLanguage}
                onChange={(value) =>
                  setNewProduct({ ...newProduct, name: value })
                }
              />

              <FormInput
                label="Category"
                value={newProduct.category}
                voiceLanguage={voiceLanguage}
                onChange={(value) =>
                  setNewProduct({ ...newProduct, category: value })
                }
              />

              <FormInput
                label="Initial Stock"
                type="number"
                value={newProduct.stock}
                voiceLanguage={voiceLanguage}
                onChange={(value) =>
                  setNewProduct({ ...newProduct, stock: Number(value) })
                }
              />

              <FormInput
                label="Purchase Price (₹)"
                type="number"
                value={newProduct.purchase_price}
                voiceLanguage={voiceLanguage}
                onChange={(value) =>
                  setNewProduct({
                    ...newProduct,
                    purchase_price: Number(value),
                  })
                }
              />

              <FormInput
                label="Selling Price (₹)"
                type="number"
                value={newProduct.selling_price}
                voiceLanguage={voiceLanguage}
                onChange={(value) =>
                  setNewProduct({
                    ...newProduct,
                    selling_price: Number(value),
                  })
                }
              />
            </div>

            <button
              onClick={() => void addProduct()}
              disabled={loading}
              className="mt-5 rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
            >
              {loading ? "Saving..." : "+ Add Product"}
            </button>
          </div>

          {/* DASHBOARD CARDS */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Products"
              value={products.length.toLocaleString("en-IN")}
              subtitle="Products in inventory"
            />

            <StatCard
              title="Total Stock Units"
              value={totalStock.toLocaleString("en-IN")}
              subtitle="Units available"
            />

            <StatCard
              title="Stock Purchase Value"
              value={currency(stockValue)}
              subtitle="At purchase price"
            />

            <StatCard
              title="Low Stock Items"
              value={lowStock.toString()}
              subtitle={`${LOW_STOCK_LIMIT} or fewer units`}
            />
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Potential selling value of current stock
            </p>
            <p className="mt-1 text-2xl font-bold">
              {currency(sellingValue)}
            </p>
          </div>

          {/* INVENTORY */}
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold">Inventory Management</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Double-click a cell to edit. Use its microphone for voice input.
                </p>
              </div>

              <button
                onClick={exportCSV}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                ↓ Export CSV
              </button>
            </div>

            {/* SEARCH AND FILTERS */}
            <div className="mb-5 grid gap-3 md:grid-cols-3">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, category or ID..."
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-amber-500"
              />

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-amber-500"
              >
                <option value="All">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <select
                value={stockFilter}
                onChange={(event) => setStockFilter(event.target.value)}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-amber-500"
              >
                <option value="All">All Stock Status</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
              </select>
            </div>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <p>
                Showing {filteredProducts.length} of {products.length} products
              </p>
              <p>Tip: Use Arrow keys and Tab to move between cells.</p>
            </div>

            {/* TABLE */}
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[1150px] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-100 text-slate-600">
                  <tr>
                    <SortHeader label="ID" field="id" onSort={changeSort} />
                    <SortHeader label="Product Name" field="name" onSort={changeSort} />
                    <SortHeader label="Category" field="category" onSort={changeSort} />
                    <SortHeader label="Stock" field="stock" onSort={changeSort} />
                    <SortHeader label="Purchase Price" field="purchase_price" onSort={changeSort} />
                    <SortHeader label="Selling Price" field="selling_price" onSort={changeSort} />
                    <th className="p-3">Stock Value</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {fetching ? (
                    <tr>
                      <td colSpan={9} className="p-10 text-center text-slate-500">
                        Loading products...
                      </td>
                    </tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-10 text-center text-slate-500">
                        No products found.
                      </td>
                    </tr>
                  ) : (
                    filteredProducts.map((product, rowIndex) => (
                      <tr
                        key={product.id}
                        className={`border-t border-slate-200 ${
                          rowIndex % 2 === 0 ? "bg-white" : "bg-slate-50"
                        } hover:bg-amber-50`}
                      >
                        <td className="p-2 text-slate-500">{product.id}</td>

                        <td className="p-1">
                          <InlineEditableCell
                            value={product.name}
                            rowIndex={rowIndex}
                            colIndex={0}
                            rowCount={filteredProducts.length}
                            voiceLanguage={voiceLanguage}
                            onSave={(value) =>
                              updateProductField(product, "name", value)
                            }
                          />
                        </td>

                        <td className="p-1">
                          <InlineEditableCell
                            value={product.category || "General"}
                            rowIndex={rowIndex}
                            colIndex={1}
                            rowCount={filteredProducts.length}
                            voiceLanguage={voiceLanguage}
                            onSave={(value) =>
                              updateProductField(product, "category", value)
                            }
                          />
                        </td>

                        <td className="p-1">
                          <InlineEditableCell
                            value={product.stock}
                            type="number"
                            rowIndex={rowIndex}
                            colIndex={2}
                            rowCount={filteredProducts.length}
                            voiceLanguage={voiceLanguage}
                            onSave={(value) =>
                              updateProductField(product, "stock", value)
                            }
                          />
                        </td>

                        <td className="p-1">
                          <InlineEditableCell
                            value={product.purchase_price}
                            type="number"
                            displayValue={currency(product.purchase_price)}
                            rowIndex={rowIndex}
                            colIndex={3}
                            rowCount={filteredProducts.length}
                            voiceLanguage={voiceLanguage}
                            onSave={(value) =>
                              updateProductField(product, "purchase_price", value)
                            }
                          />
                        </td>

                        <td className="p-1">
                          <InlineEditableCell
                            value={product.selling_price}
                            type="number"
                            displayValue={currency(product.selling_price)}
                            rowIndex={rowIndex}
                            colIndex={4}
                            rowCount={filteredProducts.length}
                            voiceLanguage={voiceLanguage}
                            onSave={(value) =>
                              updateProductField(product, "selling_price", value)
                            }
                          />
                        </td>

                        <td className="p-3 font-medium">
                          {currency(product.stock * product.purchase_price)}
                        </td>

                        <td className="p-3">
                          <span
                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                              product.stock <= LOW_STOCK_LIMIT
                                ? "bg-red-100 text-red-700"
                                : "bg-green-100 text-green-700"
                            }`}
                          >
                            {product.stock <= LOW_STOCK_LIMIT
                              ? "Low Stock"
                              : "In Stock"}
                          </span>
                        </td>

                        <td className="p-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => startEditing(product)}
                              className="rounded-md bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-200"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => void deleteProduct(product.id)}
                              className="rounded-md bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-200"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* FULL EDIT FORM */}
          {editingId !== null && (
            <div className="mt-8 rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-bold">Edit Product</h3>
              <p className="mt-1 text-sm text-slate-500">
                Update product details using keyboard or voice.
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <FormInput
                  label="Product Name"
                  value={editForm.name}
                  voiceLanguage={voiceLanguage}
                  onChange={(value) =>
                    setEditForm({ ...editForm, name: value })
                  }
                />

                <FormInput
                  label="Category"
                  value={editForm.category}
                  voiceLanguage={voiceLanguage}
                  onChange={(value) =>
                    setEditForm({ ...editForm, category: value })
                  }
                />

                <FormInput
                  label="Stock Quantity"
                  type="number"
                  value={editForm.stock}
                  voiceLanguage={voiceLanguage}
                  onChange={(value) =>
                    setEditForm({ ...editForm, stock: Number(value) })
                  }
                />

                <FormInput
                  label="Purchase Price (₹)"
                  type="number"
                  value={editForm.purchase_price}
                  voiceLanguage={voiceLanguage}
                  onChange={(value) =>
                    setEditForm({
                      ...editForm,
                      purchase_price: Number(value),
                    })
                  }
                />

                <FormInput
                  label="Selling Price (₹)"
                  type="number"
                  value={editForm.selling_price}
                  voiceLanguage={voiceLanguage}
                  onChange={(value) =>
                    setEditForm({
                      ...editForm,
                      selling_price: Number(value),
                    })
                  }
                />
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => void saveEdit()}
                  disabled={savingEdit}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>

                <button
                  onClick={cancelEdit}
                  disabled={savingEdit}
                  className="rounded-lg bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <p className="mt-8 text-center text-xs text-slate-400">
            Sanjay Electricals Management System
          </p>
        </section>
      </div>
    </main>
  );
}

// VOICE INPUT BUTTON
function VoiceButton({
  language,
  onTranscript,
}: {
  language: VoiceLanguage;
  onTranscript: (transcript: string) => void;
}) {
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessage("Voice input is not supported. Please use Chrome or Edge.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    setMessage("");

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.trim();

      if (transcript) {
        onTranscript(transcript);
        setMessage("Voice captured. Please review the value.");
      }
    };

    recognition.onerror = (event) => {
      setListening(false);

      if (event.error === "not-allowed") {
        setMessage("Microphone permission denied. Allow microphone access.");
      } else if (event.error === "no-speech") {
        setMessage("No speech detected. Please try again.");
      } else {
        setMessage(`Voice error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setListening(true);
      setMessage("Listening... Speak now.");
    } catch (error) {
      console.error(error);
      setListening(false);
      setMessage("Could not start microphone. Please try again.");
    }
  }

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onMouseDown={(event) => event.preventDefault()}
        onClick={startListening}
        title="Speak to enter value"
        className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${
          listening
            ? "bg-red-100 text-red-700"
            : "bg-amber-100 text-amber-800 hover:bg-amber-200"
        }`}
      >
        {listening ? "⏹ Stop" : "🎤 Speak"}
      </button>

      {message && (
        <span className="max-w-48 text-xs text-slate-500">
          {message}
        </span>
      )}
    </div>
  );
}

// DASHBOARD CARD
function StatCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{title}</p>
      <h3 className="mt-3 text-2xl font-bold">{value}</h3>
      <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
    </div>
  );
}

// REUSABLE FORM INPUT WITH VOICE
function FormInput({
  label,
  value,
  onChange,
  type = "text",
  voiceLanguage,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  voiceLanguage: VoiceLanguage;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>

      <div className="flex items-start gap-2">
        <input
          type={type}
          min={type === "number" ? 0 : undefined}
          step={type === "number" ? "any" : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
        />

        <VoiceButton
          language={voiceLanguage}
          onTranscript={(transcript) => onChange(transcript)}
        />
      </div>
    </div>
  );
}

// SORTABLE TABLE HEADER
function SortHeader({
  label,
  field,
  onSort,
}: {
  label: string;
  field: SortField;
  onSort: (field: SortField) => void;
}) {
  return (
    <th className="whitespace-nowrap p-3">
      <button
        type="button"
        onClick={() => onSort(field)}
        className="font-semibold hover:text-amber-700"
      >
        {label} ↕
      </button>
    </th>
  );
}

// MOVE FOCUS TO ANOTHER GRID CELL
function focusGridCell(row: number, col: number) {
  const target = document.querySelector<HTMLButtonElement>(
    `button[data-grid-cell="true"][data-row="${row}"][data-col="${col}"]`
  );

  target?.focus();
}

// INLINE EDITABLE CELL WITH VOICE AND KEYBOARD NAVIGATION
function InlineEditableCell({
  value,
  type = "text",
  displayValue,
  onSave,
  rowIndex,
  colIndex,
  rowCount,
  voiceLanguage,
}: {
  value: string | number;
  type?: "text" | "number";
  displayValue?: string;
  onSave: (value: string) => Promise<void>;
  rowIndex: number;
  colIndex: number;
  rowCount: number;
  voiceLanguage: VoiceLanguage;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const [saving, setSaving] = useState(false);

  const cancelledRef = useRef(false);
  const savingRef = useRef(false);

  useEffect(() => {
    if (!isEditing) {
      setDraft(String(value));
    }
  }, [value, isEditing]);

  function moveFocus(delta: number) {
    const currentIndex = rowIndex * 5 + colIndex;
    const lastIndex = rowCount * 5 - 1;
    const nextIndex = Math.max(
      0,
      Math.min(lastIndex, currentIndex + delta)
    );

    const nextRow = Math.floor(nextIndex / 5);
    const nextCol = nextIndex % 5;

    window.setTimeout(() => focusGridCell(nextRow, nextCol), 0);
  }

  async function commit() {
    if (cancelledRef.current || savingRef.current) return;

    const nextValue = draft.trim();

    if (nextValue === String(value)) {
      setIsEditing(false);
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      await onSave(nextValue);
      setIsEditing(false);
    } catch (error) {
      console.error("Unable to save cell:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Could not save this value. Please try again."
      );

      setDraft(String(value));
      setIsEditing(false);
      throw error;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function cancel() {
    cancelledRef.current = true;
    setDraft(String(value));
    setIsEditing(false);

    window.setTimeout(() => focusGridCell(rowIndex, colIndex), 0);
  }

  if (isEditing) {
    return (
      <div className="flex min-w-0 items-start gap-1">
        <input
          autoFocus
          type={type}
          min={type === "number" ? 0 : undefined}
          step={type === "number" ? "any" : undefined}
          value={draft}
          disabled={saving}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => {
            if (!cancelledRef.current) {
              void commit().catch(() => {});
            }

            cancelledRef.current = false;
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void commit()
                .then(() => moveFocus(1))
                .catch(() => {});
            }

            if (event.key === "Tab") {
              event.preventDefault();
              void commit()
                .then(() => moveFocus(event.shiftKey ? -1 : 1))
                .catch(() => {});
            }

            if (event.key === "Escape") {
              event.preventDefault();
              cancel();
            }
          }}
          className="w-full min-w-20 rounded border border-amber-500 bg-amber-50 px-2 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-amber-200"
        />

        <VoiceButton
          language={voiceLanguage}
          onTranscript={(transcript) => setDraft(transcript)}
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      data-grid-cell="true"
      data-row={rowIndex}
      data-col={colIndex}
      onDoubleClick={() => {
        cancelledRef.current = false;
        setDraft(String(value));
        setIsEditing(true);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          moveFocus(1);
        }

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          moveFocus(-1);
        }

        if (event.key === "ArrowDown") {
          event.preventDefault();
          moveFocus(5);
        }

        if (event.key === "ArrowUp") {
          event.preventDefault();
          moveFocus(-5);
        }

        if (event.key === "Tab") {
          event.preventDefault();
          moveFocus(event.shiftKey ? -1 : 1);
        }

        if (event.key === "Enter" || event.key === "F2") {
          event.preventDefault();
          cancelledRef.current = false;
          setDraft(String(value));
          setIsEditing(true);
        }
      }}
      title="Double-click or press Enter/F2 to edit"
      className="w-full rounded px-2 py-2 text-left hover:bg-amber-50 focus:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-400"
    >
      {displayValue ?? value}
    </button>
  );
}
