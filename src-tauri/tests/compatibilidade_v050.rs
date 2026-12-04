use std::path::Path;

use casa_da_platina::{
    catalogo_local::CatalogoLocal,
    progresso_local::{AlteracaoProgresso, ModoSpoilers, ProgressoLocal},
    steam_local::SteamLocal,
};
use rusqlite::{params, Connection};
use tempfile::tempdir;

const JOGO: &str = "arquipelago-do-ambar";
const PACOTE: &str = "casa-da-platina-arquipelago-do-ambar";
const ETAPA: &str = "atravessar-o-canal";
const CONQUISTA: &str = "luz-da-enseada";
const ITEM: &str = "diario-da-rota";
const EXEMPLO: &str = include_str!("../../exemplos/pacotes/arquipelago-do-ambar.json");

// Monta um perfil fictício com os esquemas e o formato gravados pela v0.5.0.
fn criar_perfil_v050(pasta: &Path) {
    let catalogo = Connection::open(pasta.join("catalogo.sqlite")).unwrap();
    catalogo
        .execute_batch(
            "CREATE TABLE pacotes (
                identificador TEXT PRIMARY KEY NOT NULL,
                identificador_jogo TEXT NOT NULL UNIQUE,
                arquivo_json TEXT NOT NULL
            );",
        )
        .unwrap();
    catalogo
        .execute(
            "INSERT INTO pacotes VALUES (?1, ?2, ?3)",
            params![PACOTE, JOGO, EXEMPLO],
        )
        .unwrap();

    let progresso = Connection::open(pasta.join("progresso.sqlite")).unwrap();
    progresso
        .execute_batch(
            "CREATE TABLE roteiros (
                identificador_jogo TEXT PRIMARY KEY NOT NULL,
                etapa_atual TEXT,
                modo_spoilers TEXT NOT NULL DEFAULT 'sem_spoilers'
                    CHECK (modo_spoilers IN ('sem_spoilers', 'baseado_no_progresso', 'completo'))
            );
            CREATE TABLE marcacoes (
                identificador_jogo TEXT NOT NULL,
                tipo TEXT NOT NULL CHECK (tipo IN ('conquista', 'item_de_lista')),
                identificador TEXT NOT NULL,
                PRIMARY KEY (identificador_jogo, tipo, identificador)
            );",
        )
        .unwrap();
    progresso
        .execute(
            "INSERT INTO roteiros VALUES (?1, ?2, 'baseado_no_progresso')",
            params![JOGO, ETAPA],
        )
        .unwrap();
    progresso
        .execute(
            "INSERT INTO marcacoes VALUES (?1, 'conquista', ?2), (?1, 'item_de_lista', ?3)",
            params![JOGO, CONQUISTA, ITEM],
        )
        .unwrap();

    let steam = Connection::open(pasta.join("steam.sqlite")).unwrap();
    steam
        .execute_batch(
            "CREATE TABLE importacao_steam (
                chave INTEGER PRIMARY KEY CHECK (chave = 1),
                revisao INTEGER NOT NULL CHECK (revisao >= 0),
                dados_json TEXT
            );",
        )
        .unwrap();
    let importacao = r#"{
        "id_steam64":"76561197960265729",
        "atualizacao_automatica":true,
        "biblioteca":{"atualizada_em":100,"jogos":[{"id_aplicativo":123,"nome":"Jogo de teste"}]},
        "conquistas_por_jogo":[{"id_aplicativo":123,"atualizadas_em":101,"conquistas":[
            {"identificador":"CONQUISTA_TESTE","concluida":true,"nome":null}
        ]}]
    }"#;
    steam
        .execute(
            "INSERT INTO importacao_steam VALUES (1, 3, ?1)",
            [importacao],
        )
        .unwrap();
}

fn versao_do_progresso(pasta: &Path) -> i64 {
    Connection::open(pasta.join("progresso.sqlite"))
        .unwrap()
        .pragma_query_value(None, "user_version", |linha| linha.get(0))
        .unwrap()
}

