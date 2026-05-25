import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 p-4">
      <LoginForm />
      <p className="mt-6 text-center text-xs text-muted-foreground">
        Laboratorium Informatika MA
        <br />
        Gedung Utara, Lantai 1
      </p>
    </main>
  )
}
