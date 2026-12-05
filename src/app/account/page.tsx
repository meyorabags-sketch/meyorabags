"use client";

import { LogOut, MapPin, Package, Trash2 } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { useStore } from "@/components/StoreProvider";
import {
  formatInr,
  formatOrderDate,
  orderStatusLabel,
  orderStatusTone,
} from "@/lib/format";

export default function AccountPage() {
  const {
    customer,
    orders,
    loginDemoCustomer,
    logoutCustomer,
    saveAddress,
    deleteAddress,
    cancelCustomerOrder,
  } = useStore();

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [label, setLabel] = useState("Home");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");

  if (!customer) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <p className="eyebrow">My Account</p>
        <h1 className="h-display mt-2 text-3xl text-ink">Sign in to view orders</h1>
        <p className="text-sm text-ink-soft mt-2">
          Track active shipments, cancel unshipped orders, or manage saved addresses.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="px-6 py-3 bg-olive text-ivory text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Sign In
          </Link>
          <button
            type="button"
            onClick={loginDemoCustomer}
            className="px-6 py-3 border border-olive text-olive text-xs font-semibold uppercase tracking-[0.18em] rounded-[2px]"
          >
            Use Demo Customer
          </button>
        </div>
      </div>
    );
  }

  const myOrders = orders.filter(
    (o) =>
      o.customerId === customer.id ||
      o.customerEmail.toLowerCase() === customer.email.toLowerCase()
  );

  const handleSaveAddr = (e: React.FormEvent) => {
    e.preventDefault();
    saveAddress({
      label: label || "Home",
      fullName: customer.name,
      phone: customer.phone,
      line1,
      city,
      state: stateName,
      pincode,
      isDefault: customer.addresses.length === 0,
    });
    setLine1("");
    setCity("");
    setStateName("");
    setPincode("");
    setShowAddrForm(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">Customer Portal</p>
          <h1 className="h-display mt-2 text-3xl sm:text-5xl text-ink">
            Hello, <em>{customer.name}</em>
          </h1>
          <p className="text-xs sm:text-sm text-ink-soft mt-1">
            {customer.email} · {customer.phone}
          </p>
        </div>
        <button
          type="button"
          onClick={logoutCustomer}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-line text-xs font-semibold uppercase tracking-wider rounded-[2px] hover:border-olive"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Orders */}
        <section className="lg:col-span-8 space-y-4">
          <h2 className="font-serif text-2xl text-ink flex items-center gap-2">
            <Package className="w-5 h-5 text-champagne-deep" />
            <span>Your Orders ({myOrders.length})</span>
          </h2>

          {myOrders.length === 0 ? (
            <div className="border border-line bg-elevated p-8 rounded-[2px] text-center">
              <p className="text-sm text-ink-soft">No orders placed yet.</p>
              <Link
                href="/shop"
                className="inline-flex mt-4 px-5 py-2.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-wider rounded-[2px]"
              >
                Shop Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {myOrders.map((ord) => {
                const canCancel =
                  ord.status === "PENDING" ||
                  ord.status === "CONFIRMED" ||
                  ord.status === "PACKING";
                return (
                  <div
                    key={ord.id}
                    className="border border-line bg-elevated p-5 sm:p-6 rounded-[2px] space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                      <div>
                        <p className="font-mono text-sm font-semibold text-ink">
                          {ord.orderNumber}
                        </p>
                        <p className="text-xs text-ink-soft">
                          {formatOrderDate(ord.createdAt)} · {ord.items.length} item(s)
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider border rounded-[2px] ${orderStatusTone(
                          ord.status
                        )}`}
                      >
                        {orderStatusLabel(ord.status)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <p className="text-base font-semibold text-ink tabular-nums">
                        Total: {formatInr(ord.totalAmount)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/account/orders/${ord.id}`}
                          className="px-4 py-2 border border-olive text-olive text-xs font-semibold uppercase tracking-wider rounded-[2px] hover:bg-sage-tint"
                        >
                          Order Details
                        </Link>
                        <Link
                          href={`/account/orders/${ord.id}/invoice`}
                          className="px-4 py-2 border border-line text-ink text-xs font-semibold uppercase tracking-wider rounded-[2px] hover:border-olive"
                        >
                          Invoice
                        </Link>
                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => cancelCustomerOrder(ord.id)}
                            className="px-4 py-2 border border-[#DEC4BE] text-[#6B2D24] text-xs font-semibold uppercase tracking-wider rounded-[2px] hover:bg-[#F3E5E2]"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Saved Addresses */}
        <section className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ink flex items-center gap-2">
              <MapPin className="w-5 h-5 text-champagne-deep" />
              <span>Addresses</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowAddrForm(!showAddrForm)}
              className="text-xs font-semibold uppercase tracking-wider text-champagne-deep underline"
            >
              {showAddrForm ? "Close" : "+ Add New"}
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleSaveAddr}
              className="border border-line bg-elevated p-5 rounded-[2px] space-y-3"
            >
              <input
                type="text"
                placeholder="Label (Home / Office)"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full h-10 px-3 bg-ivory border border-line rounded-[2px] text-xs"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className="w-full h-10 px-3 bg-ivory border border-line rounded-[2px] text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 bg-ivory border border-line rounded-[2px] text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full h-10 px-3 bg-ivory border border-line rounded-[2px] text-xs"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Pincode"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full h-10 px-3 bg-ivory border border-line rounded-[2px] text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 bg-olive text-ivory text-xs font-semibold uppercase tracking-wider rounded-[2px]"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="space-y-3">
            {customer.addresses.map((addr) => (
              <div
                key={addr.id}
                className="border border-line bg-elevated p-4 rounded-[2px] text-xs space-y-1 flex justify-between gap-2"
              >
                <div>
                  <p className="font-semibold uppercase tracking-wider text-champagne-deep">
                    {addr.label}
                  </p>
                  <p className="font-medium text-ink">{addr.fullName}</p>
                  <p className="text-ink-soft">{addr.line1}</p>
                  <p className="text-ink-soft">
                    {addr.city}, {addr.state} – {addr.pincode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteAddress(addr.id)}
                  aria-label="Delete address"
                  className="text-ink-soft hover:text-ink self-start p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
