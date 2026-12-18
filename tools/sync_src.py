"""Copy the four programs from src/ to the top of the repo, so both copies match.

Run from the repo root:   python3 tools/sync_src.py
Add --check to only report differences (exit code 1 if any differ).
"""
import filecmp
import shutil
import sys

FILES = {
    "src/controller/controller_master_arcadebit.ts": "controller_master_arcadebit.ts",
    "src/robots/robot_rekabit.ts": "robot_rekabit.ts",
    "src/robots/robot_sumobit.ts": "robot_sumobit.ts",
    "src/robots/robot_motionbit.ts": "robot_motionbit.ts",
    "src/robots/robot_tinybit.ts": "robot_tinybit.ts",
}

check_only = "--check" in sys.argv
different = 0
for src, top in FILES.items():
    same = filecmp.cmp(src, top, shallow=False)
    if same:
        print("same     ", top)
    elif check_only:
        print("DIFFERENT", top, "<-", src)
        different += 1
    else:
        shutil.copyfile(src, top)
        print("updated  ", top, "<-", src)
sys.exit(1 if different else 0)
