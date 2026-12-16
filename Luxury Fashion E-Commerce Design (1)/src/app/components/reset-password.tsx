import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";
import { useResetPassword } from "../../hooks/useAuth";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const { mutate: resetPassword, isPending } = useResetPassword();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    resetPassword(
      { token, password },
      {
        onSuccess: () => setSuccess(true),
        onError: (err: any) =>
          setError(
            err?.response?.data?.message || "Reset link is invalid or expired",
          ),
      },
    );
  };

  if (!token) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "var(--surface-base)" }}
      >
        <div className="flex flex-col items-center text-center gap-4 px-6">
          <XCircle
            size={36}
            strokeWidth={1.2}
            style={{ color: "rgba(201,76,76,0.9)" }}
          />
          <p
            style={{
              fontFamily: "var(--font-body)",
              color: "var(--text-primary)",
              fontSize: "14px",
            }}
          >
            This reset link is missing or invalid.
          </p>
          <button
            onClick={() => navigate("/")}
            style={{
              color: "var(--gold)",
              fontFamily: "var(--font-body)",
              fontSize: "11px",
              letterSpacing: "0.1em",
            }}
            className="underline underline-offset-2"
          >
            Back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: "var(--surface-base)" }}
    >
      <div
        style={{
          width: "min(440px, 100%)",
          backgroundColor: "var(--surface-base)",
          border: "1px solid var(--border-gold)",
          padding: "48px 40px",
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-display)",
            color: "var(--text-primary)",
            letterSpacing: "0.35em",
            fontSize: "20px",
          }}
          className="font-light mb-8 text-center"
        >
          VELOUR
        </p>

        {success ? (
          <div className="flex flex-col items-center text-center gap-4">
            <CheckCircle2
              size={36}
              strokeWidth={1.2}
              style={{ color: "var(--gold)" }}
            />
            <p
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                fontSize: "22px",
              }}
              className="font-light"
            >
              Password reset
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              Your password has been updated. You can now sign in with your new
              password.
            </p>
            <button
              onClick={() => navigate("/")}
              style={{
                backgroundColor: "var(--gold)",
                color: "var(--surface-base)",
                fontFamily: "var(--font-body)",
                fontSize: "11px",
                letterSpacing: "0.25em",
                padding: "13px 28px",
                marginTop: 8,
              }}
              className="uppercase font-medium"
            >
              Go to VELOUR
            </button>
          </div>
        ) : (
          <>
            <p
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
                fontSize: "22px",
              }}
              className="font-light mb-2"
            >
              Set a new password
            </p>
            <p
              style={{
                fontFamily: "var(--font-body)",
                color: "var(--text-secondary)",
                fontSize: "12px",
                lineHeight: 1.6,
              }}
              className="mb-8"
            >
              Choose a new password for your account.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
                    className="disabled:opacity-50"
                  />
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
                </div>
              </div>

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
                  Confirm Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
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
                  className="disabled:opacity-50"
                />
              </div>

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
                {isPending ? "Resetting…" : "Reset Password"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
