// Portal público (CSU08): o cliente informa o número da OS e os 4 últimos dígitos do celular.
// A consulta vai pela função consultar_os_publica do Supabase (RN07, RNF04). Ainda não está ligada.
export default function App() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-navy">Consulte sua OS</h1>
        <p className="text-ink/80">Veja em que etapa está o conserto da sua máquina.</p>
      </header>
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Número da OS</span>
          <input className="rounded border border-navy/30 bg-white px-3 py-2" placeholder="OS-2026-0042" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">4 últimos dígitos do celular</span>
          <input
            className="rounded border border-navy/30 bg-white px-3 py-2"
            inputMode="numeric"
            maxLength={4}
            placeholder="1234"
          />
        </label>
        <button className="rounded bg-navy px-4 py-2 font-semibold text-paper" type="submit">
          Consultar
        </button>
      </form>
    </main>
  );
}
