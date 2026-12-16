import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Minus, ShoppingBag, MapPin, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "./ProductCard";
import { usePlaceOrder, useCancelOrder } from "../../hooks/useOrders";
import { useAddresses } from "../../hooks/useMisc";
import {
  useInitiatePayment,
  useSubmitBankProof,
} from "../../hooks/usePayments";
import type { PaymentMethod } from "../../services/paymentsService";

export interface CartItem {
  product: Product;
  qty: number;
  size: string;
  color: string; // required — empty string means not yet chosen
}

interface CartSidebarProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
  onColorChange: (index: number, color: string) => void; // new
  onOrderSuccess?: () => void;
}

export function CartSidebar({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onColorChange,
  onOrderSuccess,
}: CartSidebarProps) {
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoError, setPromoError] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [addressOpen, setAddressOpen] = useState(false);
  const [colorError, setColorError] = useState(false);

  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>("ESEWA");
  const [bankDetails, setBankDetails] = useState<{
    bankName: string;
    accountName: string;
    accountNumber: string;
    mobileBankingNote: string;
    reference: string;
  } | null>(null);
  const [bankProofFile, setBankProofFile] = useState<File | null>(null);
  const [bankProofNote, setBankProofNote] = useState("");
  const [bankProofSubmitted, setBankProofSubmitted] = useState(false);

  const { data: addresses } = useAddresses();
  const { mutate: placeOrder, isPending: isPlacing } = usePlaceOrder();
  const { mutate: cancelOrder, isPending: isCancelling } = useCancelOrder();
  const {
    mutate: initiatePayment,
    isPending: isInitiating,
    error: initiateError,
  } = useInitiatePayment();
  const {
    mutate: submitBankProof,
    isPending: isSubmittingProof,
    error: bankProofError,
  } = useSubmitBankProof();

  useEffect(() => {
    if (addresses?.length && !selectedAddressId) {
      const def = addresses.find((a: any) => a.isDefault) || addresses[0];
      setSelectedAddressId(def.id);
    }
  }, [addresses, selectedAddressId]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Use the sale price when present — must match what handlePlaceOrder sends
  // and what the backend actually charges, or the cart total will lie to the user.
  const subtotal = items.reduce(
    (sum, item) =>
      sum + (item.product.salePrice ?? item.product.price) * item.qty,
    0,
  );

  const discountAmount = promoApplied
    ? Math.min((subtotal * promoDiscount) / 100, subtotal)
    : 0;
  const total = Math.max(0, subtotal - discountAmount);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    setPromoError("");
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoError(data.message ?? "Invalid code");
        setPromoApplied(false);
        setPromoDiscount(0);
      } else {
        setPromoApplied(true);
        setPromoDiscount(Math.min(data.discount, 100));
      }
    } catch {
      setPromoError("Could not validate code. Try again.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handlePlaceOrder = () => {
    if (!selectedAddressId) {
      setAddressOpen(true);
      return;
    }

    // Block checkout if any item with color variants hasn't had a color chosen
    const missingColor = items.some((item) => {
      const hasColorVariants = (item.product.variants ?? []).some(
        (v: any) => v.color,
      );
      return hasColorVariants && !item.color;
    });

    if (missingColor) {
      setColorError(true);
      return;
    }

    setColorError(false);

    const orderItems = items.map((item) => ({
      productId: item.product.id,
      quantity: item.qty,
      size: item.size,
      color: item.color || null,
      price: item.product.salePrice ?? item.product.price,
    }));

    placeOrder(
      {
        addressId: selectedAddressId,
        items: orderItems,
        ...(promoApplied ? { promoCode: promoCode.trim() } : {}),
      },
      {
        onSuccess: (order: any) => {
          const orderId = order?.id ?? order?._id;
          if (!orderId) {
            console.error(
              "placeOrder succeeded but response had no id:",
              order,
            );
            toast.error(
              "Order was created but something went wrong. Please contact support.",
              {
                style: {
                  background: "var(--surface-card)",
                  border: "1px solid rgba(201,76,76,0.5)",
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-body)",
                  fontSize: "12px",
                  borderRadius: 0,
                },
              },
            );
            return;
          }
          setPlacedOrderId(orderId);
        },
        onError: (err: any) => {
          console.error("placeOrder failed:", err?.response?.data ?? err);
          toast.error(
            err?.response?.data?.message ??
              "Could not place your order. Please try again.",
            {
              style: {
                background: "var(--surface-card)",
                border: "1px solid rgba(201,76,76,0.5)",
                color: "var(--text-primary)",
                fontFamily: "var(--font-body)",
                fontSize: "12px",
                borderRadius: 0,
              },
            },
          );
        },
      },
    );
  };

  const handlePay = () => {
    if (!placedOrderId) {
      console.error(
        "handlePay called with no placedOrderId — order was never placed successfully.",
      );
      return;
    }

    if (selectedMethod === "BANK_TRANSFER") {
      initiatePayment(
        { orderId: placedOrderId, method: "BANK_TRANSFER" },
        {
          onSuccess: (data) => {
            if (data.provider === "BANK_TRANSFER") {
              setBankDetails(data.bankDetails);
            }
          },
          onError: (err: any) => {
            console.error(
              "initiatePayment (BANK_TRANSFER) failed:",
              err?.response?.data ?? err,
            );
          },
        },
      );
      return;
    }

    initiatePayment(
      { orderId: placedOrderId, method: selectedMethod },
      {
        onError: (err: any) => {
          console.error(
            `initiatePayment (${selectedMethod}) failed:`,
            err?.response?.data ?? err,
          );
        },
      },
    );
  };

  /** Go back to method selection without cancelling the order */
  const handleChangeMethod = () => {
    setBankDetails(null);
  };

  /** Cancel the placed order entirely and return to the cart view */
  const handleCancelCheckout = () => {
    if (!placedOrderId) return;
    cancelOrder(placedOrderId, {
      onSuccess: () => {
        setPlacedOrderId(null);
        setBankDetails(null);
        setSelectedMethod("ESEWA");
        setBankProofFile(null);
        setBankProofNote("");
        toast("Order cancelled", {
          style: {
            background: "var(--surface-card)",
            border: "1px solid var(--border-gold)",
            color: "var(--text-secondary)",
            fontFamily: "var(--font-body)",
            fontSize: "12px",
            borderRadius: 0,
          },
        });
      },
      onError: (err: any) => {
        console.error("cancelOrder failed:", err?.response?.data ?? err);
        toast.error(
          err?.response?.data?.message ?? "Could not cancel the order.",
          {
            style: {
              background: "var(--surface-card)",
              border: "1px solid rgba(201,76,76,0.5)",
              color: "var(--text-primary)",
              fontFamily: "var(--font-body)",
              fontSize: "12px",
              borderRadius: 0,
            },
          },
        );
      },
    });
  };

  const handleSubmitBankProof = () => {
    if (!placedOrderId || !bankProofFile) return;
    submitBankProof(
      {
        orderId: placedOrderId,
        file: bankProofFile,
        note: bankProofNote.trim() || undefined,
      },
      {
        onSuccess: () => {
          setBankProofSubmitted(true);
          onOrderSuccess?.();
        },
      },
    );
  };

  const selectedAddress = addresses?.find(
    (a: any) => (a._id || a.id) === selectedAddressId,
  );

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50"
            style={{ backgroundColor: "var(--surface-elevated)" }}
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.38, ease: "easeOut" }}
            className="fixed right-0 top-0 bottom-0 z-50 flex flex-col overflow-hidden"
            style={{
              width: "min(420px, 100vw)",
              backgroundColor: "var(--surface-elevated)",
              borderLeft: "1px solid var(--border-gold)",
              boxShadow: "-20px 0 60px rgba(0,0,0,0.6)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-7 py-6"
              style={{ borderBottom: "1px solid var(--border-gold)" }}
            >
              <div className="flex items-center gap-3">
                <ShoppingBag
                  size={18}
                  strokeWidth={1.5}
                  style={{ color: "var(--gold)" }}
                />
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--text-primary)",
                    fontSize: "22px",
                  }}
                  className="font-light"
                >
                  Your Cart
                </h3>
                {items.length > 0 && (
                  <span
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-secondary)",
                      fontSize: "12px",
                    }}
                  >
                    ({items.reduce((s, i) => s + i.qty, 0)})
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                style={{ color: "var(--text-secondary)" }}
                className="hover:text-[var(--gold)] transition-colors duration-200"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-7 py-4">
              {bankProofSubmitted ? (
                <div className="flex flex-col items-center justify-center h-full gap-4">
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      border: "1px solid var(--gold)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span style={{ color: "var(--gold)", fontSize: "22px" }}>
                      ✓
                    </span>
                  </div>
                  <p
                    style={{
                      fontFamily: "var(--font-display)",
                      color: "var(--text-primary)",
                      fontSize: "20px",
                    }}
                    className="font-light italic"
                  >
                    Proof submitted.
                  </p>
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-secondary)",
                      fontSize: "12px",
                      textAlign: "center",
                      maxWidth: 260,
                    }}
                  >
                    Your order is pending verification — we'll confirm it once
                    your payment is checked.
                  </p>
                  <button
                    onClick={onClose}
                    style={{
                      border: "1px solid var(--border-gold-strong)",
                      color: "var(--gold)",
                      fontFamily: "var(--font-body)",
                      fontSize: "11px",
                      letterSpacing: "0.2em",
                      padding: "10px 24px",
                      marginTop: 8,
                    }}
                    className="uppercase hover:bg-[var(--border-gold)] transition-colors duration-200"
                  >
                    Close
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4">
                  <ShoppingBag
                    size={40}
                    strokeWidth={1}
                    style={{ color: "var(--taupe)" }}
                  />
                  <p
                    style={{
                      fontFamily: "var(--font-display)",
                      color: "var(--text-secondary)",
                      fontSize: "18px",
                    }}
                    className="font-light"
                  >
                    Your cart is empty
                  </p>
                  <button
                    onClick={onClose}
                    style={{
                      border: "1px solid var(--border-gold-strong)",
                      color: "var(--gold)",
                      fontFamily: "var(--font-body)",
                      fontSize: "10px",
                      letterSpacing: "0.2em",
                    }}
                    className="px-6 py-3 uppercase hover:bg-[var(--border-gold)] transition-colors duration-300"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-0">
                  {items.map((item, i) => (
                    <CartItemRow
                      key={`${item.product.id}-${item.size}-${i}`}
                      item={item}
                      onIncrease={() => onUpdateQty(i, 1)}
                      onDecrease={() => onUpdateQty(i, -1)}
                      onRemove={() => onRemove(i)}
                      onColorChange={(color) => {
                        setColorError(false);
                        onColorChange(i, color);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && !bankProofSubmitted && (
              <div
                className="px-7 py-6"
                style={{ borderTop: "1px solid var(--border-gold)" }}
              >
                {/* Address picker */}
                {addresses?.length > 0 && (
                  <div className="mb-5">
                    <button
                      onClick={() => setAddressOpen(!addressOpen)}
                      className="w-full flex items-center justify-between py-3 px-4 text-left"
                      style={{
                        border: "1px solid var(--border-gold-strong)",
                        backgroundColor: "var(--surface-card)",
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin
                          size={13}
                          strokeWidth={1.5}
                          style={{ color: "var(--gold)", flexShrink: 0 }}
                        />
                        <span
                          style={{
                            fontFamily: "var(--font-body)",
                            color: selectedAddress
                              ? "var(--text-primary)"
                              : "var(--text-secondary)",
                            fontSize: "12px",
                            letterSpacing: "0.06em",
                          }}
                          className="truncate"
                        >
                          {selectedAddress
                            ? `${selectedAddress.fullName}, ${selectedAddress.city}`
                            : "Select delivery address"}
                        </span>
                      </div>
                      <ChevronDown
                        size={13}
                        strokeWidth={1.5}
                        style={{
                          color: "var(--text-secondary)",
                          transform: addressOpen ? "rotate(180deg)" : undefined,
                          transition: "transform 0.2s",
                        }}
                      />
                    </button>
                    <AnimatePresence>
                      {addressOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                          style={{
                            border: "1px solid var(--border-gold)",
                            borderTop: "none",
                          }}
                        >
                          {addresses.map((addr: any) => {
                            const id = addr._id || addr.id;
                            return (
                              <button
                                key={id}
                                onClick={() => {
                                  setSelectedAddressId(id);
                                  setAddressOpen(false);
                                }}
                                className="w-full text-left px-4 py-3 hover:bg-[var(--border-gold)] transition-colors duration-150"
                                style={{
                                  backgroundColor:
                                    id === selectedAddressId
                                      ? "var(--border-gold)"
                                      : "var(--surface-card)",
                                  borderBottom: "1px solid var(--border-gold)",
                                }}
                              >
                                <p
                                  style={{
                                    fontFamily: "var(--font-body)",
                                    color: "var(--text-primary)",
                                    fontSize: "12px",
                                  }}
                                >
                                  {addr.fullName}
                                </p>
                                <p
                                  style={{
                                    fontFamily: "var(--font-body)",
                                    color: "var(--text-secondary)",
                                    fontSize: "11px",
                                  }}
                                >
                                  {addr.line1}, {addr.city}
                                </p>
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Promo */}
                <div className="mb-6">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Promo code"
                      value={promoCode}
                      onChange={(e) => {
                        setPromoCode(e.target.value);
                        if (promoError) setPromoError("");
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
                      disabled={promoApplied}
                      style={{
                        flex: 1,
                        backgroundColor: "var(--surface-card)",
                        border: `1px solid ${promoError ? "rgba(201,122,76,0.5)" : "var(--border-gold-strong)"}`,
                        color: "var(--text-primary)",
                        fontFamily: "var(--font-body)",
                        fontSize: "12px",
                        padding: "10px 12px",
                        letterSpacing: "0.08em",
                        opacity: promoApplied ? 0.5 : 1,
                      }}
                      className="outline-none placeholder:text-[var(--text-tertiary)]"
                    />
                    <button
                      onClick={handleApplyPromo}
                      disabled={promoLoading || promoApplied}
                      style={{
                        backgroundColor: promoApplied
                          ? "var(--taupe)"
                          : "transparent",
                        border: "1px solid var(--border-gold-strong)",
                        color: promoApplied
                          ? "var(--text-secondary)"
                          : "var(--gold)",
                        fontFamily: "var(--font-body)",
                        fontSize: "10px",
                        letterSpacing: "0.2em",
                        padding: "10px 16px",
                        minWidth: 72,
                      }}
                      className="uppercase whitespace-nowrap hover:bg-[var(--border-gold)] transition-colors duration-200 disabled:cursor-not-allowed"
                    >
                      {promoLoading ? "…" : promoApplied ? "Applied" : "Apply"}
                    </button>
                  </div>

                  {promoError && (
                    <p
                      style={{
                        color: "#c97a4c",
                        fontFamily: "var(--font-body)",
                        fontSize: "10px",
                        marginTop: 6,
                        letterSpacing: "0.06em",
                      }}
                    >
                      {promoError}
                    </p>
                  )}

                  {promoApplied && (
                    <p
                      style={{
                        color: "var(--gold)",
                        fontFamily: "var(--font-body)",
                        fontSize: "10px",
                        marginTop: 6,
                        letterSpacing: "0.06em",
                      }}
                    >
                      {promoCode.toUpperCase()} — {promoDiscount}% off applied
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="flex flex-col gap-2 mb-6">
                  <div className="flex justify-between">
                    <span
                      style={{
                        color: "var(--text-secondary)",
                        fontFamily: "var(--font-body)",
                        fontSize: "12px",
                        letterSpacing: "0.08em",
                      }}
                    >
                      Subtotal
                    </span>
                    <span
                      style={{
                        color: "var(--text-primary)",
                        fontFamily: "var(--font-body)",
                        fontSize: "13px",
                      }}
                    >
                      ${subtotal.toLocaleString()}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between">
                      <span
                        style={{
                          color: "var(--gold)",
                          fontFamily: "var(--font-body)",
                          fontSize: "12px",
                          letterSpacing: "0.08em",
                        }}
                      >
                        Discount ({promoDiscount}%)
                      </span>
                      <span
                        style={{
                          color: "var(--gold)",
                          fontFamily: "var(--font-body)",
                          fontSize: "13px",
                        }}
                      >
                        -${discountAmount.toFixed(0)}
                      </span>
                    </div>
                  )}
                  <div
                    className="flex justify-between pt-2"
                    style={{ borderTop: "1px solid var(--border-gold)" }}
                  >
                    <span
                      style={{
                        color: "var(--text-primary)",
                        fontFamily: "var(--font-body)",
                        fontSize: "13px",
                        letterSpacing: "0.08em",
                      }}
                    >
                      Total
                    </span>
                    <span
                      style={{
                        color: "var(--gold)",
                        fontFamily: "var(--font-body)",
                        fontSize: "16px",
                      }}
                    >
                      ${total.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    </span>
                  </div>
                </div>

                {!placedOrderId ? (
                  <>
                    {/* Color error banner */}
                    {colorError && (
                      <p
                        style={{
                          color: "#c97a4c",
                          fontFamily: "var(--font-body)",
                          fontSize: "11px",
                          letterSpacing: "0.04em",
                          marginBottom: 10,
                          textAlign: "center",
                        }}
                      >
                        Please select a colour for all items before continuing.
                      </p>
                    )}

                    <button
                      onClick={handlePlaceOrder}
                      disabled={isPlacing}
                      style={{
                        width: "100%",
                        backgroundColor: "var(--gold)",
                        color: "var(--surface-base)",
                        fontFamily: "var(--font-body)",
                        fontSize: "11px",
                        letterSpacing: "0.25em",
                        padding: "16px",
                      }}
                      className="uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-300 block disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {isPlacing ? "Placing Order…" : "Proceed to Checkout"}
                    </button>

                    {!selectedAddressId && addresses?.length === 0 && (
                      <p
                        style={{
                          color: "var(--text-secondary)",
                          fontFamily: "var(--font-body)",
                          fontSize: "10px",
                          textAlign: "center",
                          marginTop: 10,
                          letterSpacing: "0.06em",
                        }}
                      >
                        Please add a delivery address in your account settings.
                      </p>
                    )}
                  </>
                ) : (
                  /* ── Payment method step ──────────────────────────────── */
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <p
                        style={{
                          color: "var(--gold)",
                          fontFamily: "var(--font-body)",
                          fontSize: "10px",
                          letterSpacing: "0.15em",
                        }}
                        className="uppercase"
                      >
                        Order placed — choose a payment method
                      </p>
                      <button
                        onClick={handleCancelCheckout}
                        disabled={isCancelling}
                        style={{
                          color: "var(--text-tertiary)",
                          fontFamily: "var(--font-body)",
                          fontSize: "10px",
                          letterSpacing: "0.08em",
                          whiteSpace: "nowrap",
                        }}
                        className="uppercase hover:text-[var(--gold)] transition-colors duration-200 disabled:opacity-50"
                      >
                        {isCancelling ? "Cancelling…" : "Cancel order"}
                      </button>
                    </div>

                    {bankDetails && (
                      <button
                        onClick={handleChangeMethod}
                        style={{
                          color: "var(--gold)",
                          fontFamily: "var(--font-body)",
                          fontSize: "10px",
                          letterSpacing: "0.08em",
                          textAlign: "left",
                          width: "fit-content",
                        }}
                        className="uppercase hover:opacity-80 transition-opacity duration-200"
                      >
                        ← Choose a different method
                      </button>
                    )}

                    {!bankDetails && (
                      <div className="flex flex-col gap-2">
                        {(
                          [
                            { value: "ESEWA", label: "eSewa" },
                            { value: "KHALTI", label: "Khalti" },
                            {
                              value: "BANK_TRANSFER",
                              label: "Bank / Mobile Banking",
                            },
                          ] as { value: PaymentMethod; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => setSelectedMethod(opt.value)}
                            style={{
                              width: "100%",
                              textAlign: "left",
                              padding: "12px 16px",
                              border:
                                selectedMethod === opt.value
                                  ? "1px solid var(--gold)"
                                  : "1px solid var(--border-gold)",
                              backgroundColor:
                                selectedMethod === opt.value
                                  ? "var(--border-gold)"
                                  : "transparent",
                              color: "var(--text-primary)",
                              fontFamily: "var(--font-body)",
                              fontSize: "12px",
                              letterSpacing: "0.08em",
                            }}
                            className="transition-colors duration-150"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Bank transfer details + proof upload */}
                    {bankDetails && (
                      <div
                        className="flex flex-col gap-3 p-4"
                        style={{
                          border: "1px solid var(--border-gold)",
                          backgroundColor: "var(--border-gold)",
                        }}
                      >
                        <div
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-primary)",
                            fontSize: "12px",
                            lineHeight: 1.7,
                          }}
                        >
                          <p>
                            <span style={{ color: "var(--text-secondary)" }}>
                              Bank:{" "}
                            </span>
                            {bankDetails.bankName}
                          </p>
                          <p>
                            <span style={{ color: "var(--text-secondary)" }}>
                              Account name:{" "}
                            </span>
                            {bankDetails.accountName}
                          </p>
                          <p>
                            <span style={{ color: "var(--text-secondary)" }}>
                              Account number:{" "}
                            </span>
                            {bankDetails.accountNumber}
                          </p>
                          <p
                            style={{
                              color: "var(--text-secondary)",
                              fontSize: "11px",
                            }}
                          >
                            {bankDetails.mobileBankingNote}
                          </p>
                          <p style={{ marginTop: 8 }}>
                            <span style={{ color: "var(--text-secondary)" }}>
                              Reference:{" "}
                            </span>
                            {bankDetails.reference}
                          </p>
                        </div>

                        <p
                          style={{
                            color: "var(--text-secondary)",
                            fontFamily: "var(--font-body)",
                            fontSize: "11px",
                            letterSpacing: "0.04em",
                          }}
                        >
                          After transferring, upload a screenshot or photo of
                          your receipt so we can verify it.
                        </p>

                        <input
                          type="file"
                          accept="image/*,.pdf"
                          onChange={(e) =>
                            setBankProofFile(e.target.files?.[0] ?? null)
                          }
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-primary)",
                            fontSize: "11px",
                          }}
                        />

                        <input
                          type="text"
                          placeholder="Note (optional) — e.g. sender name"
                          value={bankProofNote}
                          onChange={(e) => setBankProofNote(e.target.value)}
                          style={{
                            backgroundColor: "var(--surface-card)",
                            border: "1px solid var(--border-gold)",
                            color: "var(--text-primary)",
                            fontFamily: "var(--font-body)",
                            fontSize: "12px",
                            padding: "10px 12px",
                          }}
                        />

                        {bankProofError && (
                          <p
                            style={{
                              color: "#d97c5f",
                              fontFamily: "var(--font-body)",
                              fontSize: "11px",
                            }}
                          >
                            Could not submit proof. Please try again.
                          </p>
                        )}

                        <button
                          onClick={handleSubmitBankProof}
                          disabled={!bankProofFile || isSubmittingProof}
                          style={{
                            width: "100%",
                            backgroundColor: "var(--gold)",
                            color: "var(--surface-base)",
                            fontFamily: "var(--font-body)",
                            fontSize: "11px",
                            letterSpacing: "0.25em",
                            padding: "14px",
                          }}
                          className="uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-300 block disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isSubmittingProof
                            ? "Submitting…"
                            : "Submit Proof of Payment"}
                        </button>
                      </div>
                    )}

                    {initiateError && (
                      <p
                        style={{
                          color: "#d97c5f",
                          fontFamily: "var(--font-body)",
                          fontSize: "11px",
                        }}
                      >
                        Could not start payment. Please try again.
                      </p>
                    )}

                    {!bankDetails && (
                      <button
                        onClick={handlePay}
                        disabled={isInitiating}
                        style={{
                          width: "100%",
                          backgroundColor: "var(--gold)",
                          color: "var(--surface-base)",
                          fontFamily: "var(--font-body)",
                          fontSize: "11px",
                          letterSpacing: "0.25em",
                          padding: "16px",
                        }}
                        className="uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-300 block disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {isInitiating
                          ? "Redirecting…"
                          : selectedMethod === "BANK_TRANSFER"
                            ? "View Bank Details"
                            : `Pay with ${selectedMethod === "ESEWA" ? "eSewa" : "Khalti"}`}
                      </button>
                    )}
                  </div>
                )}

                <p
                  style={{
                    color: "var(--text-tertiary)",
                    fontFamily: "var(--font-body)",
                    fontSize: "10px",
                    textAlign: "center",
                    marginTop: 12,
                    letterSpacing: "0.06em",
                  }}
                >
                  Complimentary shipping on orders over $500
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function CartItemRow({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  onColorChange,
}: {
  item: CartItem;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
  onColorChange: (color: string) => void;
}) {
  // Colors available for the selected size that are in stock
  const availableColors = Array.from(
    new Set(
      (item.product.variants ?? [])
        .filter((v: any) => v.size === item.size && v.stock > 0)
        .map((v: any) => v.color)
        .filter(Boolean),
    ),
  ) as string[];

  const needsColor = availableColors.length > 0;
  const missingColor = needsColor && !item.color;

  return (
    <div
      className="flex gap-4 py-5"
      style={{ borderBottom: "1px solid var(--border-gold)" }}
    >
      <div
        className="w-16 h-20 flex-shrink-0 overflow-hidden"
        style={{ backgroundColor: "var(--surface-card)" }}
      >
        <img
          src={item.product.images?.[0]}
          alt={item.product.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 min-w-0">
        <p
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--text-primary)",
            fontSize: "15px",
          }}
          className="font-light leading-snug mb-1 truncate"
        >
          {item.product.name}
        </p>

        {/* Size row */}
        <p
          style={{
            fontFamily: "var(--font-body)",
            color: "var(--text-secondary)",
            fontSize: "11px",
            letterSpacing: "0.1em",
          }}
          className="mb-1"
        >
          Size {item.size}
        </p>

        {/* Colour selector — only shown if variants have colours */}
        {needsColor && (
          <div className="relative mb-2" style={{ width: "fit-content" }}>
            <select
              value={item.color ?? ""}
              onChange={(e) => onColorChange(e.target.value)}
              style={{
                appearance: "none",
                backgroundColor: missingColor
                  ? "rgba(201,122,76,0.08)"
                  : "transparent",
                border: `1px solid ${missingColor ? "rgba(201,122,76,0.5)" : "var(--border-gold-strong)"}`,
                borderRadius: 0,
                color: item.color ? "var(--gold)" : "var(--text-secondary)",
                fontFamily: "var(--font-body)",
                fontSize: "11px",
                letterSpacing: "0.1em",
                padding: "3px 22px 3px 8px",
                cursor: "pointer",
                outline: "none",
                minWidth: 100,
              }}
            >
              <option
                value=""
                disabled
                style={{ backgroundColor: "var(--surface-elevated)" }}
              >
                Select colour
              </option>
              {availableColors.map((color) => (
                <option
                  key={color}
                  value={color}
                  style={{
                    backgroundColor: "var(--surface-elevated)",
                    color: "var(--text-primary)",
                  }}
                >
                  {color}
                </option>
              ))}
            </select>
            <ChevronDown
              size={9}
              strokeWidth={1.5}
              style={{
                color: "var(--text-secondary)",
                position: "absolute",
                right: 6,
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
              }}
            />
          </div>
        )}

        {/* Qty + Price */}
        <div className="flex items-center justify-between">
          <div
            className="flex items-center gap-0"
            style={{ border: "1px solid var(--border-gold-strong)" }}
          >
            <button
              onClick={onDecrease}
              style={{ color: "var(--text-secondary)", padding: "4px 8px" }}
              className="hover:text-[var(--gold)] transition-colors duration-200"
            >
              <Minus size={10} strokeWidth={1.5} />
            </button>
            <span
              style={{
                color: "var(--text-primary)",
                fontFamily: "var(--font-body)",
                fontSize: "12px",
                minWidth: 20,
                textAlign: "center",
              }}
            >
              {item.qty}
            </span>
            <button
              onClick={onIncrease}
              style={{ color: "var(--text-secondary)", padding: "4px 8px" }}
              className="hover:text-[var(--gold)] transition-colors duration-200"
            >
              <Plus size={10} strokeWidth={1.5} />
            </button>
          </div>
          <div className="flex items-baseline gap-2">
            {item.product.salePrice != null && (
              <span
                style={{
                  color: "var(--text-tertiary)",
                  fontFamily: "var(--font-body)",
                  fontSize: "11px",
                  textDecoration: "line-through",
                }}
              >
                ${(item.product.price * item.qty).toLocaleString()}
              </span>
            )}
            <span
              style={{
                color: "var(--gold)",
                fontFamily: "var(--font-body)",
                fontSize: "14px",
              }}
            >
              $
              {(
                (item.product.salePrice ?? item.product.price) * item.qty
              ).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <button
        onClick={onRemove}
        style={{ color: "var(--text-tertiary)" }}
        className="self-start hover:text-[var(--gold)] transition-colors duration-200 mt-1"
      >
        <X size={14} strokeWidth={1.5} />
      </button>
    </div>
  );
}
