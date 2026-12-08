import { Suspense } from "react";
import ResetPassword from "@/components/admin/reset-password";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPassword />
    </Suspense>
  );
}
