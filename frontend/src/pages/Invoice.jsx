import React from "react";

const Invoice = () => {
  return (
    <div className="p-6 bg-gray-100 min-h-screen flex justify-center">
      
      <div className="bg-white w-full max-w-4xl p-8 rounded-xl shadow">

        {/* HEADER */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">
              Cooter Events
            </h1>
            <p className="text-gray-500 text-sm">
              Calicut, Kerala
            </p>
          </div>

          <div className="text-right">
            <h2 className="text-xl font-semibold">INVOICE</h2>
            <p className="text-gray-500 text-sm">#INV-001</p>
            <span className="inline-block mt-2 bg-green-100 text-green-600 px-3 py-1 rounded text-xs">
              Paid
            </span>
          </div>
        </div>

        {/* CLIENT DETAILS */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-sm text-gray-500 mb-1">Bill To</h3>
            <p className="font-semibold">Rahul Kumar</p>
            <p className="text-gray-500 text-sm">
              Kozhikode, Kerala
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm text-gray-500">Date</p>
            <p className="font-semibold">01 Apr 2026</p>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto mb-6">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="py-2">Item</th>
                <th>Qty</th>
                <th>Rate</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>

            <tbody>
              <tr className="border-b">
                <td className="py-2">Wedding Photography</td>
                <td>1</td>
                <td>₹40,000</td>
                <td className="text-right">₹40,000</td>
              </tr>

              <tr className="border-b">
                <td className="py-2">Videography</td>
                <td>1</td>
                <td>₹20,000</td>
                <td className="text-right">₹20,000</td>
              </tr>

              <tr>
                <td className="py-2">Album Design</td>
                <td>1</td>
                <td>₹10,000</td>
                <td className="text-right">₹10,000</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* TOTAL */}
        <div className="flex justify-end mb-6">
          <div className="w-64">
            <div className="flex justify-between text-sm mb-2">
              <span>Subtotal</span>
              <span>₹70,000</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span>Tax (5%)</span>
              <span>₹3,500</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total</span>
              <span className="text-blue-600">₹73,500</span>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-between items-center">
          <p className="text-gray-500 text-sm">
            Thank you for your business!
          </p>

          <button
            onClick={() => window.print()}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Print Invoice
          </button>
        </div>

      </div>
    </div>
  );
};

export default Invoice;