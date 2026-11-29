// Comandos nativos e ciclo de vida da janela principal do CosturaOS.
// https://tauri.app/develop/calling-rust/

mod etiqueta;

use std::{thread, time::Duration};
use tauri::Manager;

/// A janela nasce oculta em `tauri.conf.json` para que a interface apareça já desenhada sem piscar.
/// Se a interface não exibir a janela dentro deste prazo, o Rust restaura a moldura padrão e a exibe.
const PRAZO_EXIBICAO_JANELA: Duration = Duration::from_secs(15);

/// Verifica se a configuração do atualizador possui chave pública e pelo menos um endpoint válido.
fn updater_config_valido(config: Option<&serde_json::Value>) -> bool {
    let Some(config) = config else {
        return false;
    };

    let chave = config
        .get("pubkey")
        .and_then(|valor| valor.as_str())
        .map(str::trim)
        .unwrap_or("");

    let endpoints = config
        .get("endpoints")
        .and_then(|valor| valor.as_array())
        .map(|lista| {
            lista
                .iter()
                .filter(|item| item.as_str().is_some_and(|texto| !texto.trim().is_empty()))
                .count()
        })
        .unwrap_or(0);

    !chave.is_empty() && endpoints > 0
}

#[tauri::command]
fn canal_atualizacao_configurado(app: tauri::AppHandle) -> bool {
    updater_config_valido(app.config().plugins.0.get("updater"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            canal_atualizacao_configurado,
            etiqueta::gerar_etiqueta_termica,
            etiqueta::salvar_etiqueta_para_impressao
        ])
        .setup(|app| {
            let handle = app.handle().clone();
            thread::spawn(move || {
                thread::sleep(PRAZO_EXIBICAO_JANELA);
                if let Some(janela) = handle.get_webview_window("main")
                    && matches!(janela.is_visible(), Ok(false))
                {
                    let _ = janela.set_decorations(true);
                    let _ = janela.maximize();
                    let _ = janela.show();
                }
            });
            Ok(())
        });

    // Atualização automática: o app instalado consulta o latest.json publicado pelo workflow de release.
    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_updater::Builder::new().build());

    builder
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o CosturaOS");
}

#[cfg(test)]
mod tests {
    use super::updater_config_valido;
    use serde_json::json;

    #[test]
    fn crate_compila() {
        assert_eq!(2 + 2, 4);
    }

    #[test]
    fn updater_sem_config_retorna_falso() {
        assert!(!updater_config_valido(None));
    }

    #[test]
    fn updater_vazio_ou_incompleto_retorna_falso() {
        assert!(!updater_config_valido(Some(
            &json!({ "pubkey": "", "endpoints": [] })
        )));
        assert!(!updater_config_valido(Some(
            &json!({ "pubkey": "chave", "endpoints": [] })
        )));
        assert!(!updater_config_valido(Some(&json!({
            "pubkey": "chave",
            "endpoints": ["   "]
        }))));
        assert!(!updater_config_valido(Some(&json!({
            "pubkey": "  ",
            "endpoints": ["https://exemplo.test/latest.json"]
        }))));
    }

    #[test]
    fn updater_com_chave_e_endpoint_retorna_verdadeiro() {
        let cfg = json!({
            "pubkey": "chave-publica-valida",
            "endpoints": ["https://github.com/Gil4s/costuraos-releases/releases/latest/download/latest.json"]
        });
        assert!(updater_config_valido(Some(&cfg)));
    }
}
