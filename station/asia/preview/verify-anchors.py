"""Check local OSM map XML extracts against the PLATEAU-relative features, without updating routes."""
import json, sys, xml.etree.ElementTree as ET
from math import cos, radians, sin, sqrt
from pathlib import Path

root = Path(__file__).parent
nodes, ways = {}, {}
for file in sys.argv[1:]:
    doc = ET.parse(file)
    for item in doc.findall('node'):
        nodes[item.get('id')] = tuple(map(float, (item.get('lon'),item.get('lat'))))
    for item in doc.findall('way'):
        ways[item.get('id')] = [nd.get('ref') for nd in item.findall('nd')]

# Centre longitude, latitude (rad) and horizontal mesh offsets (m).
frames = {
    '13101': (2.439440659576611,0.6227442504569812,0.06161445708377755,-20252.21020393923),
    '13104': (2.4382393643869866,0.6229578670296294,0.05192280180742159,-20255.14876333117),
    '13113': (2.4382386183908986,0.6223816585003838,-0.0012378080924690948,-20247.218055624155),
    '13116': (2.4384235209687155,0.6236010893767057,-0.040843175375215424,-20263.944628943496)
}
groups = {
    '13101':'tokyoApproach tokyo m10 jrGate metroGate tLift toCentral toJR',
    '13104':'promenade shinjukuApproach shinjuku narita east west south mEast sLift b12 eastWest toEast',
    '13113':'shibuya hachi newSouth',
    '13116':'ikebukuro esola'
}
paths = {
    'promenade':'6237237563 13043216485 13043216484 6458690097',
    'tokyoApproach':'13542003986 14232265877 14232265875',
    'shinjukuApproach':'13043216491 13043216490 11542150812',
    'toCentral':'14232265875 14232265878 6193806096 6193806097',
    'toJR':'6193806097 12633117585 12589905542 12596099147',
    'toEast':'11542150812 11542150811 6237237563',
    'eastWest':'11245190386 11726312912 13041635695 12994661534 12994661535'
}
def project(code, node):
    lon, lat, x, y = frames[code]
    a, b = map(radians, nodes[node])
    e = 0.0066943800229
    n = 6378137 / sqrt(1-e*sin(b)**2)
    return [round(n*cos(b)*sin(a-lon)-x,1),
            round(-n*cos(b)*cos(a-lon)*sin(lat)+n*(1-e)*sin(b)*cos(lat)-y,1)]

features = json.loads((root/'anchors.mjs').read_text().split('export default ')[1])
for code, names in groups.items():
    for name in names.split():
        spec = features.pop(name)
        lines = []
        for source in spec['source']:
            kind, ident = source.split('/')
            lines.append(ways[ident] if kind=='way' else [ident])
        if name in paths:
            path = paths[name].split()
            edges = {pair for line in lines for pair in zip(line,line[1:])}
            for a,b in zip(path,path[1:]):
                assert (a,b) in edges or (b,a) in edges, (name,a,b)
            lines = [path]
        assert [[project(code,node) for node in line] for line in lines]==spec['lines'], name
assert not features
print('All 25 features matched. No elevation or access inference.')
