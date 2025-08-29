import express, { response } from "express";
import cors from "cors";
import fs from "node:fs";
import { request } from "node:http";

const PORT = 3369;

const DATABASE_URL = "./database/BancoDeDados.json";

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());

app.post("/motoristas", (request, response) => {
  const { nome, data_nascimento, carteira_habilitacao } = request.body;

  // trim() vai tirar os espaçamentos desnecessários na aplicação
  if (!nome || typeof nome !== "string" || nome.trim() === "") {
    response
      .status(400)
      .json({ messagem: "O campo nome é obrigatório e deve ser um texto" });
    return;
  }
  if (
    !data_nascimento ||
    typeof data_nascimento !== "string" ||
    data_nascimento.trim() === ""
  ) {
    response
      .status(400)
      .json({
        messagem:
          "O campo da data de nacimento é obrigatório e deve ser um texto",
      });
    return;
  }
  if (
    !carteira_habilitacao ||
    typeof carteira_habilitacao !== "string" ||
    carteira_habilitacao.trim() === ""
  ) {
    response
      .status(400)
      .json({
        messagem:
          "O campo da carteira de habilitação é obrigatório e deve ser um texto",
      });
    return;
  }

  fs.readFile(DATABASE_URL, "utf-8", (err, data) => {
    if (err) {
      console.log(err);
      response.status(500).json({ messagem: "Erro ao ler arquivo" });
      return;
    }

    const BancoDeDados = JSON.parse(data);

    const novoMotorista = {
      id: Date.now().toString(),
      nome,
      data_nascimento,
      carteira_habilitacao,
    };

    BancoDeDados.motoristas.push(novoMotorista);
    fs.writeFile(DATABASE_URL, JSON.stringify(BancoDeDados, null, 2), (err) => {
      if (err) {
        response.status(500).json({ messagem: "Erro ao escrever no arquivo" });
        return;
      }
      response.status(201).json({ messagem: "Motorista cadastrado" });
    });
  });
});

app.post("/onibus", (request, response) => {
  const { placa, modelo, ano_fabricacao, capacidade } = request.body;

  // trim() vai tirar os espaçamentos desnecessários na aplicação
  if (!placa || typeof placa !== "string" || placa.trim() === "") {
    response
      .status(400)
      .json({ messagem: "O campo da placa é obrigatório e deve ser um texto" });
    return;
  }
  if (!modelo || typeof modelo !== "string" || modelo.trim() === "") {
    response
      .status(400)
      .json({
        messagem: "O campo do modelo é obrigatório e deve ser um texto",
      });
    return;
  }
  if (
    !ano_fabricacao ||
    typeof ano_fabricacao !== "string" ||
    ano_fabricacao.trim() === ""
  ) {
    response
      .status(400)
      .json({
        messagem:
          "O campo do ano de fabricação é obrigatório e deve ser um texto",
      });
    return;
  }
  if (
    !capacidade ||
    typeof capacidade !== "string" ||
    capacidade.trim() === ""
  ) {
    response
      .status(400)
      .json({
        messagem: "O campo da capacidade é obrigatório e deve ser um texto",
      });
    return;
  }

  fs.readFile(DATABASE_URL, "utf-8", (err, data) => {
    if (err) {
      console.log(err);
      response.status(500).json({ messagem: "Erro ao ler arquivo" });
      return;
    }

    const BancoDeDados = JSON.parse(data);

    const novoOnibus = {
      id: Date.now().toString(),
      placa,
      modelo,
      ano_fabricacao,
      capacidade,
    };

    BancoDeDados.onibus.push(novoOnibus);
    fs.writeFile(DATABASE_URL, JSON.stringify(BancoDeDados, null, 2), (err) => {
      if (err) {
        response.status(500).json({ messagem: "Erro ao escrever no arquivo" });
        return;
      }
      response.status(201).json({ messagem: "Registro de ônibus criado" });
    });
  });
});

app.get("/motoristas", (request, response) => {
  fs.readFile(DATABASE_URL, "utf-8", (err, data) => {
    if (err) {
      console.log(err);
      response.status(500).json({ messagem: "Erro ao ler arquivo" });
      return;
    }
    const BancoDeDados = JSON.parse(data);

    response.status(200).json({ motoristas: BancoDeDados.motoristas });
  });
});

app.get("/onibus", (request, response) => {
  fs.readFile(DATABASE_URL, "utf-8", (err, data) => {
    if (err) {
      console.log(err);
      response.status(500).json({ messagem: "Erro ao ler arquivo" });
      return;
    }
    const BancoDeDados = JSON.parse(data);

    response.status(200).json({ onibus: BancoDeDados.onibus });
  });
});

app.get("/onibus/motorista/:id", (request, response) => {
    const onibusId = request.params.id;

    fs.readFile(DATABASE_URL, "utf-8", (err, data) => {
        if (err) {
            console.log(err);
            return response.status(500).json({ mensagem: "Erro ao ler o arquivo" });
        }

        const BancoDeDados = JSON.parse(data);

        const onibus = BancoDeDados.onibus.find(o => o.id === onibusId);

        if (!onibus) {
            return response.status(404).json({ mensagem: "Ônibus não encontrado" });
        }

        if (!onibus.motoristas_ids || onibus.motoristas_ids.length === 0) {
            return response.status(200).json({
                onibus,
                motoristas: []
            });
        }

        const motoristasVinculados = db.motoristas.filter(m => onibus.motoristas_ids.includes(m.id));

        response.status(200).json({
            onibus,
            motoristas: motoristasVinculados
        });
    });
});

app.put("/motoristas/onibus/:id", (request, response) => {
    const motoristaId = request.params.id;
    const { onibus_id } = request.body;

    if (!onibus_id || typeof onibus_id !== "string") {
        return response.status(400).json({ mensagem: "O campo onibus_id é obrigatório e deve ser uma string" });
    }

    fs.readFile(DATABASE_URL, "utf-8", (err, data) => {
        if (err) {
            return response.status(500).json({ mensagem: "Erro ao ler o arquivo" });
        }

        const BancoDeDados = JSON.parse(data);

        // Verifica se motorista existe
        const motoristaIndex = BancoDeDados.motoristas.findIndex(m => m.id === motoristaId);
        if (motoristaIndex === -1) {
            return response.status(404).json({ mensagem: "Motorista não encontrado" });
        }

        // Verifica se o ônibus existe
        const onibus = BancoDeDados.onibus.find(o => o.id === onibus_id);
        if (!onibus) {
            return response.status(404).json({ mensagem: "Ônibus não encontrado" });
        }

        // Remove o motorista de outros ônibus (se já estava vinculado)
        BancoDeDados.onibus.forEach(o => {
            o.motoristas_ids = o.motoristas_ids?.filter(id => id !== motoristaId) || [];
        });

        // Vincula o motorista ao novo ônibus
        onibus.motoristas_ids = onibus.motoristas_ids || [];
        if (!onibus.motoristas_ids.includes(motoristaId)) {
            onibus.motoristas_ids.push(motoristaId);
        }

        // Atualiza o motorista com o ID do ônibus
        BancoDeDados.motoristas[motoristaIndex].onibus_id = onibus_id;

        // Salva no arquivo
        fs.writeFile(DATABASE_URL, JSON.stringify(BancoDeDados, null, 2), err => {
            if (err) {
                return response.status(500).json({ mensagem: "Erro ao salvar no arquivo" });
            }

            response.status(200).json({ mensagem: "Motorista vinculado ao ônibus com sucesso" });
        });
    });
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado na porta:${PORT}`);
});
