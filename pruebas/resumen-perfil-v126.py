"""Show the slowest measured startup phases. Values are not frame times."""
import json
import sys
import statistics
from collections import defaultdict

estimates = defaultdict(list)
for filename in sys.argv[1:]:
    for ln in open(filename):
        row = json.loads(ln)
        if 'marks' not in row:
            continue
        key = (row['game'], row['edition'])
        marks = sorted(row['marks'].items(), key=lambda p:p[1])
        estimates[key, 'ready'].append(row['readyMS'])
        for (start, a), (_, b) in zip(marks, marks[1:]):
            estimates[key, start.removeprefix('rivas-profile-')].append(b-a)

for key in sorted({k for k,_ in estimates}):
    print(*key)
    rows = [(statistics.median(v), name, v) for (k,name),v in estimates.items() if k==key]
    for v,n,samples in sorted(rows,reverse=True)[:22]:
        print(f'{v:8.1f} ms  {n:<25}', ', '.join(f'{x:.1f}' for x in samples))
