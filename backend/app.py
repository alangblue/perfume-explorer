from flask import Flask, jsonify, request
from flask_cors import CORS
from routes.perfumes import perfumes_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(perfumes_bp)

#─────STATUS─────────────────────────────────────────────
@app.route("/api/status")
def status():
    return jsonify({"mensagem": "API funcionando!"})

if __name__ == "__main__":
    app.run(debug=True)

