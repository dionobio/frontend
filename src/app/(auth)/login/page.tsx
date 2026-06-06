import { Card } from "@/components/ui/Card";
import { LoginForm } from "@/components/auth/LoginForm";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <Card>
      <Suspense>
        <LoginForm />
      </Suspense>
    </Card>
  );
}
