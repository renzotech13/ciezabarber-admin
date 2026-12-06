import { useEffect, useState, type FormEvent } from "react"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase"
import { useAuth } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

/**
 * Cambiar la propia contraseña con la sesión abierta. Pide la actual y la verifica antes de cambiarla: si alguien
 * encuentra el panel abierto en la tablet del local, no puede quedarse con la cuenta.
 */
export function CambiarContrasenaDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { session } = useAuth()
  const [actual, setActual] = useState("")
  const [nueva, setNueva] = useState("")
  const [repetir, setRepetir] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!open) return
    setActual("")
    setNueva("")
    setRepetir("")
    setError(null)
  }, [open])

  async function guardar(e: FormEvent) {
    e.preventDefault()
    setError(null)
    const correo = session?.user.email
    if (!correo) return setError("Tu sesión expiró. Vuelve a iniciar sesión.")
    if (nueva.length < 8) return setError("La contraseña nueva debe tener al menos 8 caracteres.")
    if (nueva !== repetir) return setError("Las dos contraseñas nuevas no coinciden.")
    if (nueva === actual) return setError("La nueva contraseña tiene que ser distinta a la actual.")

    setGuardando(true)
    const { error: errActual } = await supabase.auth.signInWithPassword({ email: correo, password: actual })
    if (errActual) {
      setGuardando(false)
      return setError("La contraseña actual no es correcta.")
    }
    const { error: errNueva } = await supabase.auth.updateUser({ password: nueva })
    setGuardando(false)
    if (errNueva) return setError("No se pudo cambiar la contraseña. Inténtalo otra vez.")
    toast.success("Contraseña cambiada.")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Cambiar contraseña</DialogTitle>
        </DialogHeader>
        <form onSubmit={guardar} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="pass-actual">Contraseña actual</Label>
            <Input id="pass-actual" type="password" autoComplete="current-password" required value={actual} onChange={(e) => setActual(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="pass-nueva">Contraseña nueva</Label>
            <Input id="pass-nueva" type="password" autoComplete="new-password" required value={nueva} onChange={(e) => setNueva(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="pass-repetir">Repite la nueva</Label>
            <Input id="pass-repetir" type="password" autoComplete="new-password" required value={repetir} onChange={(e) => setRepetir(e.target.value)} />
          </div>
          <p className="text-xs text-muted-foreground">Mínimo 8 caracteres.</p>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" disabled={guardando}>
            {guardando ? "Guardando…" : "Cambiar contraseña"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
