import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Session, User } from "@supabase/supabase-js";
import { Loader2, MailCheck } from "lucide-react";

import { ROUTES } from "../routes";
import { resendConfirmationEmail } from "../clients";
import SignUpForm from "../components/SignUpForm";
import AuthLayout from "../components/AuthLayout";
import { Button } from "@/components/ui/button";
import { isMobileApp } from "../utils/isMobile";

interface ISignUpProps {
  signUp: ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) => Promise<{
    data: { user: User | null; session: Session | null } | null;
    error: string;
  }>;
}

const SignUp: React.FC<ISignUpProps> = ({ signUp }) => {
  const isMobile = isMobileApp();
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
  const [isResending, setIsResending] = useState(false);
  const [resendStatus, setResendStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const navigate = useNavigate();

  const onSignUp = async ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) => {
    setMessage("");
    setIsLoading(true);
    const { error, data } = await signUp({
      email,
      password,
    });

    if (error) {
      setMessage(error);
    } else if (data?.session && data?.user) {
      navigate(ROUTES.HOME);
    } else if (data?.user) {
      setConfirmationEmail(email);
    }

    setIsLoading(false);
  };

  const handleResend = async () => {
    if (!confirmationEmail) return;
    setIsResending(true);
    setResendStatus(null);

    const { error } = await resendConfirmationEmail(confirmationEmail);
    if (error) {
      setResendStatus({ type: "error", text: error.message });
    } else {
      setResendStatus({
        type: "success",
        text: "Confirmation email sent. Please check your inbox.",
      });
    }
    setIsResending(false);
  };

  return (
    <AuthLayout isMobile={isMobile}>
      {confirmationEmail ? (
        <div className="w-full space-y-5">
          <div className="flex flex-col space-y-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-primary-ink">
              <MailCheck className="h-5 w-5" aria-hidden />
            </div>
            <h1 className="text-lg font-semibold text-foreground">
              Check your email to confirm your account
            </h1>
            <p className="text-sm text-muted-foreground">
              We sent a confirmation link to{" "}
              <span className="font-medium text-foreground">{confirmationEmail}</span>.
              Open the link in your email to finish creating your account.
            </p>
          </div>

          {resendStatus && (
            <div
              className={
                resendStatus.type === "error"
                  ? "rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                  : "rounded-md border border-border bg-accent/50 px-3 py-2 text-sm text-foreground"
              }
            >
              {resendStatus.text}
            </div>
          )}

          <div className="grid gap-2">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleResend}
              disabled={isResending}
            >
              {isResending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-label="Sending" />
              ) : (
                "Resend confirmation email"
              )}
            </Button>
          </div>

          <div className="text-sm text-muted-foreground">
            <Link
              to={ROUTES.SIGN_IN}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      ) : (
        <SignUpForm isLoading={isLoading} message={message} onSignUp={onSignUp} />
      )}
    </AuthLayout>
  );
};

export default SignUp;
