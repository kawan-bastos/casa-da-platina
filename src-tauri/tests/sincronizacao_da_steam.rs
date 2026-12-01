use std::{
    io::{self, BufRead, BufReader, Read, Write},
    net::{TcpListener, TcpStream},
    path::Path,
    thread,
    time::{Duration, Instant},
};

use casa_da_platina::{
    catalogo_local::CatalogoLocal, sincronizacao_steam, steam_local::SteamLocal,
    steam_proxy::ProxySteam,
};
use serde_json::{json, Value};
use tempfile::tempdir;

const ID: &str = "76561202255233023";
const PERFIL: &str = "https://steamcommunity.com/id/perfil-de-teste/";
const PACOTE: &str = include_str!("../../exemplos/pacotes/farol-da-neblina.json");
const PACOTE_SEM_APPID: &str = include_str!("../../exemplos/pacotes/metro-da-aurora.json");

struct Troca {
    caminho: &'static str,
    entrada: Value,
    estado: u16,
    corpo: String,
    cabecalhos: &'static str,
    antes_de_responder: Option<Box<dyn FnOnce() + Send>>,
}

impl Troca {
    fn nova(caminho: &'static str, entrada: Value, dados: Value) -> Self {
        Self {
            caminho,
            entrada,
            estado: 200,
            corpo: json!({"dados": dados}).to_string(),
            cabecalhos: "",
            antes_de_responder: None,
        }
    }

    fn falha(mut self, estado: u16, codigo: &str, cabecalhos: &'static str) -> Self {
        self.estado = estado;
        self.corpo =
            json!({"erro": {"codigo": codigo, "mensagem": "mensagem externa"}}).to_string();
        self.cabecalhos = cabecalhos;
        self
    }
}

fn perfil() -> Troca {
    Troca::nova(
        "/v1/perfil",
        json!({"perfil": PERFIL}),
        json!({"idSteam64": ID}),
    )
}

fn biblioteca(ids: &[u32]) -> Troca {
    let jogos = ids
        .iter()
        .map(|id| json!({ "idAplicativo": id, "nome": format!("Jogo {id}") }))
        .collect::<Vec<_>>();
    Troca::nova("/v1/biblioteca", json!({"idSteam64": ID}), json!(jogos))
}

fn conquistas(id: u32, concluida: bool) -> Troca {
    Troca::nova(
        "/v1/conquistas",
        json!({"idSteam64": ID, "idAplicativo": id}),
        json!([
            {"identificador": "CONQUISTA", "concluida": concluida, "nome": "Conquista de teste"}
        ]),
    )
}

fn instalar(pasta: &Path, catalogo: &[(&str, u32)]) {
    let banco = CatalogoLocal::abrir(pasta).unwrap();
    for (nome, id) in catalogo {
        let mut pacote: Value = serde_json::from_str(PACOTE).unwrap();
        pacote["manifesto"]["identificador"] = json!(format!("teste-{nome}"));
        pacote["jogo"]["identificador"] = json!(nome);
        pacote["jogo"]["id_aplicativo_steam"] = json!(id);
        banco.instalar(&pacote.to_string()).unwrap();
    }
    banco.instalar(PACOTE_SEM_APPID).unwrap();
}

fn com_proxy(trocas: Vec<Troca>, executar: impl FnOnce(&ProxySteam)) {
    let ouvinte = TcpListener::bind("127.0.0.1:0").unwrap();
    ouvinte.set_nonblocking(true).unwrap();
    let proxy = ProxySteam::novo(&format!("http://{}", ouvinte.local_addr().unwrap())).unwrap();
    let servidor = thread::spawn(move || {
        for troca in trocas {
            simular(&ouvinte, troca);
        }
    });
    executar(&proxy);
    servidor.join().unwrap();
}

fn aguardar_cliente(ouvinte: &TcpListener) -> TcpStream {
    let limite = Instant::now() + Duration::from_secs(5);
    loop {
        match ouvinte.accept() {
            Ok((conexao, _)) => return conexao,
            Err(erro) if erro.kind() == io::ErrorKind::WouldBlock && Instant::now() < limite => {
                thread::sleep(Duration::from_millis(5));
            }
            Err(erro) => panic!("A requisição HTTP de teste não chegou: {erro}"),
        }
    }
}

