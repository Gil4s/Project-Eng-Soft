import { z } from "zod";
import type { Cliente } from "@costuraos/shared";
import { normalizeMobile, onlyDigits } from "@/lib/format";

// Regras do formulário de cliente (RF02). Os limites de tamanho vêm da tabela `clientes`.
export const clienteSchema = z.object({
  nome: z.string().trim().min(3, "Informe o nome completo.").max(150, "Nome muito longo."),
  // Um número só: o celular com DDD, que também é o WhatsApp do cliente.
  celular: z
    .string()
    .trim()
    .refine(
      (value) => normalizeMobile(value) !== null,
      "Informe o DDD e o celular com 9 dígitos. Ex.: (84) 99999-1234.",
    ),
  // Opcional: vazio é aceito; preenchido precisa ser CPF (11 dígitos) ou CNPJ (14).
  cpf_cnpj: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || [11, 14].includes(onlyDigits(value).length),
      "CPF tem 11 dígitos e CNPJ tem 14.",
    ),
  endereco: z.string().trim().max(300, "Endereço muito longo."),
});

export type ClienteFormData = z.infer<typeof clienteSchema>;

// O que a tabela espera ao inserir: sem id nem datas, que o banco gera.
export type NovoCliente = Pick<Cliente, "nome" | "telefone" | "whatsapp" | "cpf_cnpj" | "endereco">;

// Converte o que foi digitado no que vai para o banco: só dígitos no celular e null nos campos vazios.
// A tabela tem as colunas `telefone` e `whatsapp`; enquanto o banco não muda, o mesmo celular vai nas duas.
export function toNovoCliente(data: ClienteFormData): NovoCliente {
  const celular = normalizeMobile(data.celular) ?? onlyDigits(data.celular);
  return {
    nome: data.nome,
    telefone: celular,
    whatsapp: celular,
    cpf_cnpj: data.cpf_cnpj === "" ? null : onlyDigits(data.cpf_cnpj),
    endereco: data.endereco === "" ? null : data.endereco,
  };
}
