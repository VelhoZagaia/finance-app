"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { updatePerfil } from "@/lib/actions";
import type { Perfil } from "@/lib/types";

const AVATAR_LADO = 256; // px do quadrado final

// Lê o arquivo escolhido, recorta em quadrado e redimensiona para ~256px,
// devolvendo um data URL leve o bastante para caber no banco.
function redimensionar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("não foi possível ler o arquivo"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("imagem inválida"));
      img.onload = () => {
        const lado = Math.min(img.width, img.height);
        const sx = (img.width - lado) / 2;
        const sy = (img.height - lado) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_LADO;
        canvas.height = AVATAR_LADO;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas indisponível"));
        ctx.drawImage(img, sx, sy, lado, lado, 0, 0, AVATAR_LADO, AVATAR_LADO);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function PerfilPane({ perfil }: { perfil: Perfil }) {
  const router = useRouter();
  const [nome, setNome] = useState(perfil.nome);
  const [bio, setBio] = useState(perfil.bio ?? "");
  const [objetivos, setObjetivos] = useState(perfil.objetivos ?? "");
  const [avatar, setAvatar] = useState(perfil.avatar ?? "");
  const [erro, setErro] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const inicial = (nome.trim()[0] ?? "?").toUpperCase();

  const escolherFoto = async (file: File | undefined) => {
    if (!file) return;
    setErro("");
    try {
      setAvatar(await redimensionar(file));
    } catch {
      setErro("não foi possível processar essa imagem. tente outra.");
    }
  };

  const removerFoto = () => {
    setAvatar("");
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="settings-wrap">
      <form
        action={async (fd) => {
          await updatePerfil(fd);
          router.push("/menu");
        }}
        className="settings-card"
      >
        <h2>dados do perfil</h2>
        <p className="soft">como você aparece no menu do aplicativo.</p>

        <div className="perfil-avatar-row">
          <div className="avatar avatar-lg">
            {avatar ? <img src={avatar} alt="foto de perfil" /> : inicial}
          </div>
          <div className="perfil-avatar-actions">
            <button type="button" className="btn-primary" onClick={() => fileRef.current?.click()}>
              escolher foto
            </button>
            {avatar && (
              <button type="button" className="btn-link" onClick={removerFoto}>remover foto</button>
            )}
            <span className="form-hint">jpg ou png. a imagem é recortada em quadrado e redimensionada.</span>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => escolherFoto(e.target.files?.[0])}
          />
          <input type="hidden" name="avatar" value={avatar} />
        </div>

        <label className="form-field">
          <span>nome</span>
          <input
            name="nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="seu nome"
            required
          />
        </label>

        <label className="form-field">
          <span>biografia</span>
          <textarea
            name="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="uma linha sobre você"
            rows={3}
          />
        </label>

        <label className="form-field">
          <span>objetivos</span>
          <textarea
            name="objetivos"
            value={objetivos}
            onChange={(e) => setObjetivos(e.target.value)}
            placeholder="ex.: guardar R$ 10.000 até dezembro"
            rows={3}
          />
        </label>

        {erro && <p className="soft" style={{ color: "var(--red)" }}>{erro}</p>}

        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <button type="submit" className="btn-primary">salvar</button>
          <button type="button" className="btn-link" onClick={() => router.push("/menu")}>cancelar</button>
        </div>
      </form>
    </div>
  );
}
