import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, CheckCircle2, FileText, Trash2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import PageHeader from '../../components/common/PageHeader';

export default function RequestDeliveryPage({ isPublic = false }) {
  const { user, isAuthenticated } = useAuth();
  const { submitDeliveryRequest } = useAppData();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    company: user?.company || '',
    pickupAddress: '',
    pickupCity: '',
    pickupState: '',
    pickupCountry: '',
    pickupPostal: '',
    recipientName: '',
    recipientPhone: '',
    deliveryAddress: '',
    deliveryCity: '',
    deliveryState: '',
    deliveryCountry: '',
    deliveryPostal: '',
    description: '',
    category: 'Electronics & Controls',
    quantity: 10,
    weightKg: 100,
    dimensions: '',
    specialInstructions: '',
  });

  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [createdReq, setCreatedReq] = useState(null);

  const handleFileAdd = (e) => {
    const selected = Array.from(e.target.files || []);
    const invalid = selected.find((f) => !f.name.toLowerCase().match(/\.(pdf|png|jpg|jpeg)$/));
    if (invalid) {
      setError(`Unsupported file '${invalid.name}'. Please upload PDF, PNG, or JPG files.`);
      return;
    }
    setError('');
    setFiles((prev) => [...prev, ...selected.map((f) => f.name)]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim() || !form.email.trim() || !form.pickupCity.trim() || !form.deliveryCity.trim() || !form.description.trim()) {
      setError('Please complete all required customer, pickup, recipient, and cargo fields.');
      return;
    }

    try {
      const req = await submitDeliveryRequest(
        {
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          company: form.company,
          pickup: {
            address: form.pickupAddress,
            city: form.pickupCity,
            state: form.pickupState,
            country: form.pickupCountry,
            postalCode: form.pickupPostal,
          },
          recipient: {
            name: form.recipientName,
            phone: form.recipientPhone,
            address: form.deliveryAddress,
            city: form.deliveryCity,
            state: form.deliveryState,
            country: form.deliveryCountry,
            postalCode: form.deliveryPostal,
          },
          packageInfo: {
            description: form.description,
            category: form.category,
            quantity: Number(form.quantity) || 1,
            weightKg: Number(form.weightKg) || 1,
            dimensions: form.dimensions,
            specialInstructions: form.specialInstructions,
          },
          supportingDocs: files,
        },
        user
      );

      setCreatedReq(req);
    } catch (err) {
      setError(err.message || 'Failed to submit order.');
    }
  };

  if (createdReq) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-tg-border rounded-lg p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-tg-teal-light text-tg-teal flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900">Delivery Request Submitted</h2>
        <div className="inline-block px-4 py-2 rounded bg-tg-bg border border-tg-border font-mono text-sm font-semibold text-tg-navy">
          Reference: {createdReq.id}
        </div>
        <p className="text-xs text-tg-slate max-w-md mx-auto leading-relaxed">
          Your request has been logged with status <strong>Request Submitted</strong>. It is not automatically approved or confirmed — an administrator will review cargo details and assign Customs and Logistics teams.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          {isAuthenticated && user?.role === 'CUSTOMER' && (
            <Link to="/customer/requests" className="px-4 py-2 rounded-md bg-tg-navy text-white text-xs font-medium">
              View My Requests
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              setCreatedReq(null);
              setFiles([]);
            }}
            className="px-4 py-2 rounded-md border border-tg-border text-xs font-medium text-slate-700 hover:bg-tg-bg"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Request a Delivery"
        description="Submit shipment pickup, destination, package specifications, and supporting documents for operational review."
      />

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-md text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* 1. Customer Details */}
        <section className="bg-white border border-tg-border rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-tg-border pb-2">1. Customer Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Full Name *</label>
              <input required type="text" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Email *</label>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Phone Number *</label>
              <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Company</label>
              <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
          </div>
        </section>

        {/* 2. Pickup Information */}
        <section className="bg-white border border-tg-border rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-tg-border pb-2">2. Pickup Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-medium text-slate-700 mb-1">Pickup Address *</label>
              <input required type="text" value={form.pickupAddress} onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">City *</label>
              <input required type="text" value={form.pickupCity} onChange={(e) => setForm({ ...form, pickupCity: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">State / Province *</label>
              <input required type="text" value={form.pickupState} onChange={(e) => setForm({ ...form, pickupState: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Country *</label>
              <input required type="text" value={form.pickupCountry} onChange={(e) => setForm({ ...form, pickupCountry: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Postal Code *</label>
              <input required type="text" value={form.pickupPostal} onChange={(e) => setForm({ ...form, pickupPostal: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
          </div>
        </section>

        {/* 3. Recipient Information */}
        <section className="bg-white border border-tg-border rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-tg-border pb-2">3. Recipient Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Recipient Name *</label>
              <input required type="text" value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Recipient Phone *</label>
              <input required type="tel" value={form.recipientPhone} onChange={(e) => setForm({ ...form, recipientPhone: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-medium text-slate-700 mb-1">Delivery Address *</label>
              <input required type="text" value={form.deliveryAddress} onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">City *</label>
              <input required type="text" value={form.deliveryCity} onChange={(e) => setForm({ ...form, deliveryCity: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">State / Province *</label>
              <input required type="text" value={form.deliveryState} onChange={(e) => setForm({ ...form, deliveryState: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Country *</label>
              <input required type="text" value={form.deliveryCountry} onChange={(e) => setForm({ ...form, deliveryCountry: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Postal Code *</label>
              <input required type="text" value={form.deliveryPostal} onChange={(e) => setForm({ ...form, deliveryPostal: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
          </div>
        </section>

        {/* 4. Package Information */}
        <section className="bg-white border border-tg-border rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-tg-border pb-2">4. Package Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block font-medium text-slate-700 mb-1">Item / Commodity Description *</label>
              <input required type="text" placeholder="e.g. Electronic control unit assembly" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Package Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md bg-white">
                <option>Electronics & Controls</option>
                <option>Industrial Machinery</option>
                <option>Automotive Components</option>
                <option>Precision Instruments</option>
                <option>General Commercial Cargo</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Quantity *</label>
              <input required type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Approximate Weight (kg) *</label>
              <input required type="number" min="1" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md font-mono" />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Dimensions (L x W x H)</label>
              <input type="text" placeholder="e.g. 120 x 100 x 90 cm" value={form.dimensions} onChange={(e) => setForm({ ...form, dimensions: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block font-medium text-slate-700 mb-1">Special Handling Instructions</label>
              <textarea rows={2} value={form.specialInstructions} onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })} className="w-full px-3 py-2 border border-tg-border rounded-md" />
            </div>
          </div>
        </section>

        {/* 5. Supporting Documents */}
        <section className="bg-white border border-tg-border rounded-lg p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 border-b border-tg-border pb-2">5. Supporting Documents</h2>
          <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-tg-border rounded-md bg-tg-bg/60 hover:border-tg-navy cursor-pointer text-center">
            <Upload className="w-6 h-6 text-tg-slate mb-2" />
            <span className="font-medium text-slate-800">Click to attach Commercial Invoice, Packing List, or Proforma PDF</span>
            <span className="text-[11px] text-tg-slate mt-0.5">PDF, PNG, or JPG accepted</span>
            <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileAdd} className="hidden" />
          </label>

          {files.length > 0 && (
            <div className="space-y-1.5">
              {files.map((fname, i) => (
                <div key={i} className="flex items-center justify-between px-3 py-2 bg-tg-bg border border-tg-border rounded">
                  <span className="flex items-center gap-2 font-mono text-slate-800">
                    <FileText className="w-3.5 h-3.5 text-tg-navy" />
                    {fname}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                    className="text-tg-slate hover:text-rose-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="flex items-center justify-end gap-3">
          {!isPublic && (
            <Link to="/customer/dashboard" className="px-4 py-2.5 rounded-md border border-tg-border text-slate-700 font-medium bg-white">
              Cancel
            </Link>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-tg-navy hover:bg-tg-navy-dark text-white font-medium"
          >
            Submit Delivery Request
          </button>
        </div>
      </form>
    </div>
  );
}
