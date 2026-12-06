import { useState, type FormEvent } from "react"
import { useAuth } from "@/lib/auth"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [olvido, setOlvido] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function pedirEnlace(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/restablecer`,
    })
    setSubmitting(false)
    if (error) {
      setError(
        error.status === 429
          ? "Ya se pidieron varios enlaces seguidos. Espera unos minutos e inténtalo otra vez."
          : "No se pudo enviar el enlace. Revisa el correo e inténtalo otra vez.",
      )
      return
    }
    // Mismo mensaje exista o no la cuenta: decir «ese correo no existe» le diría a cualquiera qué cuentas hay.
    setEnviado(true)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const { error } = await signIn(email, password)
    setSubmitting(false)
    if (error) setError("No se pudo iniciar sesión. Revisa el correo y la contraseña.")
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="brand-display text-[26px]">
            Cieza Barber<span className="text-muted-foreground">.</span>
          </CardTitle>
          <CardDescription className="brand-serif text-[14px]">
            {olvido ? "Recupera tu contraseña." : "Panel del estudio — inicia sesión."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {olvido ? (
            enviado ? (
              <div className="flex flex-col gap-4 text-sm">
                <p>
                  Si <b>{email.trim()}</b> tiene una cuenta, te llegará un correo con un enlace para crear una contraseña
                  nueva. Revisa también la carpeta de spam.
                </p>
                <Button variant="outline" onClick={() => { setOlvido(false); setEnviado(false) }}>
                  Volver a iniciar sesión
                </Button>
              </div>
            ) : (
              <form onSubmit={pedirEnlace} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="email-recuperar">Correo de tu cuenta</Label>
                  <Input
                    id="email-recuperar"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Enviando…" : "Enviarme el enlace"}
                </Button>
                <button type="button" onClick={() => { setOlvido(false); setError(null) }} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                  Volver a iniciar sesión
                </button>
              </form>
            )
          ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Correo</Label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={submitting} className="mt-2">
              {submitting ? "Ingresando…" : "Ingresar"}
            </Button>
            <button type="button" onClick={() => { setOlvido(true); setError(null) }} className="text-sm text-muted-foreground underline-offset-4 hover:underline">
              ¿Olvidaste tu contraseña?
            </button>
          </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
