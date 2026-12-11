"""Incorpora el simulacro normativo al banco sin renumerar los siete originales."""
import json
from random import Random
from pathlib import Path

root = Path(__file__).resolve().parents[1]
bank = json.loads((root / "bank.json").read_text())
original = [q for q in bank["questions"] if q.get("sourceExam") != 8]
assert [q["id"] for q in original] == list(range(1, 981))
questions = []
random = Random(8101)
answer_positions = [i % 3 for i in range(41)]
random.shuffle(answer_positions)
for line in (root / "tools/normativa.txt").read_text().splitlines():
    if not line:
        continue
    if "|" not in line:
        topic = line
        continue
    key, basis, prompt, a, b, c, explanation = line.split("|")
    options = [a, b, c]
    correct = options.pop("ABC".index(key))
    random.shuffle(options)
    index = len(questions)
    position = answer_positions[index]
    options.insert(position, correct)
    questions.append(dict(
        id=981 + index, originalId=index + 1, sourceExam=8, competency=topic,
        text=prompt, options=options, correct=position,
        explanation=explanation, legalBasis=basis, sourceStatus="authored",
    ))
assert len(questions) == 41
bank.update(
    version=4, questions=original + questions,
    source="Simulacros 1–7 · cuadernillos y solucionarios originales; 5–7 en revisión. Simulacro 8 · normativa educativa colombiana.",
    verification="980 ítems cotejados con los solucionarios originales y 41 ítems de elaboración propia con referencias normativas. Ediciones 5–7 en borrador; sin certificación de vigencia normativa.",
)
data = json.dumps(bank, ensure_ascii=False, indent=2)
(root / "bank.json").write_text(data + "\n")
(root / "bank.js").write_text("window.RECTORIA_BANK = " + data + ";\n")
