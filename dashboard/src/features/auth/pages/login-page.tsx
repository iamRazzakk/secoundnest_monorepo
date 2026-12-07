import { zodResolver } from '@hookform/resolvers/zod'
import { Building2, Eye, EyeOff, LoaderCircle, Lock, Mail, ShieldCheck, Wrench } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { BrandMark } from '@/components/shared/brand-mark'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { env } from '@/config/env'
import { cn } from '@/lib/utils'
import { DEMO_ACCOUNTS } from '@/mocks/accounts'
import { ProductPreview } from '../components/product-preview'
import { useLogin } from '../hooks'
import { loginSchema, type LoginInput } from '../schemas'

const YEAR = new Date().getFullYear()

const demoIcons = { super_admin: ShieldCheck, garage_owner: Building2, staff: Wrench }

export default function LoginPage() {
  const loginMutation = useLogin()
  const [showPassword, setShowPassword] = useState(false)
  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })
  const { errors } = form.formState
  const email = useWatch({ control: form.control, name: 'email' })
  const submit = form.handleSubmit((values) => loginMutation.mutate(values))

  const fillDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    form.setValue('email', account.email, { shouldValidate: true })
    form.setValue('password', account.password, { shouldValidate: true })
  }

  return (
    <div className="bg-background grid min-h-svh lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-6 py-6 sm:px-10 lg:px-16">
        <BrandMark />

        <div className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-10">
          <div className="mb-8">
            <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">
              Sign in to your garage
            </h1>
            <p className="text-muted-foreground mt-2 text-sm">
              Owners, staff and admins. Customers use the link we send on WhatsApp.
            </p>
          </div>

          {env.VITE_USE_MOCKS && (
            <div className="mb-6">
              <p className="text-muted-foreground mb-2 text-xs font-medium">Try a demo account</p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((account) => {
                  const Icon = demoIcons[account.user.role]
                  const active = email === account.email
                  return (
                    <button
                      key={account.email}
                      type="button"
                      onClick={() => fillDemo(account)}
                      aria-pressed={active}
                      className={cn(
                        'bg-card flex items-center gap-2 rounded-lg border p-2 text-left transition-all',
                        'hover:border-foreground/20 focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                        active && 'border-primary bg-primary/5 ring-primary ring-1',
                      )}
                    >
                      <span
                        className={cn(
                          'bg-muted text-muted-foreground grid size-7 shrink-0 place-items-center rounded-lg transition-colors',
                          active && 'bg-primary text-primary-foreground',
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 truncate text-sm font-medium">{account.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <form className="space-y-4" onSubmit={submit} noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@garage.com"
                  className="h-11 pl-9"
                  aria-invalid={!!errors.email}
                  {...form.register('email')}
                />
              </div>
              {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground text-xs font-medium"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="h-11 px-9"
                  aria-invalid={!!errors.password}
                  {...form.register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-md"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-destructive text-sm">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full text-[0.9375rem]"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending && <LoaderCircle className="animate-spin" />}
              Sign in
            </Button>
          </form>
        </div>

        <footer className="text-muted-foreground flex items-center justify-between text-xs">
          <span>© {YEAR} SecondNest</span>
          <span className="flex gap-4">
            <a href="#" className="hover:text-foreground">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground">
              Terms
            </a>
          </span>
        </footer>
      </div>

      {/* Product side */}
      <div className="relative hidden p-3 lg:block">
        <ProductPreview />
      </div>
    </div>
  )
}
