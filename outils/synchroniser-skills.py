#!/usr/bin/env python3
"""Miroir des Skills SoccaQuiz : .agents/skills est canonique, .claude/skills est généré."""
from pathlib import Path
import argparse
import sys

NAMES = ("soccaquiz-github", "soccaquiz-moteurs", "soccaquiz-recette", "soccaquiz-illustrations", "soccaquiz-pilotage", "soccaquiz-communication")
ROOT = Path(__file__).resolve().parents[1]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Actualiser les copies Claude")
    args = parser.parse_args()
    errors = []
    for name in NAMES:
        source = ROOT / ".agents" / "skills" / name / "SKILL.md"
        target = ROOT / ".claude" / "skills" / name / "SKILL.md"
        if not source.is_file():
            errors.append(f"Source absente : {name}")
            continue
        data = source.read_bytes()
        header = data.decode("utf-8").splitlines()
        if len(header) < 5 or header[0] != "---" or f"name: {name}" not in header[:4] or not any(s.startswith("description: ") for s in header[:4]) or "---" not in header[1:5]:
            errors.append(f"En-tête invalide : {name}")
            continue
        if target.is_file() and target.read_bytes() == data:
            continue
        if args.write:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            print(f"Synchronisé : {name}")
        else:
            errors.append(f"Miroir absent ou différent : {name}")
    for error in errors:
        print(error, file=sys.stderr)
    if errors:
        return 1
    print(f"{len(NAMES)} Skills conformes")
    return 0

if __name__ == "__main__":
    sys.exit(main())
