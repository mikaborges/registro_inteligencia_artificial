BEGIN;

CREATE TABLE areas (
    id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome      VARCHAR(150) NOT NULL,
    descricao TEXT
);

CREATE TABLE ferramentas (
    id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome       VARCHAR(150) NOT NULL,
    fornecedor VARCHAR(150),
    descricao  TEXT
);

CREATE TABLE casos_de_uso (
    id              INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titulo          VARCHAR(200) NOT NULL,
    descricao       TEXT NOT NULL,
    area_id         INTEGER NOT NULL REFERENCES areas(id) ON DELETE RESTRICT,
    ferramenta_id   INTEGER NOT NULL REFERENCES ferramentas(id) ON DELETE RESTRICT,
    tipo_informacao VARCHAR(20) NOT NULL
        CHECK (tipo_informacao IN ('PUBLICA', 'INTERNA', 'PESSOAL', 'CONFIDENCIAL')),
    status          VARCHAR(20) NOT NULL
        CHECK (status IN ('RASCUNHO', 'EM_ANALISE', 'APROVADO', 'REJEITADO'))
);

CREATE TABLE revisoes_casos_de_uso (
    id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    caso_de_uso_id INTEGER NOT NULL REFERENCES casos_de_uso(id) ON DELETE RESTRICT,
    data_status    TIMESTAMP NOT NULL DEFAULT NOW(),
    status         VARCHAR(20) NOT NULL
        CHECK (status IN ('APROVADO', 'REJEITADO')),
    nome_revisor   VARCHAR(150) NOT NULL,
    comentario     TEXT NOT NULL
);

CREATE INDEX idx_casos_de_uso_status ON casos_de_uso(status);

COMMIT;
