use serde::Deserialize;
use std::fs;

const LARGURA_PADRAO: usize = 32;
const LARGURA_MINIMA: usize = 24;
const LARGURA_MAXIMA: usize = 64;

#[derive(Debug, Clone, Deserialize)]
pub struct DadosEtiquetaOs {
    pub numero_os: String,
    pub cliente_nome: String,
    pub maquina: String,
    pub numero_serie: Option<String>,
    pub servico_nome: String,
    pub previsao_entrega: Option<String>,
    pub acessorios: Vec<String>,
    pub largura_colunas: Option<usize>,
}

fn largura_efetiva(largura: Option<usize>) -> usize {
    largura
        .unwrap_or(LARGURA_PADRAO)
        .clamp(LARGURA_MINIMA, LARGURA_MAXIMA)
}

fn centralizar(texto: &str, largura: usize) -> String {
    let chars = texto.chars().count();
    if chars >= largura {
        return texto.to_string();
    }
    let espacos = (largura - chars) / 2;
    format!("{}{}", " ".repeat(espacos), texto)
}

fn quebrar_linha(texto: &str, largura: usize) -> Vec<String> {
    let limpo = texto.trim();
    if limpo.is_empty() {
        return vec![];
    }

    let mut linhas = Vec::new();
    let mut atual = String::new();

    for palavra in limpo.split_whitespace() {
        let tam_atual = atual.chars().count();
        let tam_palavra = palavra.chars().count();

        if tam_atual == 0 {
            atual.push_str(palavra);
        } else if tam_atual + 1 + tam_palavra <= largura {
            atual.push(' ');
            atual.push_str(palavra);
        } else {
            linhas.push(atual);
            atual = palavra.to_string();
        }
    }

    if !atual.is_empty() {
        linhas.push(atual);
    }

    linhas
}

fn sanitizar_nome_arquivo(numero_os: &str) -> String {
    let filtrado: String = numero_os
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_')
        .collect();
    if filtrado.is_empty() {
        "os".to_string()
    } else {
        filtrado
    }
}

/// Formata uma etiqueta térmica em texto puro (58 mm = 32 col; 80 mm = 48 col) para identificação no balcão.
pub fn formatar_etiqueta_termica(dados: &DadosEtiquetaOs) -> Result<String, String> {
    let numero_os = dados.numero_os.trim();
    if numero_os.is_empty() {
        return Err("Número da OS obrigatório para gerar a etiqueta.".to_string());
    }

    let largura = largura_efetiva(dados.largura_colunas);
    let divisor_duplo = "=".repeat(largura);
    let divisor_simples = "-".repeat(largura);

    let mut linhas = vec![
        divisor_duplo.clone(),
        centralizar("COSTURAOS - OFICINA", largura),
        centralizar(numero_os, largura),
        divisor_duplo.clone(),
    ];

    linhas.extend(quebrar_linha(
        &format!("Cliente: {}", dados.cliente_nome.trim()),
        largura,
    ));
    linhas.extend(quebrar_linha(
        &format!("Maquina: {}", dados.maquina.trim()),
        largura,
    ));

    if let Some(serie) = dados
        .numero_serie
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        linhas.extend(quebrar_linha(&format!("Serie: {serie}"), largura));
    }

    linhas.extend(quebrar_linha(
        &format!("Servico: {}", dados.servico_nome.trim()),
        largura,
    ));

    if let Some(previsao) = dados
        .previsao_entrega
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        linhas.extend(quebrar_linha(&format!("Previsao: {previsao}"), largura));
    }

    linhas.push(divisor_simples);
    linhas.push("Acessorios:".to_string());

    let acessorios_limpos: Vec<&str> = dados
        .acessorios
        .iter()
        .map(String::as_str)
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .collect();

    if acessorios_limpos.is_empty() {
        linhas.push("- Somente a maquina".to_string());
    } else {
        for item in acessorios_limpos {
            linhas.extend(quebrar_linha(&format!("- {item}"), largura));
        }
    }

    linhas.push(divisor_duplo);
    linhas.push(String::new());

    Ok(linhas.join("\n"))
}

#[tauri::command]
pub fn gerar_etiqueta_termica(dados: DadosEtiquetaOs) -> Result<String, String> {
    formatar_etiqueta_termica(&dados)
}

#[tauri::command]
pub fn salvar_etiqueta_para_impressao(dados: DadosEtiquetaOs) -> Result<String, String> {
    let conteudo = formatar_etiqueta_termica(&dados)?;
    let sufixo = sanitizar_nome_arquivo(&dados.numero_os);
    let caminho = std::env::temp_dir().join(format!("costuraos-etiqueta-{sufixo}.txt"));

    fs::write(&caminho, conteudo)
        .map_err(|erro| format!("Não foi possível gravar o arquivo de etiqueta: {erro}"))?;

    Ok(caminho.to_string_lossy().into_owned())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn exemplo_dados() -> DadosEtiquetaOs {
        DadosEtiquetaOs {
            numero_os: "OS-2026-0042".to_string(),
            cliente_nome: "Maria do Carmo Silva".to_string(),
            maquina: "Singer Facilita Pro 2968".to_string(),
            numero_serie: Some("SG-2968-10483".to_string()),
            servico_nome: "Regulagem de ponto e tensão".to_string(),
            previsao_entrega: Some("30/11/2026".to_string()),
            acessorios: vec!["Pedal elétrico".to_string(), "Cabo de força".to_string()],
            largura_colunas: Some(32),
        }
    }

    #[test]
    fn formata_etiqueta_58mm_com_numero_os_e_acessorios() {
        let texto = formatar_etiqueta_termica(&exemplo_dados()).expect("etiqueta válida");
        assert!(texto.contains("COSTURAOS - OFICINA"));
        assert!(texto.contains("OS-2026-0042"));
        assert!(texto.contains("Serie: SG-2968-10483"));
        assert!(texto.contains("- Pedal elétrico"));
        assert!(texto.contains("- Cabo de força"));
        assert!(texto.lines().any(|linha| linha == "Acessorios:"));
        assert!(!texto.contains("RN0"));
    }

    #[test]
    fn informa_quando_nao_ha_acessorios_adicionais() {
        let mut dados = exemplo_dados();
        dados.acessorios.clear();
        dados.largura_colunas = Some(48);

        let texto = formatar_etiqueta_termica(&dados).expect("etiqueta válida");
        assert!(texto.contains("- Somente a maquina"));
        assert!(texto.contains(&"=".repeat(48)));
    }

    #[test]
    fn recusa_os_vazia_e_sanitiza_nome_arquivo() {
        let mut dados = exemplo_dados();
        dados.numero_os = "   ".to_string();
        assert!(formatar_etiqueta_termica(&dados).is_err());

        assert_eq!(sanitizar_nome_arquivo("../OS-2026/001"), "OS-2026001");
        assert_eq!(sanitizar_nome_arquivo("///"), "os");
    }
}
