import sqlite3

conn = sqlite3.connect("backend/perfumes.db")
cursor = conn.cursor()

columns = [
    ("top_notes", "TEXT"),
    ("heart_notes", "TEXT"),
    ("base_notes", "TEXT"),
    ("featured", "INTEGER DEFAULT 0"),
    ("family", "TEXT"), # família olfativa
    ("main_accords", "TEXT"), # acordes principais
    ("occasion", "TEXT"), # ocasião de uso
    ("season", "TEXT"), # estação do ano
    ("period", "TEXT"),  # dia/noite
    ("image_url", "TEXT") # URL da imagem do perfume
]


for column_name, column_type in columns:
    try:
        cursor.execute(f"ALTER TABLE perfumes ADD COLUMN {column_name} {column_type}")
        print(f"Coluna {column_name} criada.")
    except sqlite3.OperationalError:
        print(f"Coluna {column_name} já existe.")

conn.commit()
conn.close()

print("Migração finalizada!")