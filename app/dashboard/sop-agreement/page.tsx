'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { sopRules } from '@/lib/mock-data'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { Shield, BookOpen, AlertTriangle, Monitor, CheckCircle2 } from 'lucide-react'

const categoryInfo = {
  tata_tertib: {
    title: 'Tata Tertib Laboratorium',
    icon: BookOpen,
    color: 'bg-blue-500/10 text-blue-600',
  },
  k3: {
    title: 'Keselamatan dan Kesehatan Kerja (K3)',
    icon: AlertTriangle,
    color: 'bg-amber-500/10 text-amber-600',
  },
  penggunaan_peralatan: {
    title: 'Penggunaan Peralatan',
    icon: Monitor,
    color: 'bg-emerald-500/10 text-emerald-600',
  },
}

export default function SOPAgreementPage() {
  const router = useRouter()
  const { user, updateSOPAgreement, hasAgreedToSOP } = useAuth()
  const [agreed, setAgreed] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // If already agreed, redirect to dashboard
  if (hasAgreedToSOP) {
    router.push('/dashboard')
    return null
  }

  const handleSubmit = async () => {
    if (!agreed) {
      toast.error('Anda harus menyetujui semua peraturan untuk melanjutkan')
      return
    }

    setIsSubmitting(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    updateSOPAgreement()
    toast.success('Terima kasih telah menyetujui peraturan laboratorium')
    router.push('/dashboard')
  }

  const groupedRules = sopRules.reduce((acc, rule) => {
    if (!acc[rule.category]) {
      acc[rule.category] = []
    }
    acc[rule.category].push(rule)
    return acc
  }, {} as Record<string, typeof sopRules>)

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 p-4">
      <Card className="w-full max-w-2xl border-0 shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Shield className="h-8 w-8" />
          </div>
          <CardTitle className="text-2xl font-bold">Persetujuan SOP & K3</CardTitle>
          <CardDescription className="text-balance">
            Selamat datang, <span className="font-medium">{user?.name}</span>. Sebelum menggunakan fasilitas laboratorium, 
            harap baca dan setujui peraturan berikut.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] rounded-lg border bg-muted/30 p-4">
            <div className="space-y-6">
              {Object.entries(groupedRules).map(([category, rules]) => {
                const info = categoryInfo[category as keyof typeof categoryInfo]
                const Icon = info.icon

                return (
                  <div key={category}>
                    <div className="mb-3 flex items-center gap-2">
                      <Badge variant="secondary" className={info.color}>
                        <Icon className="mr-1.5 h-3.5 w-3.5" />
                        {info.title}
                      </Badge>
                    </div>
                    <div className="space-y-3">
                      {rules
                        .sort((a, b) => a.order - b.order)
                        .map((rule, index) => (
                          <div
                            key={rule.id}
                            className="flex gap-3 rounded-lg bg-background p-3"
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                              {index + 1}
                            </span>
                            <div>
                              <p className="font-medium text-sm">{rule.title}</p>
                              <p className="mt-1 text-sm text-muted-foreground">
                                {rule.description}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                    <Separator className="mt-4" />
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-lg border bg-muted/50 p-4">
            <Checkbox
              id="agreement"
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(checked === true)}
              className="mt-0.5"
            />
            <label
              htmlFor="agreement"
              className="text-sm leading-relaxed cursor-pointer"
            >
              Saya telah membaca, memahami, dan menyetujui seluruh peraturan tata tertib, 
              keselamatan dan kesehatan kerja (K3), serta ketentuan penggunaan peralatan 
              di Laboratorium Informatika. Saya bersedia mematuhi semua peraturan yang berlaku.
            </label>
          </div>
          <Button
            onClick={handleSubmit}
            disabled={!agreed || isSubmitting}
            className="w-full"
            size="lg"
          >
            <CheckCircle2 className="mr-2 h-4 w-4" />
            {isSubmitting ? 'Memproses...' : 'Setuju dan Lanjutkan'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
