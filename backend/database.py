import sqlite3

# conecta/cria banco
conn = sqlite3.connect("backend/perfumes.db")
cursor = conn.cursor()

# cria tabela
cursor.execute("""
CREATE TABLE IF NOT EXISTS perfumes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    description TEXT,
    tags TEXT,
    top_notes TEXT,
    heart_notes TEXT,
    base_notes TEXT,
    family TEXT,
    main_accords TEXT,
    occasion TEXT,
    season TEXT,
    period TEXT,
    image_url TEXT
)
""")

conn.commit()
print("Banco e tabela criados com sucesso!")
conn.close()  