#[test]
fn abre_perfil_da_v050_e_preserva_os_vinculos_do_mapa_apos_reabrir() {
    let pasta = tempdir().unwrap();
    criar_perfil_v050(pasta.path());
    assert_eq!(versao_do_progresso(pasta.path()), 0);

    let catalogo = CatalogoLocal::abrir(pasta.path()).unwrap();
    let pacotes = catalogo.listar().unwrap();
    let [pacote] = pacotes.as_slice() else {
        panic!("O perfil de teste deve ter um pacote instalado.");
    };
    let guia = pacote.guia.as_ref().unwrap();
    assert!(guia.etapas.iter().any(|etapa| etapa.identificador == ETAPA));
    let mapa = &pacote.mapas[0];
    let regiao = &mapa.regioes[0];
    assert!(catalogo
        .ler_imagem_de_mapa(PACOTE, &mapa.identificador, &regiao.identificador)
        .unwrap()
        .starts_with(b"\x89PNG\r\n\x1a\n"));
    let cais = regiao
        .marcadores
        .iter()
        .find(|ponto| ponto.identificador == "cais-da-enseada")
        .unwrap();
    let farol = regiao
        .marcadores
        .iter()
        .find(|ponto| ponto.identificador == "farol-da-enseada")
        .unwrap();
    assert_eq!(cais.itens, [ITEM]);
    assert_eq!(farol.conquistas, [CONQUISTA]);

    for _ in 0..2 {
        let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
        let progresso = banco.ler(&pacote.jogo.identificador).unwrap();
        assert_eq!(progresso.etapa_atual.as_deref(), Some(ETAPA));
        assert_eq!(progresso.modo_spoilers, ModoSpoilers::BaseadoNoProgresso);
        assert_eq!(progresso.conquistas_concluidas, farol.conquistas);
        assert_eq!(progresso.itens_concluidos, cais.itens);
        assert_eq!(versao_do_progresso(pasta.path()), 3);
    }

    ProgressoLocal::abrir(pasta.path())
        .unwrap()
        .atualizar(
            JOGO,
            AlteracaoProgresso::ModoSpoilers {
                modo: ModoSpoilers::Completo,
            },
        )
        .unwrap();
    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    assert_eq!(
        banco.ler(JOGO).unwrap().modo_spoilers,
        ModoSpoilers::Completo
    );

    let estado_steam = SteamLocal::abrir(pasta.path()).unwrap().ler().unwrap();
    assert_eq!(estado_steam.revisao, 3);
    let importacao = estado_steam.importacao.unwrap();
    assert!(importacao.atualizacao_automatica);
    assert_eq!(
        importacao.biblioteca.jogos[0].nome.as_deref(),
        Some("Jogo de teste")
    );
    assert!(importacao.conquistas_por_jogo[0].conquistas[0].concluida);

    let progresso = Connection::open(pasta.path().join("progresso.sqlite")).unwrap();
    let preferencia: bool = progresso
        .query_row(
            "SELECT atualizacao_automatica FROM preferencias_steam",
            [],
            |linha| linha.get(0),
        )
        .unwrap();
    assert!(preferencia);
    let steam = Connection::open(pasta.path().join("steam.sqlite")).unwrap();
    let dados_json: String = steam
        .query_row("SELECT dados_json FROM importacao_steam", [], |linha| {
            linha.get(0)
        })
        .unwrap();
    assert!(!dados_json.contains("atualizacao_automatica"));
}

#[test]
fn desfaz_a_migracao_da_preferencia_se_nao_conseguir_gravar_o_cache() {
    let pasta = tempdir().unwrap();
    criar_perfil_v050(pasta.path());
    let steam = Connection::open(pasta.path().join("steam.sqlite")).unwrap();
    steam
        .execute_batch(
            "CREATE TRIGGER bloquear_migracao BEFORE UPDATE OF dados_json ON importacao_steam
         BEGIN SELECT RAISE(ABORT, 'Falha simulada'); END;",
        )
        .unwrap();

    assert!(SteamLocal::abrir(pasta.path()).is_err());
    let progresso = Connection::open(pasta.path().join("progresso.sqlite")).unwrap();
    let preferencia_gravada: bool = progresso
        .query_row(
            "SELECT EXISTS (SELECT 1 FROM preferencias_steam)",
            [],
            |linha| linha.get(0),
        )
        .unwrap();
    assert!(!preferencia_gravada);
    let versao_cache: i64 = steam
        .pragma_query_value(None, "user_version", |linha| linha.get(0))
        .unwrap();
    assert_eq!(versao_cache, 0);
    let manual = ProgressoLocal::abrir(pasta.path())
        .unwrap()
        .ler(JOGO)
        .unwrap();
    assert_eq!(manual.etapa_atual.as_deref(), Some(ETAPA));

    steam
        .execute_batch("DROP TRIGGER bloquear_migracao;")
        .unwrap();
    let estado = SteamLocal::abrir(pasta.path()).unwrap().ler().unwrap();
    assert!(estado.importacao.unwrap().atualizacao_automatica);
}

#[test]
fn abre_o_banco_de_progresso_que_ja_tinha_o_esquema_um() {
    let pasta = tempdir().unwrap();
    criar_perfil_v050(pasta.path());
    let conexao = Connection::open(pasta.path().join("progresso.sqlite")).unwrap();
    conexao.pragma_update(None, "user_version", 1).unwrap();

    let banco = ProgressoLocal::abrir(pasta.path()).unwrap();
    assert_eq!(banco.ler(JOGO).unwrap().etapa_atual.as_deref(), Some(ETAPA));
    assert_eq!(versao_do_progresso(pasta.path()), 3);
}

#[test]
fn recusa_um_esquema_mais_novo_sem_alterar_o_progresso() {
    let pasta = tempdir().unwrap();
    criar_perfil_v050(pasta.path());
    let conexao = Connection::open(pasta.path().join("progresso.sqlite")).unwrap();
    conexao.pragma_update(None, "user_version", 999).unwrap();

    let Err(erro) = ProgressoLocal::abrir(pasta.path()) else {
        panic!("O banco com esquema mais novo deve ser recusado.");
    };
    assert!(erro.contains("999"));
    assert_eq!(versao_do_progresso(pasta.path()), 999);
    let etapa: String = conexao
        .query_row(
            "SELECT etapa_atual FROM roteiros WHERE identificador_jogo = ?1",
            [JOGO],
            |linha| linha.get(0),
        )
        .unwrap();
    assert_eq!(etapa, ETAPA);
}
