// Deixa só os dígitos: "(84) 99999-1234" vira "84999991234".
export function onlyDigits(value: string): string {
  return value.replace(/\D/g, "");
}

// Mostra o telefone no formato brasileiro. Se não reconhecer o tamanho, devolve como veio.
export function formatPhone(value: string): string {
  const digits = onlyDigits(value);
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return value;
}

// Celular brasileiro válido: DDD (2 dígitos) + 9 + 8 dígitos = 11 dígitos. Aceita o +55 na frente.
// Devolve só os dígitos (sem o 55) ou null se o número não servir.
export function normalizeMobile(value: string): string | null {
  let digits = onlyDigits(value);
  if (digits.length === 13 && digits.startsWith("55")) digits = digits.slice(2);
  return /^[1-9][1-9]9\d{8}$/.test(digits) ? digits : null;
}
