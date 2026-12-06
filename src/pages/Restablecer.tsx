import { useEffect, useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

/**
 * Adonde lleva el enlace de «¿Olvidaste tu contraseña?». Supabase lee el enlace (el token viene en la URL) y abre una
 * sesión de recuperación; aquí se pone la contraseña nueva. Va fuera del Gate: con la sesión abierta, el Gate mandaría
 * directo al panel sin dejar cambiarla.
 */
export default function Restablecer() {
  const navigate = useNavigate()
  const [listo, setListo] = useState<"esperando" | "si" | "no">("esperando")
  const [nueva, setNueva] = useState("")
  const [repetir, setRepetir] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [hecho, setHecho] = useState(false)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((evento, sesion) => {
      if (evento === "PASSWORD_RECOVERY" || (sesion && evento === "SIGNED_IN")) setListo("si")
    })
    // Si el enlace ya se procesó antes de montar, la sesión ya está; si no llega en unos segundos, venció o es inválido.
    supabase.auth.getSession().then(({ data: d }) => {
      if (d.session) setListo("si")
    })
    const t = setTimeout(() => setListo((v) => (v === "esperando" ? "no" : v)), 4000)
    return () => {
      data.subscription.unsubscribe()
      clearTimeout(t)
    }
  }, [])

  async function guardar(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (nueva.length < 8) return setError("La contraseña debe tener al menos 8 caracteres.")
    if (nueva !== repetir) return setError("Las dos contraseñas no coinciden.")
    setGuardando(true)
    const { error: err } = await supabase.auth.updateUser({ password: nueva })
    setGuardando(false)
    if (err) {
      setError(
        err.message.toLowerCase().includes("different")
          ? "La nueva contraseña tiene que ser distinta a la anterior."
          : "No se pudo cambiar la contraseña. Pide un enlace nuevo e inténtalo otra vez.",
      )
      return
    }
    setHecho(true)
    setTimeout(() => navigate("/", { replace: true }), 1500)
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="brand-display text-[26px]">
            Cieza Barber<span className="text-muted-foreground">.</span>
          </CardTitle>
          <CardDescription className="brand-serif text-[14px]">Crea tu contraseña nueva.</CardDescription>
        </CardHeader>
        <CardContent>
          {hecho ? (
            <p className="text-sm">Listo, tu contraseña quedó cambiada. Entrando al panel…</p>
          ) : listo === "no" ? (
            <div className="flex flex-col gap-3 text-sm">
              <p>Este enlace ya venció o no es válido. Pide uno nuevo desde «¿Olvidaste tu contraseña?».</p>
              <Button variant="outline" onClick={() => navigate("/", { replace: true })}>
                Volver a iniciar sesión
              </Button>
            </div>
          ) : listo === "esperando" ? (
            <p className="text-sm text-muted-foreground">Verificando el enlace…</p>
          ) : (
            <form onSubmit={guardar} className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="nueva">Contraseña nueva</Label>
                <Input id="nueva" type="password" autoComplete="new-password" required value={nueva} onChange={(e) => setNueva(e.target.value)} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="repetir">Repite la contraseña</Label>
                <Input id="repetir" type="password" autoComplete="new-password" required value={repetir} onChange={(e) => setRepetir(e.target.value)} />
              </div>
              <p className="text-xs text-muted-foreground">Mínimo 8 caracteres.</p>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={guardando}>
                {guardando ? "Guardando…" : "Guardar contraseña"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