fn simular(ouvinte: &TcpListener, troca: Troca) {
    let mut conexao = aguardar_cliente(ouvinte);
    conexao.set_nonblocking(false).unwrap();
    conexao
        .set_read_timeout(Some(Duration::from_secs(5)))
        .unwrap();
    let mut leitor = BufReader::new(&mut conexao);
    let mut linha = String::new();
    leitor.read_line(&mut linha).unwrap();
    assert_eq!(linha.trim_end(), format!("POST {} HTTP/1.1", troca.caminho));

    let mut tamanho = None;
    loop {
        linha.clear();
        assert_ne!(leitor.read_line(&mut linha).unwrap(), 0);
        if linha == "\r\n" {
            break;
        }
        let (nome, valor) = linha.split_once(':').unwrap();
        assert_ne!(nome.to_ascii_lowercase(), "x-webapi-key");
        if nome.eq_ignore_ascii_case("content-length") {
            tamanho = Some(valor.trim().parse().unwrap());
        }
    }
    let mut corpo = vec![0; tamanho.unwrap()];
    leitor.read_exact(&mut corpo).unwrap();
    assert_eq!(
        serde_json::from_slice::<Value>(&corpo).unwrap(),
        troca.entrada
    );
    if let Some(acao) = troca.antes_de_responder {
        acao();
    }
    write!(conexao, "HTTP/1.1 {} Teste\r\nContent-Type: application/json\r\nConnection: close\r\nContent-Length: {}\r\n{}\r\n{}",
        troca.estado, troca.corpo.len(), troca.cabecalhos, troca.corpo).unwrap();
}

#[test]
fn interrompe_a_importacao_quando_o_vinculo_e_removido_durante_uma_consulta() {
    let pasta = tempdir().unwrap();
    instalar(pasta.path(), &[("jogo-a", 440)]);
    let pasta_da_consulta = pasta.path().to_path_buf();
    let mut resposta_pendente = biblioteca(&[440]);
    resposta_pendente.antes_de_responder = Some(Box::new(move || {
        SteamLocal::abrir(&pasta_da_consulta)
            .unwrap()
            .desvincular()
            .unwrap();
    }));
    com_proxy(vec![perfil(), resposta_pendente], |proxy| {
        let erro = sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL).unwrap_err();
        assert_eq!(erro.codigo, "vinculo_alterado");
        assert!(SteamLocal::abrir(pasta.path())
            .unwrap()
            .ler()
            .unwrap()
            .importacao
            .is_none());
    });
}

#[test]
fn importa_biblioteca_e_consulta_somente_os_appids_instalados_em_comum() {
    let pasta = tempdir().unwrap();
    instalar(
        pasta.path(),
        &[
            ("jogo-a", 440),
            ("outro-guia", 440),
            ("fora-da-biblioteca", 570),
        ],
    );
    com_proxy(
        vec![perfil(), biblioteca(&[440, 999]), conquistas(440, true)],
        |proxy| {
            let resultado = sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL).unwrap();
            assert!(resultado.falhas_de_conquistas.is_empty());
            assert_eq!(resultado.importacao.id_steam64, ID);
            assert_eq!(resultado.importacao.biblioteca.jogos.len(), 2);
            assert_eq!(resultado.importacao.conquistas_por_jogo.len(), 1);
            assert_eq!(
                resultado.importacao.conquistas_por_jogo[0]
                    .id_aplicativo
                    .get(),
                440
            );
            assert!(resultado.importacao.conquistas_por_jogo[0].conquistas[0].concluida);
            let estado = SteamLocal::abrir(pasta.path()).unwrap().ler().unwrap();
            assert_eq!(estado.importacao.unwrap(), resultado.importacao);
        },
    );
}

