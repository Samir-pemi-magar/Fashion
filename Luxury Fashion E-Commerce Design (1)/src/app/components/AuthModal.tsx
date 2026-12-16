import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useDragControls } from "motion/react";
import {
  X,
  Eye,
  EyeOff,
  GripHorizontal,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import {
  useLogin,
  useSignup,
  useForgotPassword,
  useGoogleAuth,
} from "../../hooks/useAuth";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  defaultMode?: "login" | "signup";
}

type Mode = "login" | "signup" | "forgot";

export function AuthModal({
  open,
  onClose,
  defaultMode = "login",
}: AuthModalProps) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  const dragControls = useDragControls();
  const constraintsRef = useRef(null);

  const { mutate: login, isPending: loggingIn } = useLogin();
  const { mutate: signup, isPending: signingUp } = useSignup();
  const { mutate: forgotPassword, isPending: sendingReset } =
    useForgotPassword();
  const { mutate: googleAuth, isPending: googleAuthPending } = useGoogleAuth();
  const isPending = loggingIn || signingUp || sendingReset || googleAuthPending;

  useEffect(() => {
    if (open) {
      setMode(defaultMode);
      setForm({ name: "", email: "", password: "" });
      setError("");
      setForgotSent(false);
    }
  }, [open, defaultMode]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (mode === "login") {
      login(
        { email: form.email, password: form.password },
        {
          onSuccess: () => onClose(),
          onError: (err: any) =>
            setError(err?.response?.data?.message || "Invalid credentials"),
        },
      );
    } else if (mode === "signup") {
      signup(
        { name: form.name, email: form.email, password: form.password },
        {
          onSuccess: () => onClose(),
          onError: (err: any) =>
            setError(
              err?.response?.data?.message || "Could not create account",
            ),
        },
      );
    } else {
      // forgot password
      forgotPassword(form.email, {
        onSuccess: () => setForgotSent(true),
        onError: (err: any) =>
          setError(err?.response?.data?.message || "Could not send reset link"),
      });
    }
  };

  const handleGoogleSuccess = (credentialResponse: CredentialResponse) => {
    setError("");
    if (!credentialResponse.credential) {
      setError("Google sign-in failed. Please try again.");
      return;
    }
    googleAuth(credentialResponse.credential, {
      onSuccess: () => onClose(),
      onError: (err: any) =>
        setError(err?.response?.data?.message || "Google sign-in failed"),
    });
  };

  const field = (label: string, key: keyof typeof form, type = "text") => (
    <div className="flex flex-col gap-1.5">
      <label
        style={{
          fontFamily: "var(--font-body)",
          color: "var(--text-secondary)",
          fontSize: "10px",
          letterSpacing: "0.25em",
        }}
        className="uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <input
          type={
            key === "password" ? (showPassword ? "text" : "password") : type
          }
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          required
          disabled={isPending}
          style={{
            width: "100%",
            backgroundColor: "var(--surface-card)",
            border: "1px solid var(--border-gold-strong)",
            color: "var(--text-primary)",
            fontFamily: "var(--font-body)",
            fontSize: "13px",
            padding: "12px 16px",
            letterSpacing: "0.04em",
            outline: "none",
          }}
          className="focus:border-[var(--border-gold-strong)] transition-colors duration-200 placeholder:text-[var(--text-tertiary)] disabled:opacity-50"
        />
        {key === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-secondary)",
            }}
            className="hover:text-[var(--gold)] transition-colors duration-200"
          >
            {showPassword ? (
              <EyeOff size={14} strokeWidth={1.5} />
            ) : (
              <Eye size={14} strokeWidth={1.5} />
            )}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <AnimatePresence>
      {open && (
        // Full-screen drag constraint layer — invisible, non-blocking
        <motion.div
          ref={constraintsRef}
          className="fixed inset-0 z-50 pointer-events-none"
        >
          {/* Backdrop — separate layer so it doesn't interfere with drag bounds */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 pointer-events-auto"
            style={{ backgroundColor: "var(--overlay-backdrop)" }}
          />

          {/* Modal */}
          <motion.div
            drag
            dragControls={dragControls}
            dragListener={false}
            dragMomentum={false}
            dragConstraints={constraintsRef}
            initial={{ opacity: 0, scale: 0.97, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 16 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="pointer-events-auto absolute"
            style={{
              top: "50%",
              left: "50%",
              x: "-50%",
              y: "-50%",
              width: "min(440px, calc(100vw - 32px))",
              backgroundColor: "var(--surface-base)",
              border: "1px solid var(--border-gold)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle bar */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              style={{
                borderBottom: "1px solid var(--border-gold)",
                padding: "10px 16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "grab",
                userSelect: "none",
              }}
              className="active:cursor-grabbing"
            >
              <GripHorizontal
                size={16}
                strokeWidth={1.5}
                style={{ color: "var(--border-gold-strong)" }}
              />
            </div>

            {/* Close */}
            <button
              onClick={onClose}
              style={{
                position: "absolute",
                top: 44,
                right: 20,
                color: "var(--text-secondary)",
              }}
              className="hover:text-[var(--gold)] transition-colors duration-200"
            >
              <X size={18} strokeWidth={1.5} />
            </button>

            {/* Back button — only in forgot-password mode */}
            {mode === "forgot" && (
              <button
                onClick={() => {
                  setMode("login");
                  setError("");
                  setForgotSent(false);
                }}
                style={{
                  position: "absolute",
                  top: 44,
                  left: 20,
                  color: "var(--text-secondary)",
                }}
                className="hover:text-[var(--gold)] transition-colors duration-200"
              >
                <ArrowLeft size={18} strokeWidth={1.5} />
              </button>
            )}

            <div className="px-10 py-10">
              {/* Logo */}
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  color: "var(--text-primary)",
                  letterSpacing: "0.35em",
                  fontSize: "20px",
                }}
                className="font-light mb-8"
              >
                VELOUR
              </p>

              {/* Mode tabs — hidden in forgot-password mode */}
              {mode !== "forgot" && (
                <div
                  className="flex mb-8"
                  style={{ borderBottom: "1px solid var(--border-gold)" }}
                >
                  {(["login", "signup"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setMode(m);
                        setError("");
                      }}
                      style={{
                        fontFamily: "var(--font-body)",
                        fontSize: "10px",
                        letterSpacing: "0.25em",
                        color:
                          mode === m ? "var(--gold)" : "var(--text-secondary)",
                        borderBottom:
                          mode === m
                            ? "1px solid #c9a84c"
                            : "1px solid transparent",
                        marginBottom: "-1px",
                        paddingBottom: "12px",
                        paddingRight: "24px",
                      }}
                      className="uppercase transition-colors duration-200"
                    >
                      {m === "login" ? "Sign In" : "Create Account"}
                    </button>
                  ))}
                </div>
              )}

              {mode === "forgot" && (
                <p
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--text-primary)",
                    fontSize: "22px",
                  }}
                  className="font-light mb-8"
                >
                  Reset password
                </p>
              )}

              {/* Forgot-password success state */}
              {mode === "forgot" && forgotSent ? (
                <div className="flex flex-col items-center text-center gap-4 py-6">
                  <CheckCircle2
                    size={36}
                    strokeWidth={1.2}
                    style={{ color: "var(--gold)" }}
                  />
                  <p
                    style={{
                      fontFamily: "var(--font-body)",
                      color: "var(--text-primary)",
                      fontSize: "13px",
                      lineHeight: 1.6,
                    }}
                  >
                    If an account exists for{" "}
                    <span style={{ color: "var(--gold)" }}>{form.email}</span>,
                    a reset link is on its way. Check your inbox.
                  </p>
                  <button
                    onClick={() => {
                      setMode("login");
                      setForgotSent(false);
                    }}
                    style={{
                      color: "var(--gold)",
                      fontFamily: "var(--font-body)",
                      fontSize: "11px",
                      letterSpacing: "0.1em",
                    }}
                    className="underline underline-offset-2 mt-2"
                  >
                    Back to sign in
                  </button>
                </div>
              ) : (
                <>
                  {/* Form */}
                  <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                    <AnimatePresence mode="wait">
                      {mode === "signup" && (
                        <motion.div
                          key="name"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          {field("Full Name", "name")}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {field("Email", "email", "email")}

                    {mode !== "forgot" &&
                      field("Password", "password", "password")}

                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setError("");
                        }}
                        style={{
                          alignSelf: "flex-end",
                          color: "var(--text-secondary)",
                          fontFamily: "var(--font-body)",
                          fontSize: "11px",
                          letterSpacing: "0.04em",
                          marginTop: "-8px",
                        }}
                        className="hover:text-[var(--gold)] transition-colors duration-200"
                      >
                        Forgot password?
                      </button>
                    )}

                    {/* Error */}
                    {error && (
                      <p
                        style={{
                          color: "rgba(201,76,76,0.9)",
                          fontFamily: "var(--font-body)",
                          fontSize: "11px",
                          letterSpacing: "0.06em",
                        }}
                      >
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isPending}
                      style={{
                        backgroundColor: "var(--gold)",
                        color: "var(--surface-base)",
                        fontFamily: "var(--font-body)",
                        fontSize: "11px",
                        letterSpacing: "0.25em",
                        padding: "15px",
                        marginTop: 4,
                      }}
                      className="uppercase font-medium hover:bg-[var(--gold)] transition-colors duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {mode === "login" &&
                        (isPending ? "Signing in…" : "Sign In")}
                      {mode === "signup" &&
                        (isPending ? "Creating account…" : "Create Account")}
                      {mode === "forgot" &&
                        (isPending ? "Sending…" : "Send Reset Link")}
                    </button>
                  </form>

                  {/* Google sign-in — hidden in forgot-password mode */}
                  {mode !== "forgot" && (
                    <>
                      <div className="flex items-center gap-3 my-6">
                        <div
                          style={{
                            flex: 1,
                            height: 1,
                            backgroundColor: "var(--border-gold)",
                          }}
                        />
                        <span
                          style={{
                            fontFamily: "var(--font-body)",
                            color: "var(--text-tertiary)",
                            fontSize: "10px",
                            letterSpacing: "0.2em",
                          }}
                          className="uppercase"
                        >
                          Or
                        </span>
                        <div
                          style={{
                            flex: 1,
                            height: 1,
                            backgroundColor: "var(--border-gold)",
                          }}
                        />
                      </div>

                      <div className="flex justify-center">
                        <GoogleLogin
                          onSuccess={handleGoogleSuccess}
                          onError={() =>
                            setError("Google sign-in failed. Please try again.")
                          }
                          theme="filled_black"
                          shape="rectangular"
                          width="320"
                        />
                      </div>
                    </>
                  )}

                  {/* Switch mode */}
                  {mode !== "forgot" && (
                    <p
                      style={{
                        fontFamily: "var(--font-body)",
                        color: "var(--text-secondary)",
                        fontSize: "11px",
                        textAlign: "center",
                        marginTop: 24,
                        letterSpacing: "0.04em",
                      }}
                    >
                      {mode === "login"
                        ? "New to Velour? "
                        : "Already have an account? "}
                      <button
                        onClick={() => {
                          setMode(mode === "login" ? "signup" : "login");
                          setError("");
                        }}
                        style={{ color: "var(--gold)" }}
                        className="underline underline-offset-2 hover:text-[var(--gold)] transition-colors duration-200"
                      >
                        {mode === "login" ? "Create account" : "Sign in"}
                      </button>
                    </p>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
