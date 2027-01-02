import json
from datetime import UTC, datetime
from pathlib import Path

from jinja2 import Environment, FileSystemLoader

# Load JSON data
with Path("portfolio.json").open(encoding="utf-8") as f:
    data = json.load(f)

# The download and the offline QR share one vCard. Only changes need Segno.
def vcard_text(value):
    return (value.replace("\\", "\\\\").replace(",", "\\,")
            .replace(";", "\\;").replace("\n", "\\n"))

given, family = data["name"].rsplit(" ", 1)
contact = data["contact"]
vcard = "\r\n".join([
    "BEGIN:VCARD", "VERSION:3.0",
    f"N:{vcard_text(family)};{vcard_text(given)};;;",
    "FN:" + vcard_text(data["name"]),
    "TITLE:" + vcard_text(data["label"]),
    "TEL;TYPE=CELL:" + contact["phone"].replace(" ", ""),
    "EMAIL:" + contact["email"],
    "URL:" + data["base_url"],
    "END:VCARD", ""
]).encode("utf-8")
card_file = Path("Madhav-Makwana.vcf")
qr_file = Path("img/contact-qr.png")
if not qr_file.exists() or not card_file.exists() or card_file.read_bytes().replace(b"\r\n", b"\n") != vcard.replace(b"\r\n", b"\n"):
    import segno
    segno.make_qr(vcard, error="m").save(qr_file, scale=8, border=4, dark="#101832", light="#fff")
    card_file.write_bytes(vcard)

# Add any extra context if needed
data["current_year"] = datetime.now(tz=UTC).year

# Auto-detect resume file in the resume/ directory if not explicitly specified
if "resume_path" not in data or not Path(data["resume_path"]).is_file():
    resume_files = sorted(Path("resume").glob("*.pdf"), key=lambda p: p.stat().st_mtime, reverse=True)
    if resume_files:
        data["resume_path"] = resume_files[0].as_posix()
    else:
        data["resume_path"] = "resume/Madhav_Makwana_DTU26.pdf"

# Ensure download name is configured and ends with .pdf
if "resume_download_name" not in data:
    data["resume_download_name"] = "Madhav_Makwana_DTU26.pdf"
elif not data["resume_download_name"].lower().endswith(".pdf"):
    data["resume_download_name"] += ".pdf"

if "social_links" in data:
    for link in data["social_links"]:
        if link.get("svg_path"):
            with Path(link["svg_path"]).open(encoding="utf-8") as svg_file:
                link["svg_data"] = svg_file.read()

groups = {
    "Backend": [("Python","python"), ("FastAPI","fastapi"), ("JWT","key"), ("MCP","network")],
    "AI & machine learning": [("LangGraph","network"), ("LangChain","link"), ("RAG systems","search"), ("Scikit-learn","scikitlearn"), ("TensorFlow","tensorflow")],
    "Cloud & monitoring": [("AWS EC2","amazonwebservices"), ("Docker","docker"), ("Prometheus","prometheus"), ("Grafana","grafana")],
    "Data & storage": [("Redis","redis"), ("SQL","database"), ("Pinecone","database"), ("FAISS","search"), ("Pandas","pandas")]
}
symbols = {
    "network":"M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM22 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM10.5 8l-4 7m7-7 4 7M8 18h8",
    "key":"M14 13a5 5 0 1 0-3-3l-8 8v3h4v-3h3z",
    "link":"M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2",
    "search":"M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
    "database":"M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0"
}
tab_icons = {
    "TV Shows": "M3 6h18v13H3zM8 2l4 4 4-4M7 22h10",
    "Reading": "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    "Night Walks": "M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12ZM18 3v6m-3-3h6",
}
icons = {
    "projects": "M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM9 11l-2.5 2.5L9 16m6-5 2.5 2.5L15 16",
    "experience": "M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2 M4 6h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2ZM2 11q10 5 20 0M12 12v3",
    "education": "M2 9 12 4 22 9 12 14Z M6 11v6q6 5 12 0v-6M22 9v7",
    "skills": "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
    "languages": "M2 5h12M8 2v3m3 0q-1 8-9 12M5 9q2 4 6 6m1 6 5-12 5 12m-8-4h6",
    "volunteer": "M12 21 4 13C-2 6 7 0 12 6c5-6 14 0 8 7Z M9 12h6m-3-3v6",
    "achievements": "M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5m-5 3v6m-5 0h10",
    "hobbies": "M12 3q0 8 8 9-8 1-8 9-1-8-9-9 8-1 9-9ZM19 2v5m-2.5-2.5h5M5 17v4m-2-2h4"
}

# Set up Jinja environment
env = Environment(loader=FileSystemLoader("."), autoescape=True)
index_template = env.get_template("index_template.html")
resume_template = env.get_template("resume_template.html")

# Render the template with the data
html_output = index_template.render(**data, groups=groups, symbols=symbols, icons=icons, tab_icons=tab_icons)
resume_output = resume_template.render(**data)
html_output = "\n".join(line.rstrip() for line in html_output.splitlines()) + "\n"

# This is equivalent to...
# html_output = index_template.render(name=data["name"], label=data["label"]...)
# resume_output = resume_template.render(name=data["name"], label=data["label"]...)

# Write the output to an HTML file
with Path("index.html").open("w", encoding="utf-8") as f:
    f.write(html_output)

with Path("resume.html").open("w", encoding="utf-8") as f:
    f.write(resume_output)

print(f"HTML files generated successfully! (Resume linked: '{data['resume_path']}', download name: '{data['resume_download_name']}')")
