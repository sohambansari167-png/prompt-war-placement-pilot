import { ArrowLeft, ArrowRight, KeyRound, LockKeyhole, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Brand } from "../components/Brand";
import { useAuth } from "../contexts/AuthContext";
import { getAuthErrorMessage, requestPasswordReset } from "../services/auth";
import { missingSupabaseVariables, supabaseConfigured } from "../services/supabase";

export type AuthMode = "login" | "register" | "forgot-password" | "update-password";

interface AuthPageProps {
  mode: AuthMode;
}

export function AuthPage({ mode }: AuthPageProps) {
  const { register, signIn, signInWithGoogle, updatePassword, profileError } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";
  const isForgotPassword = mode === "forgot-password";
  const isUpdatePassword = mode === "update-password";
  const title = isRegister ? "Create your account"
    : isForgotPassword ? "Reset your password"
      : isUpdatePassword ? "Choose a new password"
        : "Welcome back";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (isRegister && name.trim().length < 2) {
      setError("Enter your full name using at least two characters.");
      return;
    }
    if ((isRegister || isUpdatePassword) && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegister) {
        const hasActiveSession = await register(name, email, password);
        if (!hasActiveSession) {
          setNotice("If this email can be registered, check its inbox for a confirmation link before signing in.");
        }
      } else if (isUpdatePassword) {
        await updatePassword(password);
        setNotice("Your password has been updated.");
        window.location.hash = "#/dashboard";
      } else if (isForgotPassword) {
        await requestPasswordReset(email);
        setNotice("If an account exists for this email, password reset instructions will be sent.");
      } else {
        await signIn(email, password);
      }
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setNotice(null);
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <header className="auth-header">
        <Brand />
        <a href="#/" className="auth-home-link"><ArrowLeft size={14} /> Back to home</a>
      </header>
      <div className="auth-content">
        <section className="auth-card">
          <div className="auth-card-heading">
            <div className="auth-icon"><LockKeyhole size={20} /></div>
            <span className="auth-eyebrow">YOUR CAMPUS CAREER WORKSPACE</span>
            <h1>{title}</h1>
            <p>{isRegister
              ? "Create a secure account to save your profile and build a placement plan."
              : isForgotPassword
                ? "Enter the email address linked to your PlacementPilot account."
                : isUpdatePassword
                  ? "Choose a new password for your account."
                  : "Sign in to pick up where you left off."}</p>
          </div>

          {!supabaseConfigured && (
            <div className="supabase-setup-notice" role="status">
              <ShieldCheck size={18} />
              <div>
                <strong>Connect Supabase to enable accounts</strong>
                <p>Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase URL and publishable key, enable Email and Google sign-in, and run <code>supabase/schema.sql</code>.</p>
                <small>Missing settings: {missingSupabaseVariables.join(", ")}</small>
              </div>
            </div>
          )}

          {supabaseConfigured && profileError && <div className="form-alert form-alert-error" role="alert">{profileError}</div>}
          {error && <div className="form-alert form-alert-error" role="alert">{error}</div>}
          {notice && <div className="form-alert form-alert-success" role="status">{notice}</div>}

          {!isForgotPassword && !isUpdatePassword && (
            <>
              <button className="button auth-google-button" type="button" onClick={() => void handleGoogleSignIn()} disabled={isSubmitting || !supabaseConfigured}>
                <span className="google-mark" aria-hidden="true">G</span>
                Continue with Google
              </button>
              <div className="auth-divider"><span>or continue with email</span></div>
            </>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <label className="form-field">
                <span>Full name</span>
                <div className="input-wrap"><UserRound size={16} /><input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Aarav Shah" required maxLength={80} /></div>
              </label>
            )}
            <label className="form-field">
              <span>Email address</span>
              <div className="input-wrap"><Mail size={16} /><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@college.edu" required /></div>
            </label>
            {!isForgotPassword && (
              <label className="form-field">
                <span>Password</span>
                <div className="input-wrap"><KeyRound size={16} /><input type="password" autoComplete={isRegister || isUpdatePassword ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister || isUpdatePassword ? "At least 8 characters" : "Enter your password"} minLength={8} required /></div>
              </label>
            )}
            {(isRegister || isUpdatePassword) && (
              <label className="form-field">
                <span>Confirm password</span>
                <div className="input-wrap"><KeyRound size={16} /><input type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Re-enter your password" minLength={8} required /></div>
              </label>
            )}
            <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting || !supabaseConfigured}>
              {isSubmitting ? "Please wait…" : isRegister ? "Create account" : isForgotPassword ? "Send reset link" : isUpdatePassword ? "Save new password" : "Sign in"}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? <>Already have an account? <a href="#/login">Sign in</a></>
              : isForgotPassword ? <a href="#/login">Back to sign in</a>
                : isUpdatePassword ? <a href="#/dashboard">Back to your workspace</a>
                  : <>New to PlacementPilot? <a href="#/register">Create an account</a></>}
          </div>
          {!isRegister && !isForgotPassword && !isUpdatePassword && <a className="forgot-link" href="#/forgot-password">Forgot your password?</a>}
        </section>
        <aside className="auth-side-note">
          <div className="auth-side-orb"><ShieldCheck size={25} /></div>
          <span>YOUR WORK, YOURS</span>
          <h2>A plan that<br />moves with you.</h2>
          <p>Your profile and preparation data are saved to your own account. Only you can access your student record.</p>
          <div className="auth-privacy-note"><LockKeyhole size={15} /> Protected by Google sign-in and Supabase row-level security.</div>
        </aside>
      </div>
      <footer className="auth-footer"><span>PlacementPilot · CAMPUS</span><span>Secure student workspace</span></footer>
    </main>
  );
}
