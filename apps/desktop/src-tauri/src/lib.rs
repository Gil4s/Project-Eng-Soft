// Comandos nativos (impressão de etiquetas etc.) entram aqui e são registrados no invoke_handler.
// https://tauri.app/develop/calling-rust/

mod etiqueta;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_process::init())
        .invoke_handler(tauri::generate_handler![
            etiqueta::gerar_etiqueta_termica,
            etiqueta::salvar_etiqueta_para_impressao
        ]);

    // Atualização automática: o app instalado consulta o latest.json publicado pelo workflow de release.
    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_updater::Builder::new().build());

    builder
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o CosturaOS");
}

#[cfg(test)]
mod tests {
    #[test]
    fn crate_compila() {
        assert_eq!(2 + 2, 4);
    }
}
