from flask import Blueprint, jsonify, request
import sqlite3

perfumes_bp = Blueprint("perfumes", __name__)

#────BUSCA NO BANCO DE DADOS────────────────────
def buscar_todos_perfumes():
    conn = sqlite3.connect("backend/perfumes.db")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM perfumes")
    linhas = cursor.fetchall()
    conn.close()
    perfumes = []

    for linha in linhas:
        perfumes.append({
            "id": linha["id"],
            "name": linha["name"],
            "brand": linha["brand"],
            "description": linha["description"],
            "tags": linha["tags"].split(","),
            "notes": {
                "top": linha["top_notes"].split(",") if linha["top_notes"] else [],
                "heart": linha["heart_notes"].split(",") if linha["heart_notes"] else [],
                "base": linha["base_notes"].split(",") if linha["base_notes"] else []
            },
            "featured": bool(linha["featured"]),
            "family": linha["family"],
            "main_accords": linha["main_accords"].split(",") if linha["main_accords"] else [],
            "occasion": linha["occasion"].split(",") if linha["occasion"] else [],
            "season": linha["season"].split(",") if linha["season"] else [],
            "period": linha["period"].split(",") if linha["period"] else [],
            "image_url": linha["image_url"],
        })
    return perfumes

#─────ROTA PERFUMES──────────────────────────────────────────────
@perfumes_bp.route("/api/perfumes", methods=["GET"])
def listar_perfumes():
    perfumes = buscar_todos_perfumes()
    return jsonify(perfumes)

#─────ROTA BUSCA POR ID──────────────────────────────────────────────
@perfumes_bp.route("/api/perfumes/<int:id>", methods=["GET"])
def buscar_perfume(id):

    conn = sqlite3.connect("backend/perfumes.db")
    conn.row_factory = sqlite3.Row

    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM perfumes WHERE id = ?",
        (id,)
    )

    linha = cursor.fetchone()

    conn.close()

    if not linha:
        return jsonify({
            "error": "Perfume não encontrado"
        }), 404

    perfume = {
        "id": linha["id"],
        "name": linha["name"],
        "brand": linha["brand"],
        "description": linha["description"],

        "tags": linha["tags"].split(","),

        "notes": {
            "top": linha["top_notes"].split(",") if linha["top_notes"] else [],
            "heart": linha["heart_notes"].split(",") if linha["heart_notes"] else [],
            "base": linha["base_notes"].split(",") if linha["base_notes"] else []
        },
        "family": linha["family"],
        "main_accords": linha["main_accords"].split(",") if linha["main_accords"] else [],
        "occasion": linha["occasion"].split(",") if linha["occasion"] else [],
        "season": linha["season"].split(",") if linha["season"] else [],
        "period": linha["period"].split(",") if linha["period"] else [],
        "featured": bool(linha["featured"]),
        "image_url": linha["image_url"],
    }

    return jsonify(perfume)

#─────ROTA BUSCA POR NOME──────────────────────────────────────────────
@perfumes_bp.route("/api/perfumes/search")
def buscar_perfumes():

    query = request.args.get("q", "").lower()

    todos_perfumes = buscar_todos_perfumes()

    resultados = [
        p for p in todos_perfumes
        if query in p["name"].lower()
        or query in p["brand"].lower()
        or any(query in tag.lower() for tag in p["tags"])
    ]

    return jsonify(resultados)