#[test]
fn preserva_cache_no_perfil_privado_sem_rede_e_em_resposta_da_biblioteca_inconsistente() {
    let pasta = tempdir().unwrap();
    com_proxy(
        vec![
            perfil().falha(400, "perfil_invalido", ""),
            perfil(),
            biblioteca(&[440]),
            biblioteca(&[]).falha(422, "dados_indisponiveis", ""),
            biblioteca(&[440, 440]),
        ],
        |proxy| {
            let erro = sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL).unwrap_err();
            assert_eq!(erro.codigo, "perfil_invalido");
            sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL).unwrap();
            let banco = SteamLocal::abrir(pasta.path()).unwrap();
            let antes = banco.ler().unwrap();
            assert_eq!(
                sincronizacao_steam::atualizar(pasta.path(), proxy, false)
                    .unwrap_err()
                    .codigo,
                "dados_indisponiveis"
            );
            assert_eq!(
                sincronizacao_steam::atualizar(pasta.path(), proxy, false)
                    .unwrap_err()
                    .codigo,
                "resposta_invalida"
            );
            assert_eq!(banco.ler().unwrap(), antes);
        },
    );

    let banco = SteamLocal::abrir(pasta.path()).unwrap();
    let antes = banco.ler().unwrap();
    com_proxy(vec![], |proxy| {
        assert_eq!(
            sincronizacao_steam::atualizar(pasta.path(), proxy, false)
                .unwrap_err()
                .codigo,
            "sem_conexao"
        );
    });
    assert_eq!(banco.ler().unwrap(), antes);
}

#[test]
fn atualiza_biblioteca_e_preserva_conquistas_quando_o_proxy_limita_as_consultas() {
    let pasta = tempdir().unwrap();
    instalar(
        pasta.path(),
        &[("jogo-a", 440), ("jogo-b", 441), ("jogo-c", 442)],
    );
    com_proxy(
        vec![
            perfil(),
            biblioteca(&[440, 441, 442]),
            conquistas(440, true),
            conquistas(441, true),
            conquistas(442, true),
            biblioteca(&[440, 441, 999]),
            conquistas(440, false).falha(429, "limite_requisicoes", "Retry-After: 45\r\n"),
        ],
        |proxy| {
            let anterior = sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL)
                .unwrap()
                .importacao;
            let atualizado = sincronizacao_steam::atualizar(pasta.path(), proxy, false).unwrap();
            assert_eq!(atualizado.falhas_de_conquistas.len(), 1);
            let falha = &atualizado.falhas_de_conquistas[0];
            assert_eq!(falha.id_aplicativo.get(), 440);
            assert_eq!(falha.erro.tentar_novamente_em_segundos, Some(45));
            assert!(!falha.erro.mensagem.contains("mensagem externa"));
            assert_eq!(
                atualizado.importacao.conquistas_por_jogo,
                anterior.conquistas_por_jogo[..2]
            );
            let jogos = atualizado
                .importacao
                .biblioteca
                .jogos
                .iter()
                .map(|jogo| jogo.id_aplicativo.get())
                .collect::<Vec<_>>();
            assert_eq!(jogos, [440, 441, 999]);
            let estado = SteamLocal::abrir(pasta.path()).unwrap().ler().unwrap();
            assert_eq!(estado.importacao.unwrap(), atualizado.importacao);
        },
    );
}

#[test]
fn consulta_em_segundo_plano_apenas_conquistas_pendentes_sem_reconsultar_a_biblioteca() {
    let pasta = tempdir().unwrap();
    instalar(pasta.path(), &[("jogo-a", 440), ("jogo-b", 441)]);
    com_proxy(
        vec![
            perfil(),
            biblioteca(&[440, 441, 999]),
            conquistas(440, false),
            conquistas(441, true),
            conquistas(440, true),
        ],
        |proxy| {
            let anterior = sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL)
                .unwrap()
                .importacao;
            assert!(!anterior.atualizacao_automatica);
            let erro = sincronizacao_steam::atualizar(pasta.path(), proxy, true).unwrap_err();
            assert_eq!(erro.codigo, "atualizacao_automatica_desativada");
            let anterior =
                sincronizacao_steam::definir_atualizacao_automatica(pasta.path(), ID, true)
                    .unwrap();
            let banco = SteamLocal::abrir(pasta.path()).unwrap();
            let antes = banco.ler().unwrap();
            let sem_mudancas = sincronizacao_steam::atualizar(pasta.path(), proxy, true).unwrap();
            assert!(sem_mudancas.falhas_de_conquistas.is_empty());
            assert_eq!(banco.ler().unwrap(), antes);

            let mut vencido = anterior.clone();
            vencido.conquistas_por_jogo[0].atualizadas_em = 0;
            vencido.biblioteca.atualizada_em = 100;
            assert!(banco.salvar(antes.revisao, &vencido).unwrap());
            let resultado = sincronizacao_steam::atualizar(pasta.path(), proxy, true).unwrap();
            assert!(resultado.falhas_de_conquistas.is_empty());
            assert!(resultado.importacao.conquistas_por_jogo[0].conquistas[0].concluida);
            assert_eq!(
                resultado.importacao.conquistas_por_jogo[1],
                anterior.conquistas_por_jogo[1]
            );
            assert_eq!(resultado.importacao.biblioteca, vencido.biblioteca);
        },
    );
}

