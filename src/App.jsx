import { useState, useEffect } from "react";
import Header from "./components/Header.jsx";
import ProdutoForm from "./components/ProdutoForm.jsx";
import ProdutoCard from "./components/ProdutoCard.jsx";

const API = "https://jsonplaceholder.typicode.com/posts";

export default function App() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [produtoEmEdicao, setProdutoEmEdicao] = useState(null);

  useEffect(() => {
    async function buscarProdutos() {
      try {
        const resposta = await fetch(`${API}?_limit=6`);
        const dados = await resposta.json();
        const comPreco = dados.map((p) => ({
          ...p,
          preco: Number(((p.id * 37.9) % 380 + 29.9).toFixed(2)),
        }));
        setProdutos(comPreco);
      } catch (e) {
        setErro("Não foi possível carregar os produtos.");
      } finally {
        setCarregando(false);
      }
    }
    buscarProdutos();
  }, []);

  async function handleCriar(novo) {
  const resposta = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(novo),
  });

  const produtoCriado = await resposta.json();
      setProdutos([produtoCriado, ...produtos, ]);
    }

  async function handleAtualizar(id, dados) {
    const resposta = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    const produtoAtualizado = await resposta.json();
    setProdutos(
      produtos.map((p) => (p.id === id ? produtoAtualizado : p))
    );
    setProdutoEmEdicao(null);
  }

  async function handleExcluir(id) {
   const resposta = await fetch(`${API}/${id}`, {
      method: "DELETE",
    });

    if (resposta.ok) {
      setProdutos(produtos.filter((p) => p.id !== id));
    } else {
      alert("Erro ao excluir o produto.");
    }
  }

  return (
    <>
      <Header />
      <main className="wrap">
        <ProdutoForm
          produtoEmEdicao={produtoEmEdicao}
          onCriar={handleCriar}
          onAtualizar={handleAtualizar}
          onCancelar={() => setProdutoEmEdicao(null)}
        />

        <div className="section-head">
          <h3>Catálogo</h3>
          <span className="count">{produtos.length} produtos</span>
        </div>

        {carregando && <div className="aviso">Carregando produtos...</div>}
        {erro && <div className="aviso erro">{erro}</div>}

        {!carregando && !erro && (
          <div className="grid">
            {produtos.map((produto) => (
              <ProdutoCard
                key={produto.id}
                produto={produto}
                onEditar={setProdutoEmEdicao}
                onExcluir={handleExcluir}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