#─────ROTA CRIAR PERFUME──────────────────────────────────────────────
@perfumes_bp.route("/api/perfumes", methods=["POST"])
def criar_perfume():
    data = request.get_json()

    name = data.get("name")
    brand = data.get("brand")
    description = data.get("description")
    tags = data.get("tags")

    top_notes = data.get("top_notes")
    heart_notes = data.get("heart_notes")
    base_notes = data.get("base_notes")

    family = data.get("family")
    main_accords = data.get("main_accords")
    occasion = data.get("occasion")
    season = data.get("season")
    period = data.get("period")
    image_url = data.get("image_url")

    conn = sqlite3.connect("backend/perfumes.db")
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO perfumes (name, brand, description, tags, top_notes, heart_notes, base_notes, family, main_accords, occasion, season, period, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""", (
                    name, 
                    brand, 
                    description, 
                    tags, 
                    top_notes, 
                    heart_notes, 
                    base_notes,
                    family,
                    main_accords,
                    occasion,
                    season,
                    period,
                    image_url
            ))
    conn.commit()
    conn.close()
    return jsonify({
        "message": "Perfume criado com sucesso!"
    })

#─────ROTA DELETAR PERFUME──────────────────────────────────────────────
@perfumes_bp.route("/api/perfumes/<int:id>", methods=["DELETE"])
def deletar_perfume(id):
    conn = sqlite3.connect("backend/perfumes.db")
    cursor = conn.cursor()

    cursor.execute("DELETE FROM perfumes WHERE id = ?", (id,))
    conn.commit()

    linhas_afetadas = cursor.rowcount

    conn.close()

    if linhas_afetadas == 0:
        return jsonify({"error": "Perfume não encontrado"}), 404

    return jsonify({"message": "Perfume deletado com sucesso"})

#─────ROTA ATUALIZAR PERFUME──────────────────────────────────────────────
@perfumes_bp.route("/api/perfumes/<int:id>", methods=["PUT"])
def atualizar_perfume(id):

    data = request.get_json()
    name = data.get("name")
    brand = data.get("brand")
    description = data.get("description")
    tags = data.get("tags")
    top_notes = data.get("top_notes")
    heart_notes = data.get("heart_notes")
    base_notes = data.get("base_notes")
    family = data.get("family")
    main_accords = data.get("main_accords")
    occasion = data.get("occasion")
    season = data.get("season")
    period = data.get("period")
    image_url = data.get("image_url")

    if not description:
        return jsonify({
            "error": "Descrição obrigatória."
        }), 400

    conn = sqlite3.connect("backend/perfumes.db")
    cursor = conn.cursor()

    cursor.execute("""UPDATE perfumes
    SET
        name = ?,
        brand = ?,
        description = ?,
        tags = ?,
        top_notes = ?,
        heart_notes = ?,
        base_notes = ?,
        family = ?,
        main_accords = ?,
        occasion = ?,
        season = ?,
        period = ?,
        image_url = ?
    WHERE id = ?
""", (
    name,
    brand,
    description,
    tags,
    top_notes,
    heart_notes,
    base_notes,
    family,
    main_accords,
    occasion,
    season,
    period,
    image_url,
    id
))

    conn.commit()

    linhas_afetadas = cursor.rowcount

    conn.close()

    if linhas_afetadas == 0:
        return jsonify({
            "error": "Perfume não encontrado."
        }), 404

    return jsonify({
        "message": "Perfume atualizado com sucesso!"
    })

#── ROTA SIMILARES──────────────────────────────
@perfumes_bp.route("/api/perfumes/<int:id>/similar", methods=["GET"])
def perfumes_similares(id):
    return jsonify(recomendar_perfumes(id))

#── FUNÇÃO CALCULAR SIMILARIDADE ──────────────────────────────
def calcular_similaridade(p1, p2):
    score = 0
    if p1["family"] == p2["family"]:
        score += 5

    score += len(set(p1["main_accords"]) & set(p2["main_accords"])) * 4
    score += len(set(p1["notes"]["base"]) & set(p2["notes"]["base"])) * 3
    score += len(set(p1["notes"]["heart"]) & set(p2["notes"]["heart"])) * 2
    score += len(set(p1["notes"]["top"]) & set(p2["notes"]["top"])) * 1
    score += len(set(p1["occasion"]) & set(p2["occasion"])) * 2
    score += len(set(p1["season"]) & set(p2["season"])) * 2
    score += len(set(p1["period"]) & set(p2["period"])) * 1

    return score

#── RECOMENDAR PERFUMES ──────────────────────────────
def recomendar_perfumes(id):
    perfumes = buscar_todos_perfumes()
    perfume_alvo = next((p for p in perfumes if p["id"] == id), None)

    if not perfume_alvo:
        return []

    similares = []

    for perfume in perfumes:
        if perfume["id"] == id:
            continue

        score = calcular_similaridade(perfume_alvo, perfume)

        if score > 0:
            perfume["similarity_score"] = score
            similares.append(perfume)

    similares.sort(key=lambda p: p["similarity_score"], reverse=True)

    return similares[:3]