#[test]
fn revogar_atualizacao_automatica_interrompe_lote_em_andamento_e_preserva_cache() {
    let pasta = tempdir().unwrap();
    instalar(pasta.path(), &[("jogo-a", 440), ("jogo-b", 441)]);
    let pasta_da_consulta = pasta.path().to_path_buf();
    let mut resposta_pendente = conquistas(440, true);
    resposta_pendente.antes_de_responder = Some(Box::new(move || {
        sincronizacao_steam::definir_atualizacao_automatica(&pasta_da_consulta, ID, false).unwrap();
    }));
    com_proxy(
        vec![
            perfil(),
            biblioteca(&[440, 441]),
            conquistas(440, false),
            conquistas(441, false),
            resposta_pendente,
        ],
        |proxy| {
            sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL).unwrap();
            sincronizacao_steam::definir_atualizacao_automatica(pasta.path(), ID, true).unwrap();
            let banco = SteamLocal::abrir(pasta.path()).unwrap();
            let estado = banco.ler().unwrap();
            let mut importacao = estado.importacao.unwrap();
            for jogo in &mut importacao.conquistas_por_jogo {
                jogo.atualizadas_em = 0;
            }
            assert!(banco.salvar(estado.revisao, &importacao).unwrap());
            assert_eq!(
                sincronizacao_steam::atualizar(pasta.path(), proxy, true)
                    .unwrap_err()
                    .codigo,
                "vinculo_alterado"
            );
            importacao.atualizacao_automatica = false;
            assert_eq!(banco.ler().unwrap().importacao, Some(importacao));
            assert_eq!(
                sincronizacao_steam::atualizar(pasta.path(), proxy, true)
                    .unwrap_err()
                    .codigo,
                "atualizacao_automatica_desativada"
            );
        },
    );
}

#[test]
fn preserva_a_preferencia_sem_cache_e_a_redefine_ao_desvincular() {
    let pasta = tempdir().unwrap();
    com_proxy(
        vec![perfil(), biblioteca(&[440]), perfil(), biblioteca(&[440])],
        |proxy| {
            sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL).unwrap();
            sincronizacao_steam::definir_atualizacao_automatica(pasta.path(), ID, true).unwrap();
            std::fs::remove_file(pasta.path().join("steam.sqlite")).unwrap();

            let banco = SteamLocal::abrir(pasta.path()).unwrap();
            let estado = banco.ler().unwrap();
            assert!(estado.importacao.is_none());
            assert!(estado.atualizacao_automatica);

            let resultado = sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL).unwrap();
            assert!(resultado.importacao.atualizacao_automatica);
            assert_eq!(banco.ler().unwrap().importacao, Some(resultado.importacao));

            banco.desvincular().unwrap();
            let estado = SteamLocal::abrir(pasta.path()).unwrap().ler().unwrap();
            assert!(estado.importacao.is_none());
            assert!(!estado.atualizacao_automatica);
        },
    );
}

#[test]
fn rejeita_proxy_http_remoto_credenciais_e_redirecionamento() {
    for endereco in [
        "http://exemplo.test",
        "https://nome:senha@exemplo.test",
        "https://exemplo.test/?query=1",
        "https://exemplo.test/#perfil",
    ] {
        assert_eq!(
            ProxySteam::novo(endereco).err().unwrap().codigo,
            "proxy_invalido"
        );
    }
    let pasta = tempdir().unwrap();
    com_proxy(
        vec![perfil().falha(302, "rota_invalida", "Location: /v1/biblioteca\r\n")],
        |proxy| {
            assert_eq!(
                sincronizacao_steam::vincular(pasta.path(), proxy, PERFIL)
                    .unwrap_err()
                    .codigo,
                "resposta_invalida"
            );
            assert!(SteamLocal::abrir(pasta.path())
                .unwrap()
                .ler()
                .unwrap()
                .importacao
                .is_none());
        },
    );
}
