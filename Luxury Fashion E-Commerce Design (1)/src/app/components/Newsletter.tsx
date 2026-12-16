import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check } from "lucide-react";
import confetti from "canvas-confetti";
import { useNewsletterSubscribe } from "../../hooks/useMisc";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const {
    mutate: subscribe,
    isPending,
    isSuccess,
    isError,
  } = useNewsletterSubscribe();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    subscribe(email, {
      onSuccess: () => {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.7 },
          colors: [
            "var(--gold)",
            "var(--text-primary)",
            "#d4cdc6",
            "var(--text-secondary)",
          ],
          scalar: 0.85,
        });
      },
    });
  };

  return (
    <section
      style={{
        borderTop: "1px solid var(--border-gold)",
        borderBottom: "1px solid var(--border-gold)",
      }}
      className="py-24 px-6 md:px-12"
    >
      <div className="max-w-[1440px] mx-auto flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-xl"
        >
          <p
            style={{
              color: "var(--gold)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.35em",
            }}
            className="uppercase mb-4"
          >
            The Inner Circle
          </p>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--text-primary)",
              lineHeight: 1.1,
            }}
            className="text-5xl md:text-6xl font-light mb-4"
          >
            Stay in the
            <br />
            <em style={{ color: "var(--gold)" }}>Silence</em>
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
              fontFamily: "var(--font-body)",
              fontSize: "14px",
              fontWeight: 300,
              lineHeight: 1.7,
            }}
          >
            Early access to new collections, private sales, and editorial
            dispatches — sent rarely and only when it matters.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {isSuccess ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  backgroundColor: "var(--surface-card)",
                  border: "1px solid #c9a84c",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Check
                  size={22}
                  strokeWidth={1.5}
                  style={{ color: "var(--gold)" }}
                />
              </div>
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  fontSize: "22px",
                }}
                className="font-light italic"
              >
                Welcome to the circle.
              </p>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontFamily: "var(--font-body)",
                  fontSize: "12px",
                  letterSpacing: "0.08em",
                }}
              >
                You'll hear from us when it counts.
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row w-full max-w-md gap-3"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                disabled={isPending}
                style={{
                  flex: 1,
                  backgroundColor: "var(--surface-card)",
                  border: `1px solid ${isError ? "rgba(201,76,76,0.5)" : "var(--border-gold-strong)"}`,
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-body)",
                  fontSize: "13px",
                  padding: "14px 18px",
                  letterSpacing: "0.04em",
                }}
                className="outline-none placeholder:text-[var(--text-tertiary)] focus:border-[var(--border-gold-strong)] transition-colors duration-200 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isPending}
                style={{
                  backgroundColor: "var(--gold)",
                  color: "var(--surface-base)",
                  fontFamily: "var(--font-body)",
                  fontSize: "11px",
                  letterSpacing: "0.2em",
                  padding: "14px 28px",
                  whiteSpace: "nowrap",
                }}
                className="uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isPending ? "Subscribing…" : "Subscribe"}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {isError && (
          <p
            style={{
              color: "rgba(201,76,76,0.8)",
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              marginTop: 12,
              letterSpacing: "0.06em",
            }}
          >
            Something went wrong. Please try again.
          </p>
        )}

        {!isSuccess && !isError && (
          <p
            style={{
              color: "var(--text-tertiary)",
              fontFamily: "var(--font-body)",
              fontSize: "10px",
              letterSpacing: "0.08em",
              marginTop: 16,
            }}
          >
            No spam. No frequency. Just the signal.
          </p>
        )}
      </div>
    </section>
  );
}
