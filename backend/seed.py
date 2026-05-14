import sqlite3

conn = sqlite3.connect("backend/perfumes.db")
cursor = conn.cursor()

perfumes = [
    (
        "Sauvage",
        "Dior",
        "Perfume especiado fresco, Cítrico e Aromático.",
        "Masculino, Especiado Fresco, Cítrico"
    ),
    (
        "Bleu de Chanel",
        "Chanel",
        "Fragrância cítrica, amadeirada e sofisticada.",
        "Masculino, Cítrico, Amadeirado"
    ),
    (
        "Black Opium",
        "YSL",
        "Perfume doce e oriental.",
        "Feminino, Oriental, Gourmand"
    )
]    

cursor.executemany("""
INSERT INTO perfumes (name, brand, description, tags, top_notes, heart_notes, base_notes, family, main_accords, occasion, season, period)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
""", perfumes)

conn.commit()
print("Perfumes inseridos com sucesso!") 
conn.close() 