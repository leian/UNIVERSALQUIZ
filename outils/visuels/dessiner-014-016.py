"""Recrée les sources sans perte des lots 014 à 016 dans le dossier passé en argument.
Usage : python outils/visuels/dessiner-014-016.py /tmp/socca-sources
CC BY-NC 4.0 — SoccaQuiz (leian). Planches créées par code avec assistance IA.
"""
from pathlib import Path
import argparse
from PIL import Image, ImageDraw
import json, random, math
K = '#273e49'
W = '#fff5da'
R = '#cd5741'
Y = '#e9ac47'
B = '#38859a'
G = '#628d55'
L = '#bed08b'
T = '#956044'
D = '#624539'
S = '#acdce2'
F = '#e4ad7e'
A = '#72838a'

def box(x, y, w, h, c, o=K, r=4):
    d.rounded_rectangle((x, y, x + w, y + h), r, c, o, 5)

def p(c, *v, o=K):
    d.polygon(v, c, o, 5)

def l(c, w, *v):
    d.line(v, c, w, joint='curve')

def e(x, y, r, c, h=None, o=K):
    h = h or r
    d.ellipse((x - r, y - h, x + r, y + h), c, o, 5)

def start(n, c=S):
    global im, d, N
    N = n
    random.seed(n)
    im = Image.new('RGB', (1000, 700), c)
    d = ImageDraw.Draw(im)

def tree(x, y, s=1):
    l(D, int(10 * s), x, y, x, y - 50 * s)
    e(x, y - 48 * s, 26 * s, G, 36 * s)

def house(x, y, s=1, c=R):
    box(x - 41 * s, y - 60 * s, 82 * s, 60 * s, W)
    p(c, x - 54 * s, y - 56 * s, x, y - 99 * s, x + 54 * s, y - 56 * s)
    box(x - 12 * s, y - 34 * s, 23 * s, 34 * s, T)

def block(x, y, w, h, c=W):
    box(x, y - h, w, h, c)
    box(x, y - h, w, 13, R)
    for a in range(x + 14, x + w - 20, 34):
        for b in range(y - h + 27, y - 20, 41):
            box(a, b, 17, 23, B)

def person(x, y, s, c, skirt=False):

    def q(*a):
        return [int((x if i % 2 == 0 else y) + v * s) for i, v in enumerate(a)]
    for i in [-1, 1]:
        l(K, int(18 * s), *q(i * 12, -65, i * 19, -6, i * 30, -6))
        l(c, int(18 * s), *q(i * 23, -124, i * 40, -78))
        e(*q(i * 40, -77), 9 * s, F)
    p(c, *q(-24, -135, 24, -135, 36, -(32 if skirt else 65), -36, -(32 if skirt else 65)))
    e(*q(0, -158), 25 * s, F, 29 * s)
    p(D, *q(-26, -156, -26, -178, -9, -190, 18, -186, 29, -169, 3, -170))
    e(*q(10, -155), 3 * s, K)

def field():
    p(G, 0, 290, 220, 180, 520, 298, 840, 164, 1000, 225, 1000, 700, 0, 700, o=None)
    box(0, 320, 1000, 380, L, None)
    for i in range(13):
        tree(i * 86, 340, random.uniform(0.45, 1.3))

def road(v, w=50, c=W):
    l(K, w + 9, *v)
    l(c, w, *v)
import re, unicodedata
from math import sin, cos, pi
P = '#f7faf6'
H = '#f2d3b1'
M = '#dd8186'
C = '#356398'
U = '#31765f'
V = '#dceae8'
O = '#e77936'
lots = {14: [], 15: [], 16: []}

def slug(t):
    return re.sub('[^a-z0-9]+', '-', unicodedata.normalize('NFD', t.replace('œ', 'oe')).encode('ascii', 'ignore').decode().lower()).strip('-')

def new(c=P):
    start(1000 * n + len(lots[n]), c)

def panels():
    new()
    for i, c in zip(X, ['#e7f2f4', '#fff0d6', '#e8f1df']):
        box(i - 154, 52, 308, 596, c, None, 34)

def arc(x, y, r, a, b, c=K, w=7, h=None):
    h = h or r
    d.arc((x - r, y - h, x + r, y + h), a, b, c, w)

def arrow(x, y, a, b, c=K, w=10):
    t = math.atan2(b - y, a - x)
    q = 3 * w
    l(c, w, x, y, a - q * 0.55 * cos(t), b - q * 0.55 * sin(t))
    p(c, a, b, a - q * cos(t - 0.55), b - q * sin(t - 0.55), a - q * cos(t + 0.55), b - q * sin(t + 0.55), o=None)

def dash(x, y, a, b, c=A, w=5):
    m = max(1, int(math.dist((x, y), (a, b)) / 26))
    for i in range(m):
        l(c, w, x + (a - x) * i / m, y + (b - y) * i / m, x + (a - x) * (i + 0.55) / m, y + (b - y) * (i + 0.55) / m)

def sun(x, y, r):
    for t in range(12):
        u = t * pi / 6
        l(Y, 10, x + 1.13 * r * cos(u), y + 1.13 * r * sin(u), x + 1.38 * r * cos(u), y + 1.38 * r * sin(u))
    e(x, y, r, Y, o=O)

def leaf(x, y, s=1):
    e(x, y, 56 * s, G, 31 * s)
    l(U, 5, x - 46 * s, y, x + 46 * s, y)

def plant(x, y, s=1):
    l(U, int(14 * s), x, y, x, y - 205 * s)
    for a in range(3):
        leaf(x + (-1) ** a * 50 * s, y - (60 + a * 53) * s, s)

def bloom(x, y, s=1):
    for j in range(6):
        e(x + 40 * s * cos(j * pi / 3), y + 40 * s * sin(j * pi / 3), 30 * s, M)
    e(x, y, 31 * s, Y)

def fish(x, y, s=1, c=O):
    p(c, x - 40 * s, y, x - 103 * s, y - 49 * s, x - 103 * s, y + 49 * s)
    e(x, y, 70 * s, c, 45 * s)
    e(x + 34 * s, y - 8 * s, 8 * s, K)

def cup(x, y, w, h, c, b=0.65):
    box(x - w / 2, y, w, h, 'white', K, 20)
    box(x - w / 2 + 7, y + h * (1 - b), w - 14, h * b - 8, c, None, 13)
    l(K, 9, x - w / 2 - 12, y, x + w / 2 + 12, y)

def dial(x, y, r, a):
    e(x, y, r, W)
    for j in range(12):
        l(A, 6, x + 0.8 * r * cos(j * pi / 6), y + 0.8 * r * sin(j * pi / 6), x + 0.94 * r * cos(j * pi / 6), y + 0.94 * r * sin(j * pi / 6))
    l(K, 12, x, y, x + 0.54 * r * sin(a * pi / 6), y - 0.54 * r * cos(a * pi / 6))
    l(R, 8, x, y, x, y - 0.8 * r)
    e(x, y, 10, K)

def hill(x, y, s=1):
    p(A, x - 125 * s, y, x, y - 195 * s, x + 125 * s, y)
    p(W, x - 47 * s, y - 124 * s, x, y - 195 * s, x + 47 * s, y - 124 * s, x + 10 * s, y - 138 * s, x - 10 * s, y - 116 * s)

def save(id, title, data, pts=None, words=''):
    if n == 16:
        id = 'en-' + id
    zones = []
    pts = pts or [(i, 345, 10) for i in X]
    assert len(pts) == len(data.split('|')), (id, data)
    for pair, pt in zip(data.split('|'), pts):
        name, desc = pair.split(':', 1)
        x, y, *rad = pt
        zones.append([slug(name), name, desc.strip().rstrip('.') + '.', x / 10, round(y / 7, 2), rad[0] if rad else 6])
    if id == 'appareil-urinaire':
        zones[0].append([[73.1, 25.1, 6]])
        zones[1].append([[58.5, 50.1, 4]])
    if id == 'stomate-feuille':
        zones[1].append([[60.8, 48, 5]])
    if id == 'en-face':
        zones[1].append([[58.9, 44, 4]])
        zones[2].append([[25.3, 48.6, 4]])
    if id == 'en-body':
        for j, x in [(1, 56.7), (2, 37.8), (3, 44.4), (4, 56.3)]:
            zones[j].append([[x, zones[j][4], zones[j][5]]])
    if id == 'saisons-terre':
        zones[0].append([[90.8, 33.1, 4]])
    if id == 'groupes-emboites':
        zones[0].append([[18.6, 51, 6]])
        zones[1].append([[42, 50, 6]])
    if id == 'planetes-soleil':
        zones[1].append([[43.3, 50, 2.4], [22.8, 50, 2]])
        zones[3].append([[88, 50, 6], [95.7, 50, 3]])
    if id == 'en-classroom':
        zones[2].append([[45.9, 67.3, 4], [78.7, 67.3, 4]])
        zones[3].append([[17.2, 78.6, 4], [84.2, 78.6, 4]])
    lots[n].append(dict(id=id, titre=title, matiere=m, classes={14: ['6e'], 15: ['5e'], 16: ['6e', '5e']}[n], mots=[title] + [z[1] for z in zones] + words.split(';') * (words != ''), source=id + '.webp', rotation=0, largeur=1000, credit=dict(licence='CC BY-NC 4.0', auteur='SoccaQuiz (leian)', fichier=''), zones=zones))
    im.save(sortie / (id + '.webp'), lossless=True)
X = [170, 500, 830]
if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('sortie', type=Path)
    sortie = parser.parse_args().sortie
    sortie.mkdir(parents=True, exist_ok=True)
    n = 14
    m = 'sciences'
    new('#132c44')
    sun(67, 350, 112)
    for j, (x, r, c) in enumerate([(228, 14, A), (288, 24, O), (364, 27, B), (433, 20, R), (594, 79, '#e5af78'), (752, 58, Y), (878, 34, S), (957, 31, C)]):
        e(x, 350, r, c)
        if j == 4:
            for h in [-28, 0, 28]:
                l(T, 12, x - 64, 350 + h, x + 64, 350 + h)
        if j == 5:
            e(x, 350, 80, None, 18, W)
    for i in range(60):
        e(random.randint(469, 496), random.randint(146, 561), 4, A, o=None)
    save('planetes-soleil', 'Les familles du Système solaire', 'Soleil:Étoile autour de laquelle gravitent les huit planètes. Les tailles et distances sont schématiques|planètes rocheuses:Mercure, Vénus, la Terre et Mars possèdent une surface solide|ceinture d’astéroïdes:Cette région riche en petits corps se situe entre Mars et Jupiter|planètes géantes:Jupiter, Saturne, Uranus et Neptune sont les quatre planètes externes', [(94, 350), (329, 350, 9), (484, 283, 4), (674, 350, 10)])
    new()
    e(500, 350, 356, None, 185, A)
    sun(500, 350, 72)
    for x in [144, 856]:
        e(x, 350, 94, B)
        l(W, 5, x - 84, 314, x + 84, 386)
        l(K, 9, x - 61, 492, x + 61, 208)
        for y in [307, 393]:
            arrow(500 + (-104 if x < 500 else 104), y, x + (101 if x < 500 else -101), y, O, 8)
    save('saisons-terre', 'La Terre au fil des saisons', 'axe incliné:Son orientation reste presque constante pendant la révolution terrestre|orbite:La Terre parcourt ce trajet en une année|rayons solaires:Selon la saison, ils frappent le sol plus ou moins obliquement', [(196, 232, 4), (496, 165), (683, 306)])
    for lunaire in [0, 1]:
        new('#203247')
        sun(79, 350, 129)
        if lunaire:
            p('#101a2d', 462, 252, 984, 309, 984, 391, 462, 448, o=None)
            e(463, 350, 97, B)
            e(831, 350, 38, '#a6604b')
        else:
            p('#101a2d', 459, 279, 812, 337, 812, 363, 459, 421, o=None)
            e(460, 350, 69, A)
            e(873, 350, 99, B)
            e(792, 350, 17, K)
        save('eclipse-' + ['soleil', 'lune'][lunaire], ['Éclipse de Soleil', 'Éclipse de Lune'][lunaire], 'Soleil:Les distances et les diamètres ne sont pas à l’échelle. Le Soleil éclaire les deux astres|' + ('Terre:Elle se place entre le Soleil et la Lune|ombre terrestre:Cette région ne reçoit pas directement la lumière solaire|Lune:Elle traverse l’ombre de la Terre' if lunaire else 'Lune:Elle se place entre le Soleil et la Terre|ombre lunaire:La Lune intercepte les rayons solaires|Terre:Une petite zone de sa surface se trouve dans l’ombre'), [(97, 350), (457, 350), (650, 350, 4), (831 if lunaire else 873, 350, 4)])
    new()
    for r, c in [(294, T), (261, O), (151, R), (69, Y)]:
        e(500, 350, r, c)
    save('terre-interieur', 'Coupe simplifiée de la Terre', 'croûte:Fine enveloppe rocheuse externe, épaissie ici pour la rendre visible|manteau:Épaisse couche de roches principalement solides|noyau externe:Couche métallique liquide|noyau interne:Partie métallique solide au centre de la Terre', [(500, 72, 3), (296, 350), (608, 350, 4), (500, 350, 5)])
    panels()
    for j, x in enumerate(X):
        for i in range(1 + 2 * j):
            box(x - 150, 450 - 54 * i, 300, 54, [T, H][i % 2], D)
        if j == 0:
            fish(x, 401)
        else:
            l(K, 9, x - 87, 408, x + 56, 408)
            e(x + 65, 408, 26, W)
            for a in range(-65, 55, 22):
                l(K, 6, x + a - 14, 380, x + a, 408, x + a - 14, 435)
        if j == 2:
            p('#e8f1df', x - 151, 201, x + 151, 201, x + 151, 358, x - 70, 373, o=None)
    save('fossilisation-poisson', 'Les étapes de la fossilisation', 'organisme mort:Le poisson tombe au fond de l’eau|sédiments:Des dépôts successifs recouvrent les restes|fossile dégagé:L’érosion rend visibles les traces conservées dans la roche', [(170, 399), (500, 362), (830, 410)])
    new()
    box(64, 62, 870, 575, S, K, 60)
    box(320, 135, 550, 456, L, K, 55)
    box(537, 215, 289, 307, H, K, 55)
    fish(196, 360)
    e(425, 354, 68, G, 44)
    e(486, 316, 26, G)
    e(490, 309, 6, K)
    for x in [389, 464]:
        for y in [306, 400]:
            e(x, y, 15, G)
    e(670, 363, 83, W, 58)
    e(724, 295, 41, W)
    p(Y, 758, 283, 797, 301, 758, 310)
    e(735, 285, 6, K)
    e(655, 379, 50, A, 28)
    save('groupes-emboites', 'Lire une classification emboîtée', 'vertébrés:Le groupe extérieur réunit ces trois animaux qui ont une colonne vertébrale|tétrapodes:La tortue et l’oiseau ont quatre membres, dont deux ailes chez l’oiseau|oiseaux:Les plumes distinguent ici l’oiseau des deux autres animaux', [(184, 160), (428, 217), (677, 359)])
    new()
    plant(144, 455)
    e(516, 170, 59, T, 31)
    e(573, 158, 29, T)
    e(560, 101, 16, T, 49)
    e(585, 102, 14, T, 47)
    e(583, 152, 6, K)
    for x in [439, 480, 521, 562]:
        e(x, 521, 30, G)
    e(873, 354, 72, D, 103)
    for x in [843, 903]:
        e(x, 312, 27, W)
        e(x, 312, 11, K)
    for y in [170, 520]:
        arrow(207, 350, 385, y)
        arrow(625, y, 781, 357)
    save('reseau-trophique', 'Un réseau alimentaire simplifié', 'producteur:La plante produit de la matière organique à la lumière|lapin:Il mange des végétaux et peut être mangé par le grand-duc|chenille:Cette larve consomme des feuilles|grand-duc:Ce rapace peut manger de petits mammifères et des insectes', [(128, 323), (520, 150), (501, 520), (872, 350)])
    new(S)
    sun(162, 122, 57)
    box(0, 297, 1000, 401, B, None)
    p(T, 0, 212, 350, 627, 759, 627, 1000, 440, 1000, 700, 0, 700, o=None)
    for x in [188, 251, 312]:
        plant(x, 302 + x * 0.85, 0.73)
    fish(591, 438, 1.42)
    e(768, 302, 103, G, 20)
    bloom(764, 261, 0.66)
    save('mare-ecosysteme', 'Les composantes d’une mare', 'eau:Milieu de vie du poisson et de nombreux autres êtres vivants|plantes aquatiques:Elles utilisent la lumière pour produire leur matière organique|poisson:Il prélève le dioxygène dissous avec ses branchies|vase:Ce dépôt du fond contient des débris organiques', [(451, 347), (247, 400), (593, 440), (534, 662, 3.5)])
    panels()
    for i, x in enumerate(X):
        box(x - 123, 510, 246, 74, T)
        plant(x, 510, [0.52, 1.45, 1.45][i])
        if i == 1:
            bloom(x, 210)
        if i == 2:
            for a, b in [(0, 233), (-64, 328), (67, 392)]:
                e(x + a, b, 44, R)
    save('floraison-fruits', 'Du jeune plant aux fruits', 'jeune plant:Les premières feuilles se développent|fleur:Elle contient les organes reproducteurs|fruit:Il se forme à partir de l’ovaire et peut contenir des graines', [(170, 447), (500, 210), (830, 236)])
    new()
    bloom(191, 427, 2.1)
    bloom(817, 427, 2.1)
    for x in [456, 540]:
        e(x, 158, 49, S, 75)
    e(500, 245, 102, Y, 61)
    for x in [460, 496, 532]:
        l(K, 15, x, 193, x, 295)
    e(597, 235, 38, K)
    arrow(309, 316, 391, 254)
    arrow(646, 254, 733, 305)
    for x in [459, 492, 525]:
        e(x, 319, 11, O)
    save('transport-pollen', 'La pollinisation par un insecte', 'fleur de départ:Ses étamines libèrent les grains de pollen|insecte pollinisateur:Il transporte des grains en visitant les fleurs|pollen:Ces grains se fixent au corps de l’insecte|fleur visitée:Du pollen peut être déposé sur le stigmate', [(190, 424, 11), (500, 230), (490, 321, 3), (816, 422, 11)])
    panels()
    for x in range(75, 280, 17):
        l(A, 4, 171, 333, x, 226)
    l(D, 6, 171, 330, 186, 431)
    e(186, 444, 14, T, 33)
    box(353, 370, 294, 195, S, None)
    e(507, 350, 85, T, 70)
    for x in [751, 804, 857, 910]:
        l(T, 15, x, 184, x - 23, 496)
    e(832, 348, 57, G)
    for a in range(12):
        l(U, 8, 832, 348, 832 + 79 * cos(a * pi / 6), 348 + 79 * sin(a * pi / 6))
    save('voyage-graines', 'La dispersion des fruits et graines', 'vent:Une aigrette facilite le transport dans l’air|eau:La noix de coco peut flotter et dériver|pelage:Les crochets du fruit se fixent aux poils des animaux')

    def butterfly(x, y, s=1):
        for i in [-1, 1]:
            e(x + i * 51 * s, y - 34 * s, 49 * s, O, 61 * s)
            e(x + i * 41 * s, y + 41 * s, 37 * s, Y)
            l(K, 5, x, y, x + i * 27 * s, y - 101 * s)
        e(x, y, 12 * s, K, 74 * s)
    new()
    leaf(128, 366, 1.65)
    for x in [95, 126, 157]:
        e(x, 339, 15, W)
    for x in range(270, 441, 40):
        e(x, 353, 29, G)
    l(T, 14, 528, 219, 690, 219)
    e(608, 318, 44, L, 97)
    butterfly(857, 350)
    save('metamorphose-papillon', 'La métamorphose du papillon', 'œufs:Ils sont pondus sur une plante|chenille:La larve se nourrit et grandit|chrysalide:La transformation se poursuit dans cette enveloppe|papillon adulte:Il peut se reproduire', [(125, 346), (354, 350), (604, 320), (861, 350)])
    panels()
    cup(170, 186, 205, 311, W)
    e(500, 350, 137, S)
    for a, b in [(431, 304), (519, 275), (551, 392), (465, 410)]:
        box(a - 30, b - 13, 66, 29, U, K, 14)
    p(W, 706, 262, 950, 262, 908, 505, 748, 505)
    e(829, 260, 122, 'white', 34)
    l(A, 19, 839, 257, 912, 141)
    save('lait-yaourt', 'Du lait au yaourt', 'lait:Il contient notamment du lactose|ferments lactiques:Ces bactéries transforment le lactose et acidifient le lait|yaourt:Le lait s’épaissit sous l’effet de cette acidification')
    panels()
    e(171, 422, 126, B, 85)
    p(W, 44, 406, 111, 312, 164, 258, 293, 406)
    e(504, 393, 130, H, 104)
    for x, y in [(444, 354), (525, 338), (564, 408), (481, 446)]:
        e(x, y, 22, W)
    e(832, 359, 133, T, 100)
    for x in [765, 832, 899]:
        l(H, 16, x - 16, 342, x + 17, 289)
    save('pain-levure', 'La fabrication du pain', 'farine:On la mélange notamment avec de l’eau et de la levure|pâte levée:La levure dégage du dioxyde de carbone qui fait gonfler la pâte|pain cuit:La cuisson fixe la structure de la mie')
    panels()
    box(58, 146, 224, 393, V, K, 27)
    l(K, 8, 59, 252, 281, 252)
    box(83, 297, 18, 111, A)
    for i in range(6):
        t = i * pi / 3
        l(B, 15, 500, 350, 500 + 122 * cos(t), 350 + 122 * sin(t))
        for a in [-1, 1]:
            l(B, 11, 500 + 72 * cos(t), 350 + 72 * sin(t), 500 + 119 * cos(t + a * 0.32), 350 + 119 * sin(t + a * 0.32))
    box(725, 216, 213, 284, A, K, 19)
    e(831, 217, 105, V, 31)
    e(829, 216, 30, None, 14)
    box(726, 284, 209, 153, R)
    fish(842, 355, 0.77, W)
    save('aliments-conserver', 'Conserver les aliments', 'réfrigération:Le froid ralentit la multiplication de nombreux microorganismes|congélation:L’eau des aliments gèle en grande partie|conserve:Un traitement thermique et un récipient fermé permettent une conservation prolongée')
    new()
    cup(492, 75, 404, 541, S, 0.77)
    box(299, 507, 386, 94, T, None, 10)
    for j in range(65):
        e(random.randint(309, 674), random.randint(522, 584), 6, H, o=None)
    for j in range(25):
        e(random.randint(312, 673), random.randint(373, 499), 5, D, o=None)
    save('decantation-eau', 'Décantation d’une eau boueuse', 'surnageant:Liquide plus clair au-dessus du dépôt|particules en suspension:Elles n’ont pas encore atteint le fond|dépôt:Les particules plus denses s’accumulent au fond', [(502, 261), (498, 432), (504, 553, 4)])
    new()
    box(397, 58, 214, 548, 'white', K, 19)
    box(405, 277, 198, 312, S, None)
    e(504, 277, 98, 'white', 24, None)
    arc(504, 277, 98, 0, 180, B, 6, 24)
    for i in range(20):
        l(K, 6, 401, 101 + 24 * i, 469 if i % 5 == 0 else 437, 101 + 24 * i)
    box(331, 603, 347, 41, A)
    dash(503, 301, 814, 301, R)
    e(819, 301, 65, 'white', 36)
    e(791, 301, 20, B)
    save('eprouvette-graduee', 'Lire une éprouvette graduée', 'graduations:Les traits permettent de mesurer le volume|ménisque:Pour l’eau on lit le bas de la surface incurvée|œil:Il doit être à la hauteur du niveau à lire', [(431, 197, 4), (514, 299, 4), (814, 301)])
    new()
    road([190, 286, 190, 154, 801, 154, 801, 530, 195, 530, 195, 384], 13, K)
    box(126, 242, 135, 194, Y)
    box(166, 212, 54, 30, A)
    e(805, 329, 107, W)
    l(K, 10, 734, 258, 876, 400)
    l(K, 10, 734, 400, 876, 258)
    box(392, 495, 222, 72, H)
    for x in [420, 587]:
        e(x, 530, 17, K)
    l(U, 18, 422, 530, 590, 530)
    save('boucle-lumineuse', 'Une lampe dans une boucle fermée', 'pile:Elle fournit de l’énergie électrique|lampe:Elle convertit une partie de cette énergie en lumière|interrupteur fermé:Il assure la continuité du circuit|fil:Il relie les dipôles', [(191, 342), (805, 329), (506, 530), (481, 154, 4)])
    new()
    box(87, 219, 192, 292, A, K, 24)
    e(193, 364, 54, K)
    p(K, 186, 324, 307, 216, 307, 505, 186, 406)
    for r in [111, 174, 237]:
        arc(295, 357, r, -44, 44, B, 13)
    arc(767, 307, 117, -188, 86, D, 27, 158)
    arc(771, 323, 58, -165, 125, T, 23, 85)
    e(736, 463, 41, F)
    save('signal-sonore-chaine', 'La transmission d’un signal sonore', 'émetteur:Le haut-parleur produit le signal sonore|signal sonore:Une vibration se propage dans l’air|récepteur:L’oreille capte le signal', [(214, 350), (466, 350), (773, 326, 9)])
    m = 'maths'

    def dot(x, y, c=K):
        e(x, y, 13, c)

    def grille(x, y, nx, ny, a):
        for i in range(nx + 1):
            l(A, 3, x + i * a, y, x + i * a, y + ny * a)
        for j in range(ny + 1):
            l(A, 3, x, y + j * a, x + nx * a, y + j * a)
    new()
    arc(500, 530, 391, 180, 360, B, 17)
    arc(500, 530, 298, 180, 360, B, 5)
    l(B, 11, 109, 532, 891, 532)
    for j in range(37):
        a = pi * j / 36
        b = 324 if j % 2 == 0 else 354
        l(K, 5, 500 + b * cos(a), 530 - b * sin(a), 500 + 377 * cos(a), 530 - 377 * sin(a))
    l(R, 10, 277, 144, 500, 530, 944, 530)
    e(500, 530, 17, Y)
    save('placer-rapporteur', 'Bien placer le rapporteur', 'centre du rapporteur:On le place sur le sommet de l’angle|ligne de base:Elle est alignée sur un côté de l’angle|graduation visée:On suit le deuxième côté jusqu’à la graduation', [(500, 531, 4), (731, 530, 5), (320, 219, 4)])
    new()
    l(K, 9, 102, 544, 910, 544)
    arc(172, 544, 366, -70, 0, B, 8)
    l(R, 10, 172, 544, 773, 197)
    dot(489, 361, Y)
    dot(172, 544)
    save('construire-angle', 'Construire un angle à partir d’une demi-droite', 'sommet:Le rapporteur est centré sur ce point|point repère:Le second côté passe par ce point marqué à la mesure choisie|demi-droite initiale:Elle sert de départ à la mesure', [(173, 544), (489, 361), (621, 544)])
    new()
    l(K, 11, 224, 351, 774, 351)
    l(B, 10, 499, 47, 499, 659)
    box(499, 315, 36, 36, None)
    for x in [224, 774]:
        dot(x, 351)
    for x in [361, 637]:
        l(K, 7, x - 9, 333, x + 9, 369)
    dot(499, 351, R)
    save('mediatrice-segment', 'La médiatrice d’un segment', 'milieu:Il partage le segment en deux parties de même longueur|médiatrice:Cette droite est perpendiculaire au segment en son milieu|extrémité gauche:Ce point délimite le segment à gauche', [(499, 351), (499, 156), (224, 351)])
    new()
    l(K, 9, 815, 84, 147, 350, 815, 616)
    l(B, 10, 147, 350, 913, 350)
    arc(147, 350, 196, -21, 0, R, 8)
    arc(147, 350, 196, 0, 22, R, 8)
    dot(147, 350)
    save('angle-bissectrice', 'Partager un angle en deux angles égaux', 'bissectrice:Elle partage l’angle en deux angles de même mesure|sommet commun:Les trois demi-droites ont la même origine|côté supérieur:Ce côté délimite l’angle par le haut', [(620, 350), (147, 350), (620, 162)])
    new()
    l(K, 8, 66, 536, 930, 536)
    l(B, 11, 385, 132, 385, 536)
    box(385, 495, 41, 41, None)
    l(R, 9, 385, 132, 805, 536)
    dot(385, 132)
    dot(385, 536)
    save('distance-droite', 'La distance d’un point à une droite', 'pied de la perpendiculaire:Point de la droite le plus proche du point extérieur|segment perpendiculaire:Sa longueur donne la distance cherchée|segment oblique:Il est plus long que le trajet perpendiculaire', [(385, 535), (385, 345), (633, 370)])
    panels()
    box(64, 244, 212, 212, S)
    box(371, 281, 258, 138, Y)
    p(M, 830, 159, 944, 350, 830, 541, 716, 350)
    save('quadrilateres-familles', 'Reconnaître trois quadrilatères particuliers', 'carré:Ses quatre côtés sont égaux et ses quatre angles sont droits|rectangle non carré:Il a quatre angles droits et deux dimensions différentes|losange non carré:Il a quatre côtés égaux et ses angles ne sont pas droits')
    new()
    e(490, 350, 246, S, o=B)
    arc(490, 350, 248, 0, 360, B, 15)
    dot(490, 350)
    save('disque-interieur', 'Cercle et intérieur du disque', 'cercle:Le contour réunit les points situés à une même distance du centre|intérieur du disque:Les points de cette région sont strictement plus proches du centre|extérieur du disque:La distance au centre dépasse le rayon', [(492, 108, 4), (383, 373), (839, 421)])
    new()
    arc(509, 480, 214, 181, 345, B, 10, 95)
    l(A, 22, 295, 480, 502, 119, 723, 480)
    e(502, 119, 35, Y)
    box(490, 38, 26, 51, A)
    dot(295, 480)
    l(R, 7, 295, 480, 723, 480)
    save('compas-ouverture', 'Utiliser un compas', 'pointe fixe:Elle reste sur le centre|mine:Elle trace un arc de cercle|ouverture:La distance entre les deux pointes correspond au rayon', [(294, 480), (720, 478), (500, 480)])
    new()
    grille(80, 110, 14, 8, 60)
    l(R, 9, 500, 53, 500, 645)
    for s, c in [(-1, B), (1, Y)]:
        p(c, 500 + s * 120, 230, 500 + s * 300, 170, 500 + s * 300, 530, 500 + s * 180, 410)
    save('symetrie-quadrillage', 'Reporter des distances sur un quadrillage', 'figure de départ:La figure bleue sert de modèle|axe vertical:Deux points symétriques ont la même distance à cet axe|figure symétrique:La figure jaune inverse la gauche et la droite', [(282, 306), (500, 340), (724, 321)])
    new()
    box(187, 143, 300, 400, S)
    box(487, 343, 300, 200, Y)
    grille(187, 143, 6, 4, 100)
    box(487, 143, 300, 200, P, None)
    dash(487, 143, 787, 143)
    dash(787, 143, 787, 343)
    save('aire-forme-l', 'Décomposer une surface en L', 'grand rectangle:Cette partie couvre douze carreaux|petit rectangle:Cette partie couvre six carreaux|partie manquante:On peut aussi retrancher cette partie au rectangle complet', [(338, 340), (636, 440), (645, 246)])

    def cube(x, y, s, c):
        p(c, x, y, x + s, y, x + s, y + s, x, y + s)
        p(W, x, y, x + s * 0.5, y - s * 0.45, x + s * 1.5, y - s * 0.45, x + s, y)
        p(A, x + s, y, x + s * 1.5, y - s * 0.45, x + s * 1.5, y + s * 0.55, x + s, y + s)
    new()
    for i in range(3):
        for j in range(3 - i):
            cube(211 + i * 167, 476 - j * 167, 167, [S, Y, M][j])
    save('escalier-cubes', 'Un escalier en cubes', 'colonne de trois cubes:Elle comporte trois étages|colonne de deux cubes:Elle comporte deux étages|cube isolé au sol:Il compose la marche la plus basse', [(296, 219), (461, 379), (632, 563)])
    new()
    for i, x in enumerate(X):
        box(x - 110, 132, 220, 440, W)
        box(x - 110, 572 - 88 * 2 ** i, 220, 88 * 2 ** i, B)
        for j in range(1, 5):
            l(K, 5, x - 110, 132 + j * 88, x + 110, 132 + j * 88)
    save('pourcentages-surfaces', 'Pourcentages de surfaces coloriées', 'vingt pour cent:Une bande sur cinq représente 20 %|quarante pour cent:Deux bandes sur cinq représentent 40 %|quatre-vingts pour cent:Quatre bandes sur cinq représentent 80 %')
    new()
    grille(75, 100, 6, 4, 130)
    box(84, 108, 112, 112, B)
    e(141, 146, 11, W)
    e(192, 146, 11, W)
    for x, y, a, b in [(145, 235, 145, 555), (186, 555, 665, 555), (665, 510, 665, 207)]:
        arrow(x, y, a, b, R, 13)
    e(665, 163, 36, G)
    save('robot-trajet', 'Programmer un déplacement sur quadrillage', 'départ:Le robot bleu commence sur cette case|premier virage:Le robot change de direction pour aller vers la droite de la feuille|arrivée:Le disque vert marque la destination', [(141, 162), (157, 550), (665, 163)])
    m = 'histoire'

    def tent(x, y, s=1):
        p(H, x - 114 * s, y, x, y - 186 * s, x + 116 * s, y)
        p(D, x - 47 * s, y, x, y - 121 * s, x + 47 * s, y)
        l(D, 8, x - 25 * s, y - 216 * s, x + 115 * s, y)
        l(D, 8, x + 22 * s, y - 216 * s, x - 114 * s, y)

    def columns(x, y, w, h, k):
        box(x, y, w, h, H)
        for j in range(k):
            box(x + 14 + j * (w - 27) / k, y + 9, w / k * 0.39, h - 10, W)
        p(T, x - 17, y, x + w / 2, y - h * 0.51, x + w + 17, y)

    def boat(x, y, s=1):
        p(T, x - 124 * s, y, x + 134 * s, y, x + 70 * s, y + 53 * s, x - 73 * s, y + 53 * s)
        l(D, 8, x, y, x, y - 161 * s)
        p(W, x + 6 * s, y - 155 * s, x + 94 * s, y - 9 * s, x + 6 * s, y - 9 * s)

    def animal(x, y, s=1, c=T):
        e(x, y, 87 * s, c, 48 * s)
        e(x + 83 * s, y - 52 * s, 38 * s, c, 32 * s)
        e(x + 92 * s, y - 60 * s, 5 * s, K)
        for i in [-1, 1]:
            l(D, int(14 * s), x + i * 54 * s, y + 26 * s, x + i * 54 * s, y + 98 * s)
        l(D, 9, x - 75 * s, y - 18 * s, x - 115 * s, y - 47 * s)
    new(H)
    p(A, 82, 499, 48, 298, 151, 131, 222, 193, 288, 419, 189, 542)
    l(K, 6, 151, 131, 120, 316, 222, 193)
    l(K, 6, 120, 316, 189, 542)
    p(A, 407, 414, 455, 159, 538, 101, 588, 409, 493, 503)
    l(T, 33, 706, 568, 867, 121)
    p(A, 730, 132, 916, 171, 904, 269, 681, 244)
    l(Y, 16, 781, 117, 820, 258, 843, 141)
    save('outils-prehistoire', 'Des outils de la Préhistoire', 'biface:La pierre est taillée sur deux faces|lame de silex:Un éclat allongé offre un bord tranchant|hache polie:On reconnaît cet outil du Néolithique à sa pierre lisse', [(166, 327), (505, 330), (811, 197)])
    new(D)
    e(507, 346, 460, H, 283, T)
    animal(380, 342, 1.66, D)
    arc(499, 241, 61, 195, 330, K, 9)
    for i in range(5):
        l(O, 22, 713 + 25 * i, 316, 704 + 26 * i, 195 + abs(2 - i) * 20)
    e(765, 331, 68, O, 86)
    l(O, 23, 714, 334, 666, 287)
    for j in range(6):
        e(656 + j * 37, 493, 11, D)
    save('paroi-ornee', 'Une paroi ornée reconstituée', 'animal:Une silhouette évoque un grand herbivore|empreinte de main:Un pigment reproduit la forme de la main|signes ponctués:Ces points sont des marques dont le sens reste incertain', [(355, 342, 11), (765, 318), (749, 493, 5)])
    new()
    field()
    house(192, 352, 2)
    animal(422, 469, 1.1)
    animal(754, 418, 1.3, W)
    for x in range(290, 985, 88):
        box(x, 530, 19, 112, T)
    l(D, 16, 278, 563, 958, 563)
    save('elevage-neolithique', 'L’élevage au Néolithique', 'habitation:Les éleveurs peuvent habiter durablement dans un village|troupeau:Des animaux domestiques sont élevés pour leurs ressources|enclos:Une clôture maintient les bêtes dans un espace délimité', [(184, 288), (747, 413), (583, 562)])
    new(Y)
    p(G, 228, 0, 740, 0, 844, 700, 119, 700, o=None)
    p(B, 410, 0, 594, 0, 541, 316, 646, 700, 433, 700, 360, 346, o=None)
    for i in range(4):
        box(193 + i * 26, 374 + i * 67, 158, 58, [T, L][i % 2])
    for x in [649, 722]:
        house(x, 228, 0.76, T)
    boat(476, 302, 0.46)
    save('vallee-nil', 'L’Égypte ancienne dans la vallée du Nil', 'Nil:Le fleuve apporte de l’eau et permet de circuler|terres cultivées:Les cultures se concentrent dans la vallée fertile|désert:Les espaces arides bordent la vallée|village:Les habitations sont proches du fleuve', [(517, 501), (297, 482), (879, 336), (688, 199)])
    new(S)
    p(Y, 48, 590, 500, 84, 952, 590)
    for i in range(8):
        l(T, 4, 500 - (i + 1) * 50, 140 + i * 56, 500 + (i + 1) * 50, 140 + i * 56)
    l(K, 36, 215, 397, 392, 504, 508, 334)
    box(448, 298, 156, 98, D)
    box(483, 352, 87, 35, H)
    box(0, 587, 1000, 113, T)
    save('pyramide-coupe', 'Coupe simplifiée d’une pyramide égyptienne', 'entrée:Elle donne accès aux passages intérieurs|galerie:Ce passage relie différentes parties du monument|chambre funéraire:Cette pièce abrite le sarcophage', [(222, 398, 4), (393, 502, 4), (532, 344)])
    new()
    field()
    hill(220, 338, 1.7)
    columns(391, 337, 295, 145, 6)
    box(356, 336, 375, 23, H)
    arc(215, 499, 143, 0, 180, T, 32, 104)
    arc(215, 499, 98, 0, 180, T, 22, 65)
    arc(215, 499, 62, 0, 180, T, 15, 37)
    road([824, 700, 741, 546, 529, 504, 516, 364], 42)
    save('sanctuaire-delphes', 'Un sanctuaire grec inspiré de Delphes', 'temple:Ce bâtiment est consacré à une divinité|théâtre:Les gradins accueillent les spectateurs|voie sacrée:Les visiteurs suivent ce chemin vers le sanctuaire', [(523, 254), (211, 567), (690, 539)])
    new(L)
    box(118, 223, 760, 302, H, K, 140)
    box(182, 284, 632, 181, G, K, 85)
    for i in [153, 191, 517, 554, 591]:
        l(T, 14, 245, i, 771, i)
    for x in range(261, 772, 55):
        person(x, 570, 0.34, B)
    for x in [321, 473, 646]:
        person(x, 402, 0.68, R)
    save('jeux-olympie', 'Une course aux Jeux antiques', 'athlètes:Les concurrents participent aux épreuves|piste:La course se déroule sur un sol aménagé|spectateurs:Le public se place sur les bords du stade', [(474, 344), (795, 261, 4), (490, 557)])
    new()
    field()
    box(62, 481, 276, 111, T)
    person(198, 478, 1.67, R)
    for y in [384, 548]:
        for x in range(498, 980, 110):
            person(x, y, 0.93, B)
    box(385, 503, 92, 104, Y, K, 30)
    e(430, 504, 42, D, 11)
    save('assemblee-athenes', 'Une assemblée de citoyens à Athènes', 'orateur:Il prend la parole devant les citoyens|citoyens réunis:Ils débattent et votent les décisions|urne:Un récipient pouvait recevoir des bulletins lors de certains votes', [(197, 329), (736, 388, 10), (431, 557, 4)])
    new(S)
    box(0, 539, 1000, 161, G)
    box(0, 581, 1000, 119, B)
    for x in [0, 250, 500, 750]:
        box(x, 166, 250, 406, H)
        box(x + 31, 361, 188, 198, S, None)
        e(x + 125, 367, 94, S, 127, None)
        arc(x + 125, 369, 106, 180, 360, T, 18, 142)
    box(0, 112, 1000, 68, T)
    box(0, 113, 1000, 32, B, None)
    save('aqueduc-romain', 'Un pont-aqueduc romain', 'canal:Il transporte l’eau par gravité|arche:Sa forme permet de franchir les vides entre les piles|pile:Ce support vertical porte les arches', [(508, 129, 4), (389, 232, 4), (501, 439, 4)])
    new()
    field()
    columns(97, 379, 360, 116, 7)
    house(709, 369, 1.52)
    house(873, 351, 1.14)
    for i in range(8):
        l(T, 27, 118 + 104 * i, 669, 272 + 63 * i, 452)
    save('villa-romaine', 'Un domaine agricole gallo-romain', 'résidence:Le propriétaire occupe la partie résidentielle|dépendances:Ces bâtiments sont liés au travail agricole|champs:Ces terres assurent une partie de la production du domaine', [(278, 318), (747, 311), (523, 570)])
    new()
    field()
    box(0, 298, 1000, 402, H, None)
    hill(398, 301, 1.3)
    hill(625, 300, 1.6)
    house(841, 343, 1.6)
    tree(757, 353)
    for x in [132, 362, 592]:
        animal(x, 448, 0.92)
        l(T, 16, x + 59, 427, x + 75, 334)
        e(x + 71, 334, 23, T)
        box(x - 48, 355, 79, 71, R)
    box(778, 465, 170, 117, O)
    box(794, 489, 135, 30, Y)
    save('routes-soie', 'Les caravanes des routes de la soie', 'caravane:Les marchands voyagent en groupe avec des animaux de bât|relais:Les étapes permettent de se ravitailler et d’échanger|marchandises:Des produits précieux comme la soie circulent sur plusieurs routes', [(356, 428), (838, 299), (863, 526)])
    m = 'geographie'
    new()
    e(500, 350, 291, S)
    for y, r in [(208, 253), (350, 291), (492, 253)]:
        l(R if y == 350 else B, 10, 500 - r, y, 500 + r, y)
    l(K, 7, 500, 32, 500, 668)
    dot(500, 59)
    dot(500, 641)
    save('globe-reperes', 'Les repères du globe terrestre', 'équateur:Ce parallèle sépare les hémisphères Nord et Sud|pôle Nord:Extrémité nord de l’axe de rotation|pôle Sud:Extrémité sud de l’axe de rotation|parallèle nord:Cette ligne est située au nord de l’équateur', [(337, 350), (500, 61, 4), (500, 640, 4), (652, 208)])
    new()
    e(500, 350, 292, S)
    e(500, 350, 155, None, 292, B)
    l(K, 7, 208, 350, 792, 350)
    l(K, 7, 500, 58, 500, 642)
    l(R, 9, 245, 206, 755, 206)
    dot(635, 206, Y)
    save('coordonnees-terre', 'Se repérer par latitude et longitude', 'parallèle du lieu:Cette ligne rouge indique une même latitude|méridien du lieu:Le demi-cercle bleu passant par le lieu relie les pôles à longitude constante|lieu repéré:Ce point est à l’intersection des deux lignes', [(428, 206), (654, 365), (635, 206, 4)])
    new()
    for i in range(-289, 290):
        w = math.sqrt(290 ** 2 - i * i)
        l(S if abs(i) > 252 else G if abs(i) > 114 else Y, 2, 500 - w, i + 350, 500 + w, i + 350)
    e(500, 350, 290, None)
    l(K, 5, 211, 350, 789, 350)
    save('climats-latitude', 'Les grandes zones thermiques', 'zone froide nord:Elle se trouve aux hautes latitudes près du pôle Nord|zone tempérée nord:Elle est située entre les régions tropicales et polaires|zone chaude:Elle s’étend entre les deux tropiques', [(500, 81, 2.4), (499, 175), (502, 400)])
    new(S)
    p(G, 0, 534, 310, 534, 389, 351, 631, 351, 810, 75, 1000, 488, 1000, 700, 0, 700)
    p(W, 740, 185, 810, 75, 865, 195, 816, 162)
    save('reliefs-terrestres', 'Les grandes formes du relief', 'plaine:Surface basse et peu accidentée|plateau:Surface relativement plane dominant la plaine|montagne:Relief élevé avec des pentes marquées', [(150, 573), (498, 390), (816, 257)])
    new()
    field()
    for x in range(21, 1000, 85):
        tree(x, random.randrange(330, 490), 2.6)
    box(0, 532, 1000, 168, B, None)
    house(327, 469, 1.8)
    house(518, 469, 1.7)
    for x in [268, 371, 471, 569]:
        l(D, 15, x, 468, x, 566)
    boat(753, 605, 0.77)
    save('foret-habitee', 'Habiter une forêt équatoriale', 'forêt dense:Un couvert végétal épais entoure le village|maisons sur pilotis:Le plancher surélevé limite les effets des hautes eaux|voie fluviale:Les habitants peuvent se déplacer en bateau', [(126, 239), (339, 402), (762, 593)])
    new(S)
    box(0, 318, 1000, 382, 'white', None)
    hill(850, 318, 1.3)
    house(236, 381, 1.9)
    house(433, 366, 1.6)
    box(122, 538, 540, 119, B, None, 55)
    box(391, 472, 221, 68, R)
    box(457, 422, 104, 61, V)
    e(745, 557, 97, S, 44)
    save('habiter-arctique', 'Habiter un espace arctique', 'habitations:Les logements sont isolés contre le froid|motoneige:Ce véhicule circule sur la neige|sol enneigé:Le froid et la neige compliquent les déplacements', [(240, 300), (502, 519), (824, 412)])
    new()
    field()
    for i in range(12):
        l(Y, 29, 81 * i, 700, 210 + 45 * i, 341)
    house(808, 353, 1.86, T)
    box(249, 441, 349, 94, G)
    box(289, 306, 143, 144, S)
    e(347, 531, 91, K)
    e(532, 544, 55, K)
    e(347, 531, 44, A)
    e(532, 544, 22, A)
    save('agriculture-mecanisee', 'Une exploitation de grande culture', 'tracteur:La mécanisation permet de travailler de grandes surfaces|parcelles:Les terres cultivées sont organisées en champs|bâtiment agricole:Il peut servir à abriter les machines', [(378, 451), (703, 574), (798, 308)])
    new()
    field()
    for x, h in [(63, 190), (240, 263), (416, 159)]:
        block(x, 346, 151, h)
    for x in [668, 838]:
        house(x, 337, 1.3)
        tree(x + 67, 374)
    road([0, 543, 1000, 543], 106, A)
    box(233, 467, 454, 109, R, K, 28)
    for x in range(253, 652, 66):
        box(x, 476, 57, 51, S)
    for x in [316, 599]:
        e(x, 580, 30, K)
    for x, y in [(78, 111), (255, 38), (431, 142)]:
        box(x, y, 121, 45, C)
        l(S, 3, x, y + 22, x + 120, y + 22)
        l(S, 3, x + 60, y, x + 60, y + 45)
    save('ville-demain', 'Imaginer une ville plus durable', 'panneaux solaires:Ils utilisent le rayonnement du Soleil|transport collectif:Un bus transporte plusieurs personnes sur un même trajet|espaces verts:Les arbres apportent de l’ombre et contribuent au rafraîchissement', [(317, 63, 4), (468, 522), (745, 321)])
    m = 'maths'
    new()
    grille(217, 70, 4, 4, 140)
    for i, c in enumerate([R, B, G]):
        x = 427 + i * 140
        e(x, 140, 38, c)
    for j in range(3):
        y = 280 + j * 140
        for i in range(4):
            x = 287 + i * 140
            c = [W, R, B, G][i]
            if j == 0:
                e(x, y, 36, c)
            if j == 1:
                box(x - 36, y - 36, 72, 72, c)
            if j == 2:
                p(c, x - 40, y + 36, x, y - 36, x + 40, y + 36)
    save('tableau-formes', 'Lire un tableau à double entrée', 'colonne bleue:Son en-tête indique la couleur recherchée|ligne des carrés:La première case de la ligne indique la forme|case commune:Le carré bleu est au croisement de la ligne et de la colonne', [(567, 140, 5), (287, 420, 5), (567, 420, 5)])
    new()
    grille(50, 120, 18, 9, 50)
    for x, y, k, c in [(100, 470, 50, B), (400, 470, 100, G), (750, 470, 50, R)]:
        p(c, x, y, x + 2 * k, y, x + 2 * k, y - (5 * k if c == R else 3 * k))
    save('agrandir-quadrillage', 'Agrandir sans déformer sur papier quadrillé', 'modèle:Le triangle bleu mesure deux carreaux de base pour trois de hauteur|agrandissement:Le triangle vert double la base et la hauteur|déformation:La hauteur change sans que la base change dans le même rapport', [(172, 427, 4), (537, 401, 6), (822, 416, 4)])
    m = 'histoire'
    new()
    box(50, 135, 421, 421, H, D, 56)
    box(553, 127, 374, 444, W, D)
    for i in range(4):
        for j in range(3):
            x = 133 + j * 117
            y = 212 + i * 85
            p(T, x - 35, y - 30, x + 37, y, x - 26, y + 12)
            p(T, x + 21, y - 20, x + 44, y - 23, x + 37, y + 37)
    for x in [653, 829]:
        for y in [219, 355, 499]:
            e(x, y, 51, None, 24)
            e(x, y, 20, B)
            l(K, 6, x - 57, y - 38, x + 44, y - 43)
    save('ecritures-antiques', 'Deux systèmes d’écriture anciens', 'tablette d’argile:Les scribes de Mésopotamie imprimaient des signes sur l’argile fraîche|signes cunéiformes:Des empreintes en forme de coins composent ces signes stylisés|hiéroglyphes:Des signes figuratifs comme l’œil font partie de l’écriture égyptienne', [(81, 341, 3), (292, 344, 9), (738, 334, 11)])
    m = 'geographie'
    new()
    field()
    for x in [61, 180, 299]:
        block(x, 342, 112, random.randrange(200, 327))
    for y in [407, 495, 583]:
        for x in range(543, 948, 96):
            house(x, y, 0.93, T)
    road([392, 710, 447, 419, 482, 263], 55, A)
    save('quartiers-metropole', 'Habiter des quartiers contrastés', 'immeubles:Des bâtiments élevés concentrent logements ou bureaux|maisons rapprochées:De nombreuses maisons occupent un espace réduit|axe de circulation:Cette voie facilite les déplacements entre les quartiers', [(218, 244), (774, 455), (434, 490, 4)])
    n = 15
    m = 'sciences'
    new()
    l(H, 88, 498, 43, 498, 254, 305, 401)
    l(H, 88, 498, 254, 677, 401)
    for x in [316, 683]:
        for i in range(8):
            e(x + 104 * cos(i * pi / 4), 424 + 99 * sin(i * pi / 4), 76, M, o=T)
        e(x, 417, 100, H, o=None)
        arc(x, 428, 201, 3, 179, R, 18)
        arc(x, 428, 202, 180, 257, C, 18)
    save('alveoles-grappe', 'Les alvéoles pulmonaires', 'bronchiole:Cette ramification conduit l’air vers les alvéoles|alvéole:Ce petit sac contient de l’air|capillaire pulmonaire:Ce très fin vaisseau longe la paroi des alvéoles', [(498, 155), (213, 424), (690, 626, 4)])
    new()
    e(490, 206, 337, S, 166)
    box(173, 180, 634, 179, S, None, 60)
    box(95, 375, 810, 190, M, K, 86)
    for x in range(160, 876, 82):
        e(x, 503, 32, R, 17)
    arrow(371, 228, 371, 457, U, 19)
    arrow(602, 455, 602, 228, D, 19)
    save('gaz-alveolaires', 'Les échanges entre l’air et le sang', 'air alvéolaire:Il est renouvelé par la ventilation|dioxygène:Il passe de l’air alvéolaire vers le sang|dioxyde de carbone:Il passe du sang vers l’air alvéolaire|sang:Il circule dans le capillaire', [(489, 121), (371, 326), (602, 329), (744, 480)])
    new()
    box(64, 99, 872, 145, M, K, 61)
    for x in range(138, 902, 91):
        e(x, 154, 31, R, 19)
    e(500, 513, 411, R, 113)
    for i in range(7):
        l(T, 5, 259, 452 + i * 20, 757, 452 + i * 20)
    for x, c in [(258, B), (496, Y)]:
        arrow(x, 215, x, 439, c, 16)
    arrow(724, 449, 724, 207, D, 16)
    save('echanges-muscle', 'Les besoins du muscle', 'apport de dioxygène:La flèche bleue relie le sang au muscle|apport de glucose:La flèche jaune représente un nutriment fourni par le sang|rejet de dioxyde de carbone:La flèche brune repart du muscle vers le sang|muscle:Il utilise du glucose et du dioxygène pour fournir de l’énergie', [(259, 332), (499, 332), (722, 333), (469, 526)])
    new()
    for x, a in [(294, 1), (706, -1)]:
        e(x, 184, 113, R, 151)
        e(x + 78 * a, 185, 61, P, 75, None)
        l(Y, 20, x + 45 * a, 177, x + 107 * a, 263, x + 133 * a, 484)
    e(500, 505, 106, H, 93)
    l(Y, 22, 500, 594, 500, 668)
    save('appareil-urinaire', 'Le trajet de l’urine', 'rein:Il filtre le sang et produit de l’urine|uretère:Ce conduit transporte l’urine du rein à la vessie|vessie:Elle stocke l’urine|urètre:Ce conduit permet l’évacuation de l’urine', [(269, 176), (415, 351, 4), (500, 507), (500, 627, 3)])
    new()
    box(0, 528, 1000, 172, H, None)
    for x in [384, 618]:
        l(T, 18, 500, 497, x, 600, x - 65, 630)
        l(T, 10, x, 600, x + 55, 657)
    l(G, 102, 500, 548, 500, 109)
    for x, y in [(333, 197), (660, 314)]:
        leaf(x, y, 2.77)
    arrow(477, 565, 477, 117, C, 15)
    arrow(528, 127, 528, 557, O, 15)
    save('deux-seves', 'Le transport des sèves', 'sève brute:En bleu, l’eau et les sels minéraux montent vers les feuilles|sève élaborée:En orange, les sucres quittent les feuilles pour alimenter ici les racines|racines:Ces organes prélèvent de l’eau dans le sol|feuille:Elle produit de la matière organique à la lumière', [(475, 286, 4), (530, 453, 4), (394, 599, 5), (702, 311, 7)])
    new(L)
    for x in range(0, 1000, 155):
        for y in range(0, 700, 110):
            box(x, y, 153, 108, '#d7e6a5', G, 36)
    for x in [405, 595]:
        e(x, 355, 124, G, 224)
        e(x, 351, 96, L, 174)
        for y in [246, 349, 455]:
            e(x, y, 23, U)
    e(500, 350, 48, K, 154)
    save('stomate-feuille', 'Un stomate vu de dessus', 'ostiole:Ce petit orifice permet les échanges gazeux|cellule de garde:Les deux cellules de garde règlent l’ouverture|épiderme:Les cellules de surface protègent la feuille', [(500, 345, 4), (392, 336, 5), (193, 271, 8)])
    new()
    sun(159, 133, 61)
    plant(502, 605, 2)
    leaf(498, 323, 2.7)
    arrow(237, 172, 379, 264, Y, 15)
    arrow(94, 362, 322, 350, A, 17)
    arrow(678, 323, 906, 221, B, 17)
    arrow(500, 629, 500, 426, C, 16)
    save('photosynthese-bilan', 'Les échanges de la photosynthèse', 'lumière:Elle fournit l’énergie nécessaire à la photosynthèse|dioxyde de carbone:La flèche grise montre son entrée depuis l’air|dioxygène:La flèche bleu clair indique le gaz libéré|eau:La flèche bleu foncé représente l’eau apportée par les racines', [(156, 136), (204, 359), (794, 271), (498, 536)])
    panels()
    for x in X:
        box(x - 154, 350, 307, 279, H, None)
        plant(x, 350, 0.89)
    p(O, 112, 347, 232, 347, 163, 578)
    e(168, 363, 57, O, 35)
    for x, y in [(427, 448), (563, 489), (503, 557)]:
        l(T, 7, 500, 344, x, y)
        e(x, y, 53, Y, 38)
    for r in [102, 75, 47, 19]:
        e(830, 416, r, W, 97, T)
    save('reserves-plantes', 'Les organes de réserve', 'racine charnue:La carotte accumule des réserves dans sa racine|tubercule:Chez la pomme de terre une tige souterraine se renfle|bulbe:Les feuilles charnues de l’oignon stockent des réserves', [(167, 401), (560, 488), (830, 411)])
    panels()
    e(143, 340, 86, H)
    e(274, 341, 17, B)
    l(B, 7, 289, 344, 305, 377, 292, 405)
    e(502, 341, 106, H)
    e(502, 341, 38, K)
    e(832, 341, 115, S)
    for a, b in [(792, 298), (870, 298), (792, 381), (870, 381)]:
        e(a, b, 39, H)
    save('reproduction-gametes', 'De la rencontre des gamètes aux premières divisions', 'gamètes:Un spermatozoïde rejoint un ovule|cellule-œuf:Elle résulte de la fécondation|embryon:Les divisions successives produisent plusieurs cellules')
    new()
    box(0, 435, 1000, 265, H, None)
    plant(188, 428, 1.63)
    plant(801, 428, 0.83)
    l(U, 12, 189, 402, 501, 359, 801, 423)
    for x in [188, 801]:
        for a in range(-2, 3):
            l(T, 9, x, 423, x + a * 55, 578)
    save('fraisier-stolon', 'La multiplication du fraisier', 'pied mère:Il produit une tige rampante|stolon:Cette tige relie le pied mère au nouveau plant|jeune pied:Il s’enracine sans formation de graine', [(187, 277), (500, 360, 5), (801, 348)])
    panels()
    hill(174, 517, 0.93)
    hill(500, 523, 1.1)
    hill(830, 519, 1.09)
    for x in [174, 500, 830]:
        l(O, 13, x, 449, x, 310)
    l(R, 19, 175, 331, 202, 372, 257, 392, 291, 508)
    for x, y, r in [(450, 210, 47), (518, 202, 69), (564, 159, 61), (481, 138, 53)]:
        e(x, y, r, A)
    for x in range(720, 948, 30):
        e(x, random.randrange(140, 268), random.randrange(7, 15), D)
    save('eruptions-comparer', 'Comparer les manifestations volcaniques', 'coulée de lave:Elle caractérise souvent une activité effusive|panache de cendres:Des fragments fins sont entraînés dans l’atmosphère|projections:Des fragments de roche sont expulsés lors de l’éruption', [(241, 393), (509, 184), (828, 212)])
    new(S)
    box(0, 113, 1000, 587, B, None)
    p(H, 0, 66, 156, 162, 210, 558, 821, 567, 879, 210, 1000, 43, 1000, 700, 0, 700)
    arrow(235, 202, 783, 202, R, 22)
    arrow(778, 239, 771, 446, C, 20)
    arrow(698, 492, 271, 492, S, 22)
    arrow(258, 454, 258, 263, W, 19)
    save('circulation-ocean', 'Une boucle de circulation océanique', 'courant de surface:Dans ce modèle l’eau chaude se déplace en surface|plongée:Une eau devenue plus dense peut s’enfoncer|courant profond:De l’eau circule lentement en profondeur|remontée:Des eaux profondes rejoignent les couches supérieures', [(466, 203), (774, 344), (476, 495), (256, 356)])
    panels()
    for j, x in enumerate(X):
        box(x - 126, 145, 252, 410, W)
        for i in range(16):
            a = x - 78 + i % 4 * 52
            b = 501 - i // 4 * 52
            if j == 1:
                a += random.randint(-4, 4)
                b += random.randint(-15, 8)
            if j == 2:
                b = 494 - i // 4 * 103 + random.randint(-20, 17)
                a += random.randint(-12, 10)
            e(a, b, 21 if j != 2 else 17, B)
    save('particules-etats', 'Une même substance dans trois états', 'état solide:Les particules sont proches et ordonnées dans ce cristal|état liquide:Les particules sont proches et mobiles|état gazeux:Les particules sont très espacées')
    panels()
    for x in X:
        cup(x, 170, 250, 366, S)
    for i, x in enumerate(X):
        for a in range(12):
            u = x - 73 + a % 4 * 49
            v = 498 - a // 4 * 38
            if i == 0:
                box(u - 17, v - 17, 34, 34, W)
            else:
                v = 315 + a // 4 * 80 + random.randint(-12, 10)
                e(u, v, 14, [C, O][a % 2])
                if i == 1 and a > 7:
                    box(u - 17, 481, 34, 34, W)
    save('dissolution-sel', 'La dissolution du sel à l’échelle microscopique', 'cristal de sel:Les ions sont organisés dans un réseau solide|dissolution en cours:Des ions se détachent du cristal au contact de l’eau|solution homogène:Les ions sont répartis dans l’eau sans dépôt visible')
    new()
    for x in [248, 752]:
        box(x - 167, 479, 334, 126, A)
        dial(x, 551, 58, 4)
        box(x - 129, 133, 258, 333, S, K, 38)
        box(x - 127, 114, 254, 35, T)
    for i in range(14):
        e(155 + i % 7 * 29, 433 - i // 7 * 27, 12, W)
        e(661 + i % 7 * 30, random.randrange(178, 428), 11, W)
    save('masse-dissolution', 'La masse se conserve lors de la dissolution', 'avant dissolution:Le solide se trouve au fond du récipient fermé|après dissolution:Le solide est dissous dans le liquide|indication de masse:L’aiguille reste dans la même position car rien n’est entré ni sorti', [(243, 417), (751, 316), (748, 549, 5)])
    new()
    e(194, 429, 120, S)
    box(149, 119, 90, 245, W)
    l(K, 59, 201, 167, 775, 396)
    l(S, 47, 201, 167, 775, 396)
    l(B, 111, 366, 232, 657, 350)
    l(W, 29, 346, 223, 686, 361)
    cup(776, 457, 191, 169, S, 0.34)
    e(775, 429, 10, B)
    save('distillation-simple', 'Le principe de la distillation', 'ballon:Le mélange liquide se trouve dans ce récipient|réfrigérant:La vapeur s’y refroidit et redevient liquide|distillat:Le liquide recueilli provient de la condensation de la vapeur', [(187, 439), (516, 289), (777, 592, 3)])
    new()
    e(341, 350, 264, C)
    d.pieslice((77, 86, 605, 614), -90, -14.4, Y, K, 5)
    d.pieslice((77, 86, 605, 614), -14.4, -10.8, R, K, 3)
    l(R, 5, 599, 294, 768, 182)
    e(823, 158, 56, R)
    save('air-composition', 'Composition approximative de l’air sec', 'diazote:Il représente environ 78 % du volume|dioxygène:Il représente environ 21 % du volume|autres gaz:La petite tranche agrandie en rouge représente environ 1 %, surtout de l’argon', [(287, 408, 12), (445, 206, 7), (825, 156, 5)])
    new()
    cup(299, 132, 237, 308, S)
    box(99, 445, 401, 165, A, K, 34)
    dial(297, 526, 70, 2)
    cup(750, 103, 127, 456, S)
    for i in range(16):
        l(K, 6, 685, 154 + i * 24, 732, 154 + i * 24)
    save('masse-volume-liquide', 'Deux grandeurs pour un liquide', 'balance:Elle mesure une masse après tarage du récipient|bécher:Il contient le liquide posé sur la balance|éprouvette:Ses graduations permettent de lire le volume', [(294, 531), (299, 328), (747, 331)])
    panels()
    for x, c in zip(X, [A, T, S]):
        box(x - 94, 165, 188, 377, c, K, 18)
        if c == T:
            for a in range(4):
                arc(x - 53 + a * 36, 356, 17, 0, 360, D, 4, 125)
        if c == A:
            l(W, 19, x - 59, 228, x + 61, 387)
        if c == S:
            l(W, 9, x - 71, 243, x + 57, 194)
    save('conducteur-isolants', 'Des matériaux dans un circuit', 'métal:Un métal comme l’aluminium conduit le courant|bois sec:Le bois sec est isolant dans un circuit de classe|verre:Le verre ordinaire est isolant à température ambiante')
    new()
    for x in (93, 578):
        l(K, 10, x, 320, x, 187, x + 326, 187, x + 326, 523, x, 523, x, 385)
        box(x - 32, 250, 64, 196, Y)
        e(x + 326, 350, 68, W if x == 93 else Y)
        l(K, 8, x + 288, 306, x + 364, 394)
        l(K, 8, x + 288, 394, x + 364, 306)
        l(P, 20, x + 109, 523, x + 225, 523)
        l(U, 12, x + 101, 523, x + 228, 426 if x == 93 else 523)
        dot(x + 101, 523)
        dot(x + 228, 523)
    save('contact-interrupteur', 'Ouvrir ou fermer un circuit', 'contact ouvert:La coupure empêche le passage du courant|contact fermé:Les deux bornes sont reliées|lampe allumée:La boucle de droite est fermée', [(260, 476), (742, 523), (904, 350)])
    new()
    l(K, 10, 166, 200, 166, 103, 808, 103, 808, 571, 166, 571, 166, 400)
    box(107, 208, 118, 259, Y)
    box(141, 179, 51, 31, A)
    e(808, 343, 94, W)
    l(K, 9, 746, 277, 870, 410)
    l(K, 9, 746, 410, 870, 277)
    for x, y, sg in [(484, 104, 1), (472, 571, -1)]:
        arrow(x - 89 * sg, y, x + 89 * sg, y, R, 16)
    save('courant-convention', 'Le sens conventionnel du courant', 'borne positive:Le courant conventionnel sort du générateur par cette borne dans le circuit extérieur|courant aller:Le courant se dirige vers la lampe|courant retour:Le courant revient à la borne négative', [(166, 198, 4), (487, 102), (477, 571)])
    new()
    e(137, 348, 74, Y)
    p('#e3e1da', 137, 274, 874, 152, 874, 545, 137, 422, o=None)
    p(A, 409, 302, 871, 96, 871, 600, 409, 394, o=None)
    p(K, 409, 302, 798, 348, 798, 348, 409, 394, o=None)
    e(405, 348, 46, T)
    e(137, 348, 74, Y)
    l(D, 11, 871, 75, 871, 622)
    save('ombre-penombre', 'Ombre et pénombre', 'source étendue:Les rayons sont émis par plusieurs points|objet opaque:Il intercepte une partie de la lumière|ombre totale:Aucun point de la source n’est visible depuis cette région|pénombre:Seule une partie de la source est visible', [(134, 347), (403, 347, 4), (518, 350, 2.7), (746, 259, 4)])
    panels()
    e(169, 340, 105, S)
    e(168, 339, 66, B)
    e(167, 337, 29, K)
    box(398, 242, 204, 205, U)
    box(441, 285, 120, 119, K)
    for j in range(5):
        l(Y, 11, 433 + j * 35, 214, 433 + j * 35, 256)
    box(754, 247, 153, 186, A, K, 24)
    e(832, 336, 61, S)
    e(833, 337, 22, K)
    for x in [282, 616]:
        arrow(x, 348, x + 94, 348, R, 10)
    save('chaine-information', 'La chaîne d’information d’un objet connecté', 'acquérir:Le capteur recueille une information|traiter:Le microcontrôleur applique le programme|communiquer:Le haut-parleur transmet un message sonore')
    m = 'maths'

    def axe():
        arrow(62, 413, 951, 413, K, 9)
        for j in range(11):
            l(K, 6, 100 + j * 80, 388, 100 + j * 80, 438)
        l(K, 8, 500, 370, 500, 466)
        dot(500, 413)
    for j in [0, 1]:
        new()
        axe()
        x, y = (260, 660) if not j else (660, 180)
        arrow(500, 289, x, 289, B, 15)
        arrow(x, 161, y, 161, R, 15)
        for a in [x, y]:
            dash(a, 177, a, 413)
        dot(x, 413, B)
        dot(y, 413, R)
        save(['addition-relatifs', 'soustraire-positif'][j], ['Ajouter cinq à moins trois', 'Soustraire six à deux'][j], 'origine:Le trait noir le plus long indique zéro|position initiale:Le point bleu indique le nombre de départ|déplacement rouge:' + ['Ajouter cinq revient à avancer de cinq unités vers la droite', 'Soustraire six revient à reculer de six unités vers la gauche'][j] + '|résultat:Le point rouge indique ' + ['plus deux', 'moins quatre'][j], [(500, 418, 4), (x, 413, 4), ((x + y) // 2, 160), (y, 416, 4)])
    new()
    axe()
    dot(180, 413, B)
    dot(820, 413, B)
    l(U, 12, 180, 286, 500, 286)
    l(O, 12, 500, 286, 820, 286)
    for x in [180, 500, 820]:
        l(K, 7, x, 268, x, 305)
    save('distance-zero', 'Les opposés et la distance à zéro', 'opposé négatif:Le point se situe quatre unités avant zéro|zéro:Ce repère est à égale distance des deux points|opposé positif:Le point se situe quatre unités après zéro', [(180, 414), (500, 414), (820, 414)])

    def bar(x, y, a, k, r, c):
        box(x, y, a, 104, W)
        box(x, y, a * r / k, 104, c)
        for j in range(k + 1):
            l(K, 5, x + a * j / k, y, x + a * j / k, y + 103)
    new()
    for j, (k, r) in enumerate([(3, 2), (4, 3), (2, 1)]):
        bar(151, 115 + j * 177, 696, k, r, B)
    save('comparer-parts', 'Comparer des fractions de la même unité', 'deux tiers:Cette fraction est comprise entre la moitié et trois quarts|trois quarts:Cette part est la plus grande|une moitié:Cette part est la plus petite', [(422, 168), (445, 344), (384, 517)])
    new()
    bar(89, 128, 356, 6, 2, B)
    bar(560, 128, 356, 6, 3, Y)
    arrow(276, 270, 391, 396)
    arrow(723, 270, 609, 396)
    bar(150, 455, 696, 6, 5, Y)
    box(150, 455, 232, 104, B)
    l(K, 5, 266, 455, 266, 559)
    save('addition-sixiemes', 'Additionner deux fractions de même dénominateur', 'deux sixièmes:Deux parts bleues sur six|trois sixièmes:Trois parts jaunes sur six|somme:Cinq sixièmes sont coloriés après addition', [(164, 179), (651, 176), (485, 503)])
    new()
    for j, x in enumerate(X):
        bar(x - 131, 134, 262, 4, 1, [B, Y, G][j])
        arrow(x, 265, 321 + j * 103, 411)
    for j, c in enumerate([B, Y, G, W]):
        box(132 + j * 184, 465, 184, 113, c)
    save('triple-quart', 'Multiplier un quart par trois', 'premier quart:Le bleu marque un quart d’unité|troisième quart:Le vert est le dernier des trois quarts ajoutés|produit:Trois fois un quart donne trois quarts', [(75, 186, 3), (732, 186, 3), (419, 522)])
    new()
    for x, y, a, b in [(191, 115, 322, 315), (441, 115, 322, 315), (322, 315, 500, 545), (732, 115, 500, 545)]:
        arrow(x, y, a, b, A, 12)
    for x in [191, 441, 732]:
        e(x, 115, 57, S)
    for a in [-1, 1]:
        l(K, 10, 285, 315 + a * 37, 359, 315 - a * 37)
    e(500, 547, 79, Y)
    l(K, 10, 461, 548, 539, 548)
    l(K, 10, 500, 510, 500, 586)
    save('arbre-calcul', 'Lire un arbre de calcul', 'multiplication:Le produit des deux premières valeurs est calculé en premier|troisième valeur:Elle est ajoutée au produit|addition finale:Elle combine le produit et la troisième valeur', [(322, 315), (732, 115), (501, 547)])
    new()
    p(A, 500, 336, 372, 565, 628, 565)
    l(K, 12, 93, 355, 907, 355)
    e(500, 354, 22, Y)
    for x in [218, 776]:
        box(x - 143, 323, 286, 32, A)
    box(88, 215, 110, 108, B)
    e(279, 281, 41, Y)
    for x in [689, 776, 863]:
        e(x, 281, 41, Y)
    save('balance-equation', 'Une balance en équilibre', 'inconnue:La boîte bleue a une masse égale à deux boules|équilibre:Le fléau horizontal indique que les deux plateaux portent la même masse|masses connues:Les boules jaunes sont supposées identiques sur les deux plateaux', [(139, 269, 5), (500, 354), (776, 282, 8)])
    new(L)
    road([42, 381, 961, 280], 40)
    for x in [199, 788]:
        house(x, 327, 1.32)
    for i in range(4):
        box(282 + i * 104, 535, 104, 34, K if i % 2 else W)
    dash(199, 156, 788, 156, R)
    dot(199, 156)
    dot(788, 156)
    save('echelle-graphique', 'Mesurer une distance sur un plan', 'extrémité de départ:Le premier point rouge sert de départ à la mesure|distance sur le plan:Le segment pointillé correspond à une distance à vol d’oiseau|échelle graphique:Cette barre sert à convertir une longueur du plan en distance réelle si la valeur d’une division est connue', [(201, 155), (504, 156), (499, 554)])
    for j in [0, 1]:
        new()
        l(K, 9, 65, 215, 942, 215)
        l(K, 9, 65, 481, 942, 481)
        l(K, 9, 230, 30, 770, 666)
        for x, y, a in [(387, 215, 0), (613, 481, 0 if j else 180)]:
            d.pieslice((x - 135, y - 135, x + 135, y + 135), a, a + 49.66, B if x == 387 else O)
        save(['alternes-internes', 'angles-correspondants'][j], ['Deux angles alternes-internes', 'Deux angles correspondants'][j], 'angle bleu:Il est situé sous la parallèle supérieure|angle orange:' + ['Il est intérieur et de l’autre côté de la sécante', 'Il occupe la même position au second croisement'][j] + '|sécante:Cette droite oblique coupe les deux parallèles', [(467, 249, 3.4), (695 if j else 531, 517 if j else 443, 3.4), (500, 350, 4)])
    new()
    l(K, 10, 163, 522, 333, 172, 852, 172)
    dash(163, 522, 891, 522, B, 9)
    dash(852, 172, 619, 649, R, 9)
    dot(682, 522, Y)
    save('parallelogramme-construction', 'Construire le quatrième sommet', 'première parallèle:Les pointillés bleus sont parallèles au côté horizontal|seconde parallèle:Les pointillés rouges sont parallèles au côté oblique|quatrième sommet:Il est à l’intersection des parallèles', [(416, 521), (765, 351), (684, 521)])
    new()
    p(S, 114, 529, 308, 165, 863, 165, 669, 529)
    p(Y, 114, 529, 308, 165, 308, 529)
    l(R, 10, 308, 166, 308, 529)
    box(308, 491, 38, 38, None)
    l(B, 13, 114, 529, 669, 529)
    save('parallelogramme-surface', 'L’aire du parallélogramme', 'base:Ce côté bleu peut servir de base|hauteur associée:Cette longueur perpendiculaire à la base sert au calcul de l’aire|triangle à déplacer:On peut le reporter à droite pour obtenir un rectangle de même aire', [(499, 529), (308, 319, 4), (234, 450, 4)])
    panels()
    for j, x in enumerate(X):
        l(K, 8, x - 95, 395, x + 95, 395)
        dot(x - 95, 395)
        dot(x + 95, 395)
        if j:
            dot(x, 395, R)
        if j == 2:
            e(x, 395, 95, None, o=B)
    save('construction-diametre', 'Tracer le cercle de diamètre donné', 'segment initial:Les extrémités du diamètre sont données|milieu construit:Le milieu sera le centre du cercle|cercle final:Le rayon est la moitié du diamètre', [(172, 393), (501, 396), (830, 298, 4)])
    m = 'histoire'
    new()
    field()
    box(257, 231, 492, 217, H)
    columns(332, 387, 348, 142, 6)
    house(160, 409, 1.32)
    box(756, 187, 154, 223, H)
    p(T, 731, 201, 828, 72, 937, 201)
    e(833, 273, 32, B)
    road([133, 601, 798, 601], 48)
    save('aix-palais', 'Le palais de Charlemagne à Aix-la-Chapelle', 'salle d’audience:Le souverain reçoit ses visiteurs dans une grande salle|chapelle palatine:Le lieu de culte est intégré au palais|cour:Elle relie les bâtiments dans cette évocation simplifiée', [(476, 326), (827, 283), (529, 508)])
    new()
    field()
    e(230, 318, 117, B)
    box(109, 314, 245, 162, H)
    box(359, 143, 54, 333, W)
    p(T, 346, 146, 384, 69, 425, 146)
    for x in [568, 701, 834]:
        box(x, 279, 122, 148, H)
        e(x + 59, 277, 59, H, 38)
    for x in [534, 726]:
        box(x, 508, 160, 79, T)
        p(R, x - 13, 505, x + 32, 458, x + 117, 458, x + 171, 505)
    save('ville-islam-medieval', 'Une ville du monde musulman médiéval', 'mosquée:Les fidèles s’y réunissent pour la prière|souk:Des marchands proposent leurs produits au marché|habitations:Les maisons forment des quartiers serrés', [(212, 321), (627, 531), (752, 363)])
    new(S)
    box(0, 445, 1000, 255, B, None)
    box(0, 331, 323, 210, H)
    columns(65, 332, 184, 111, 4)
    box(712, 332, 288, 208, H)
    house(823, 332, 1.55)
    boat(502, 469, 1.23)
    for x in [54, 157, 773, 872]:
        box(x, 376, 82, 96, T)
    save('mediterranee-echanges', 'Le commerce en Méditerranée médiévale', 'port de départ:Des marchandises sont chargées sur les quais|navire marchand:Il transporte des produits entre les ports|port d’arrivée:Les marchandises peuvent ensuite gagner l’intérieur des terres', [(146, 407), (519, 462), (828, 428)])
    new(H)
    box(130, 87, 286, 431, T)
    box(88, 499, 381, 64, D)
    person(314, 509, 1.8, B)
    person(646, 556, 1.36, R)
    l(R, 32, 608, 400, 503, 323)
    l(B, 33, 349, 314, 473, 323)
    e(492, 324, 33, F)
    p(Y, 262, 199, 251, 119, 284, 142, 314, 104, 337, 143, 369, 116, 364, 199)
    save('hommage-medieval', 'Le geste de l’hommage', 'seigneur:Il reçoit l’hommage du vassal|mains réunies:Ce geste symbolise l’engagement personnel|vassal:Il s’engage à servir son seigneur', [(304, 316), (490, 323, 4), (650, 397)])
    panels()
    person(178, 518, 1.78, W, True)
    l(T, 13, 108, 287, 108, 400)
    l(T, 13, 74, 320, 140, 320)
    person(498, 518, 1.78, A)
    p(B, 446, 301, 565, 301, 559, 431, 501, 492, 450, 431)
    person(828, 518, 1.78, G)
    l(T, 12, 896, 332, 896, 566)
    l(D, 17, 811, 561, 910, 561)
    save('ordres-medievaux', 'La représentation médiévale des trois ordres', 'clergé:Dans cette représentation il regroupe ceux qui prient|noblesse:Dans cette représentation elle correspond à ceux qui combattent|travailleurs:Ce groupe comprend notamment les paysans et les artisans')
    new()
    field()
    for i, c in enumerate([Y, T, L]):
        p(c, 94 + 285 * i, 353, 332 + 285 * i, 353, 379 + 285 * i, 641, 49 + 285 * i, 641)
    for x in range(117, 308, 33):
        for y in range(407, 599, 55):
            l(D, 6, x, y, x, y - 41)
            e(x, y - 38, 8, Y, 18)
    for x in range(405, 595, 42):
        l(D, 7, x, 382, x, 602)
    save('assolement-triennal', 'Trois soles au Moyen Âge', 'céréales:Cette sole porte des céréales visibles à maturité|terre semée:Une deuxième sole porte une autre culture selon la saison|jachère:Cette terre reste temporairement sans culture et peut être pâturée', [(206, 479), (505, 479), (785, 479)])
    new(H)
    box(0, 499, 1000, 201, T)
    l(D, 19, 269, 608, 392, 132, 516, 608)
    box(216, 139, 356, 350, W)
    hill(394, 386)
    person(693, 508, 1.76, B)
    l(D, 11, 626, 376, 481, 307)
    e(492, 317, 12, B)
    e(764, 516, 99, H, 57)
    for i, c in enumerate([R, B, G, Y]):
        e(711 + i * 35, 497, 12, c)
    save('atelier-renaissance', 'Dans un atelier de la Renaissance', 'chevalet:Il soutient le tableau pendant le travail|peintre:Il utilise un pinceau pour appliquer la couleur|palette:Elle permet de préparer et mélanger les couleurs', [(293, 535, 4), (691, 339), (754, 523, 5)])
    new(L)
    block(118, 224, 772, 136)
    block(397, 223, 204, 194)
    box(448, 222, 102, 478, H)
    for x in [124, 291, 608, 778]:
        for y in [297, 486]:
            box(x, y, 112, 150, U, W, 24)
            e(x + 56, y + 71, 33, G)
    e(502, 438, 110, B, 47, W)
    save('versailles-jardins', 'Versailles et ses jardins à la française', 'château:Il accueille la cour de Louis XIV|parterres:Ces espaces dessinent des motifs réguliers et symétriques|bassin:Il souligne le grand axe des jardins', [(501, 132), (349, 376), (506, 437, 4)])
    m = 'geographie'
    new()
    arrow(114, 588, 114, 65)
    arrow(114, 588, 948, 588)
    l(B, 12, 121, 175, 223, 175, 301, 235, 396, 427, 504, 482, 885, 482)
    l(R, 12, 121, 127, 461, 127, 592, 204, 680, 376, 778, 461, 884, 465)
    dash(461, 128, 461, 466, U, 6)
    save('transition-demographique', 'Une transition démographique simplifiée', 'baisse de la mortalité:La courbe bleue diminue en premier|baisse de la natalité:La courbe rouge diminue plus tard|fort accroissement naturel:Le grand écart entre les deux taux traduit une croissance rapide', [(347, 328), (634, 287), (461, 282)])
    new()
    for j in range(11):
        w = 64 + j * 29
        box(492 - w, 71 + j * 51, w, 47, B)
        box(509, 71 + j * 51, w + 27, 47, O)
    save('pyramide-ages', 'Lire une pyramide des âges', 'jeunes:Les classes les plus jeunes sont à la base|personnes âgées:Les classes les plus âgées sont au sommet|classe d’âge intermédiaire:La longueur de chaque barre représente un effectif dans un des deux groupes', [(348, 553), (498, 118), (614, 341)])
    new()
    field()
    block(111, 303, 167, 174)
    box(159, 178, 66, 21, W)
    box(180, 156, 21, 65, W)
    house(757, 278, 1.42)
    road([148, 600, 751, 569, 757, 281], 33, H)
    for x in [164, 288, 423]:
        house(x, 583, 0.81)
    save('inegalites-soins', 'Des distances inégales pour accéder aux soins', 'centre de soins:Le bâtiment à la croix offre des services de santé|village:Ce groupe de maisons rassemble plusieurs familles|maison éloignée:La distance complique les déplacements vers le centre', [(197, 237), (302, 522), (755, 232)])
    panels()
    sun(169, 342, 83)
    for x, y in [(463, 354), (554, 362), (510, 271)]:
        p(K, x - 65, y + 57, x - 33, y - 46, x + 24, y - 62, x + 58, y + 54)
    l(A, 16, 832, 300, 832, 518)
    for t in range(3):
        l(B, 22, 832, 304, 832 + 118 * cos(t * 2 * pi / 3), 304 + 118 * sin(t * 2 * pi / 3))
    e(832, 303, 24, A)
    save('ressources-energie', 'Ressources renouvelables et fossiles', 'rayonnement solaire:Cette ressource est renouvelable à l’échelle humaine|charbon:Ce combustible fossile se forme sur des millions d’années|vent:Cette ressource renouvelable fait tourner les pales')
    new()
    field()
    box(0, 349, 508, 351, Y, None)
    for x in range(43, 495, 52):
        l(T, 13, x, 365, x, 685)
    for x in [625, 876]:
        animal(x, 475, 0.71, W)
    house(530, 329, 1.26)
    save('systemes-agricoles', 'Deux modes de mise en valeur agricole', 'culture intensive:Dans cet exemple les intrants et le travail sont importants par hectare|élevage extensif:Dans cet exemple peu d’animaux occupent une vaste prairie|ferme:Les bâtiments servent à organiser la production', [(230, 487), (746, 476), (529, 274)])
    new('#203247')
    box(0, 202, 1000, 375, S, None)
    box(0, 577, 1000, 123, G, None)
    sun(121, 113, 60)
    arrow(194, 164, 407, 559, Y, 16)
    arrow(491, 554, 591, 249, R, 16)
    arrow(641, 236, 837, 547, O, 16)
    arrow(667, 186, 754, 43, R, 13)
    for x in range(463, 789, 42):
        e(x, 213, 11, W)
    save('effet-serre', 'Le principe de l’effet de serre', 'rayonnement solaire:Une partie de l’énergie solaire atteint la surface|infrarouge terrestre:La surface réchauffée émet un rayonnement infrarouge|rayonnement vers le sol:Les gaz à effet de serre émettent aussi vers la surface|rayonnement vers l’espace:Une partie de l’énergie quitte le système terrestre', [(296, 337), (542, 403), (743, 391), (708, 115)])
    new()
    hill(199, 526, 2.1)
    box(0, 526, 1000, 174, L, None)
    p(T, 114, 319, 236, 303, 418, 482, 605, 571, 300, 558, 186, 442)
    for x in [653, 804]:
        house(x, 554, 1.2)
    box(517, 386, 41, 194, A)
    save('risque-glissement', 'Un glissement de terrain près d’un village', 'aléa:Une masse de terre peut se déplacer sur la pente|enjeux:Habitants et bâtiments peuvent subir des dommages|protection:Un ouvrage cherche à limiter les dommages', [(304, 452), (732, 502), (536, 466, 4)])
    n = 16
    m = 'anglais'

    def en(id, t, labels, pts=None):
        save(id, t, '|'.join((a + ':En français, on dit « ' + b + ' »' for a, b in (q.split('/') for q in labels.split('|')))), pts)
    new()
    person(500, 637, 3.04, B)
    e(557, 551, 24, A)
    e(444, 551, 24, A)
    en('body', 'Parts of the body', 'head/la tête|shoulder/l’épaule|hand/la main|knee/le genou|foot/le pied', [(496, 151), (433, 245, 4), (622, 404, 4), (556, 550, 3), (437, 625, 4)])
    new()
    e(270, 330, 55, F, 75)
    e(731, 330, 55, F, 75)
    e(500, 342, 224, F, 263)
    p(D, 284, 261, 283, 150, 426, 61, 650, 91, 723, 149, 724, 268, 621, 169, 490, 229, 504, 188)
    for x in [414, 589]:
        e(x, 308, 46, W, 26)
        e(x, 308, 18, B)
    l(T, 9, 500, 326, 478, 398, 521, 398)
    arc(499, 432, 102, 7, 172, R, 14, 65)
    en('face', 'My face', 'hair/les cheveux|eye/un œil|ear/une oreille|nose/le nez|mouth/la bouche', [(490, 146), (411, 310, 4), (747, 340, 4), (502, 387, 4), (497, 486, 5)])

    def bed(x, y):
        box(x, y, 287, 74, W, K, 19)
        box(x + 79, y, 211, 74, B, K, 15)
        for i in [x, x + 276]:
            box(i, y - 33, 15, 144, T)

    def cooker(x, y):
        box(x, y, 144, 167, V)
        box(x + 21, y + 59, 101, 81, K)
        for i in [29, 71, 113]:
            e(x + i, y + 28, 9, R)

    def chair(x, y):
        box(x, y - 79, 23, 180, T)
        box(x, y, 98, 21, T)
        box(x + 78, y, 20, 99, T)
    new()
    box(86, 151, 832, 479, H)
    p(T, 45, 158, 500, 23, 955, 158)
    l(K, 12, 499, 155, 499, 629)
    l(K, 12, 87, 391, 918, 391)
    bed(151, 278)
    cooker(185, 454)
    box(565, 263, 280, 90, S, K, 38)
    l(B, 11, 571, 251, 571, 202, 621, 202, 621, 240)
    box(571, 504, 288, 113, G, K, 31)
    box(627, 441, 181, 104, L, K, 24)
    en('home', 'Rooms in the house', 'bedroom/la chambre|kitchen/la cuisine|bathroom/la salle de bains|living room/le salon', [(291, 281, 9), (290, 503, 9), (695, 280, 9), (712, 514, 9)])
    new(H)
    bed(58, 451)
    box(646, 91, 296, 473, T)
    l(D, 8, 796, 91, 796, 560)
    e(756, 319, 11, Y)
    e(835, 319, 11, Y)
    box(374, 344, 230, 31, T)
    for x in [384, 570]:
        box(x, 373, 22, 183, T)
    chair(465, 460)
    l(K, 10, 419, 331, 419, 224)
    p(Y, 377, 266, 399, 192, 437, 192, 462, 266)
    en('bedroom', 'In my bedroom', 'bed/un lit|desk/un bureau|wardrobe/une armoire|lamp/une lampe|chair/une chaise', [(198, 484), (525, 359, 4), (781, 233, 10), (419, 233, 5), (497, 462)])
    new(H)
    box(59, 73, 520, 287, U, T, 12)
    box(680, 81, 232, 272, S)
    l(W, 13, 794, 80, 794, 350)
    l(W, 13, 681, 223, 910, 223)
    for x in [75, 417, 745]:
        chair(x + 63, 514)
        box(x, 463, 182, 27, T)
        l(T, 17, x + 11, 484, x + 11, 601)
        l(T, 17, x + 167, 484, x + 167, 601)
    en('classroom', 'In the classroom', 'board/le tableau|window/la fenêtre|desk/le pupitre|chair/la chaise', [(322, 212, 11), (794, 211, 10), (117, 471, 4), (514, 550, 4)])
    new()
    box(124, 114, 535, 89, Y)
    p(H, 658, 114, 756, 158, 658, 203)
    p(K, 715, 142, 756, 158, 715, 175)
    box(91, 114, 54, 89, M)
    box(91, 309, 801, 118, S)
    for a in range(25):
        l(K, 5, 120 + a * 31, 310, 120 + a * 31, 353 if a % 5 else 384)
    box(356, 505, 256, 118, M, K, 24)
    box(356, 505, 86, 118, C, K, 22)
    en('pencil-case', 'In my pencil case', 'pencil/un crayon|ruler/une règle|rubber/une gomme', [(414, 157), (486, 365), (481, 565)])
    new()
    l(K, 8, 299, 236, 707, 236)
    l(K, 8, 504, 236, 504, 331, 249, 331, 249, 397)
    l(K, 8, 504, 331, 759, 331, 759, 397)
    for x, y, c, b in [(298, 235, R, 1), (704, 235, C, 0), (248, 615, G, 0), (759, 615, O, 1)]:
        person(x, y, 1.07, c, b)
    en('family', 'Family tree — parents and children', 'mother/la mère|father/le père|daughter/la fille|son/le fils', [(296, 137), (703, 135), (761, 515), (246, 518)])
    panels()
    p(B, 54, 265, 131, 197, 210, 197, 288, 264, 254, 331, 225, 314, 225, 503, 113, 503, 113, 314, 83, 331)
    arc(169, 196, 37, 0, 180, K, 7)
    p(C, 397, 176, 603, 176, 624, 534, 536, 534, 503, 308, 467, 534, 381, 534)
    l(K, 9, 398, 225, 600, 225)
    for y in [209, 376]:
        p(T, 713, y, 805, y, 841, y + 55, 929, y + 77, 951, y + 134, 713, y + 134)
        l(W, 11, 718, y + 114, 943, y + 114)
    en('clothes', 'Getting dressed', 'T-shirt/un tee-shirt|trousers/un pantalon|shoes/des chaussures')
    panels()
    e(138, 354, 87, R, 108)
    e(202, 354, 87, R, 108)
    l(T, 10, 172, 278, 190, 199)
    leaf(231, 213, 0.62)
    e(503, 349, 140, T, 84)
    for x in [449, 520, 584]:
        l(H, 15, x - 33, 366, x, 302)
    p(Y, 709, 328, 895, 211, 954, 332, 954, 459, 709, 459)
    l(K, 5, 709, 328, 954, 332)
    for x, y in [(752, 399), (879, 365), (919, 425)]:
        e(x, y, 17, O)
    en('food', 'At the grocery shop', 'apple/une pomme|bread/du pain|cheese/du fromage')
    panels()
    cup(172, 174, 157, 327, W, 0.8)
    e(500, 343, 133, W, 109)
    e(497, 340, 61, Y)
    box(739, 303, 185, 173, T, K, 16)
    e(830, 283, 119, T, 74)
    box(756, 287, 147, 163, H, None)
    en('breakfast', 'Breakfast time', 'milk/du lait|egg/un œuf|toast/du pain grillé')
    panels()
    for x, c in zip(X, [T, O, W]):
        if x == 830:
            for a in [-49, 49]:
                e(x + a, 228, 38, W, 143)
                e(x + a, 219, 16, M, 84)
        elif x == 500:
            for a in [-1, 1]:
                p(O, x + a * 103, 311, x + a * 112, 172, x + a * 22, 261)
        else:
            for a in [-1, 1]:
                e(x + a * 106, 344, 38, D, 106)
        e(x, 354, 105, c, 111)
        for a in [-45, 45]:
            e(x + a, 328, 11, K)
        e(x, 387, 17, K, 11)
        if x == 500:
            for a in [-1, 1]:
                for i in range(3):
                    l(K, 4, x + a * 27, 388 + i * 9, x + a * 138, 366 + i * 33)
    en('pets', 'My pets', 'dog/un chien|cat/un chat|rabbit/un lapin')
    panels()
    house(169, 456, 2.52)
    dial(169, 301, 37, 9)
    box(391, 221, 218, 238, W)
    l(R, 28, 500, 242, 500, 353)
    l(R, 28, 447, 294, 554, 294)
    box(461, 371, 81, 88, S)
    box(722, 184, 212, 281, A, K, 34)
    box(747, 226, 162, 94, S)
    for x in [765, 888]:
        e(x, 387, 21, Y)
        l(K, 13, x, 459, x, 539)
    for y in [476, 511]:
        l(T, 9, 737, y, 922, y)
    en('town', 'Places in town', 'school/une école|hospital/un hôpital|train station/une gare')

    def bike(x, y):
        for a in [-81, 81]:
            e(x + a, y, 56, None)
            l(B, 11, x + a, y, x + 42, y - 98)
        l(B, 12, x - 81, y, x, y, x - 49, y - 95)
        l(K, 10, x - 81, y - 97, x - 28, y - 97)
        l(K, 10, x + 44, y - 94, x + 72, y - 128, x + 32, y - 128)
    panels()
    box(47, 234, 254, 167, Y, K, 22)
    for x in [63, 125, 186, 242]:
        box(x, 259, 46, 57, S)
    for x in [96, 246]:
        e(x, 402, 30, K)
    box(384, 261, 228, 145, C, K, 24)
    box(419, 282, 153, 66, S)
    l(K, 11, 362, 446, 639, 446)
    for x in [437, 563]:
        e(x, 411, 32, A)
    l(K, 8, 459, 260, 501, 213, 544, 260)
    l(K, 6, 368, 208, 631, 208)
    bike(830, 398)
    en('transport', 'Ways to travel', 'bus/un bus|train/un train|bike/un vélo')

    def cloud(x, y):
        for a, b in [(-66, 15), (0, -26), (63, 15)]:
            e(x + a, y + b, 65, W)
        box(x - 76, y, 149, 70, W, None)
    panels()
    sun(168, 342, 83)
    cloud(501, 351)
    cloud(828, 261)
    for x in [739, 797, 855, 917]:
        l(B, 12, x, 374, x - 23, 465)
    en('weather', 'What is the weather like?', 'sunny/ensoleillé|cloudy/nuageux|rainy/pluvieux')
    panels()
    for x in X:
        if x == 500:
            e(x, 279, 67, R)
        box(x - 92, 312, 184, 77, T)
        for a in [-84, 64]:
            box(x + a, 379, 24, 142, T)
    e(168, 453, 53, R)
    e(829, 247, 64, R)
    en('prepositions', 'Where is the red ball?', 'under/sous|behind/derrière|on/sur', [(168, 451), (500, 276), (829, 244)])
    panels()
    bed(25, 426)
    e(107, 380, 46, F)
    sun(234, 177, 38)
    l(T, 19, 136, 380, 171, 332)
    person(497, 483, 1.36, G)
    box(370, 399, 258, 64, T)
    e(495, 390, 73, W, 19)
    l(K, 7, 541, 373, 509, 291)
    e(515, 300, 17, O)
    bed(688, 429)
    e(761, 388, 41, F)
    e(859, 181, 50, Y)
    e(880, 159, 44, '#e8f1df', o=None)
    en('routines', 'My daily routine', 'wake up/se réveiller|eat/manger|sleep/dormir', [(120, 381), (502, 336), (794, 394)])
    panels()
    for i, x in enumerate(X):
        e(x, 352, 128, Y)
        for a in [-45, 45]:
            e(x + a, 322, 11, K)
        if i == 0:
            arc(x, 360, 68, 0, 180, K, 9)
        if i == 1:
            arc(x, 446, 61, 180, 360, K, 9)
            e(x + 54, 371, 10, B, 23)
        if i == 2:
            l(K, 12, x - 82, 278, x - 31, 302)
            l(K, 12, x + 82, 278, x + 31, 302)
            l(K, 10, x - 51, 411, x + 51, 411)
    en('feelings', 'How do you feel?', 'happy/heureux|sad/triste|angry/en colère')
    panels()
    box(20, 375, 299, 175, B, None)
    e(246, 342, 36, F)
    l(T, 21, 65, 363, 143, 272, 195, 359)
    e(455, 221, 37, F)
    l(B, 46, 465, 256, 517, 366)
    l(K, 17, 517, 360, 439, 436, 375, 382)
    l(K, 17, 508, 364, 581, 401, 615, 516)
    l(R, 18, 407, 292, 469, 272, 537, 320, 594, 261)
    bike(831, 417)
    e(800, 188, 39, F)
    l(R, 44, 804, 226, 782, 313)
    l(K, 16, 781, 308, 844, 342, 823, 401)
    l(T, 13, 807, 230, 894, 295)
    en('sports', 'Sports and activities', 'swimming/la natation|running/la course à pied|cycling/le cyclisme')
    new(S)
    box(0, 480, 1000, 220, B, None)
    box(94, 147, 151, 334, H)
    p(K, 86, 148, 171, 37, 254, 148)
    dial(169, 228, 63, 3)
    for x in [421, 794]:
        box(x, 233, 118, 285, H)
        p(C, x - 13, 241, x + 58, 119, x + 131, 241)
    l(K, 17, 464, 268, 858, 268)
    l(K, 22, 346, 430, 987, 430)
    arc(660, 280, 143, 0, 180, B, 14, 102)
    en('london', 'London landmarks', 'Elizabeth Tower/la tour qui abrite Big Ben|Tower Bridge/le célèbre pont à deux tours|Thames/la Tamise', [(172, 248), (673, 305, 11), (483, 592, 9)])
    new(S)
    p(G, 440, 48, 589, 38, 528, 108, 635, 108, 612, 168, 569, 197, 603, 215, 567, 221, 621, 247, 541, 292, 495, 282, 443, 297, 469, 221, 406, 268, 436, 191, 376, 218, 413, 157, 383, 127, 431, 114, 409, 83)
    p(Y, 541, 292, 621, 247, 649, 327, 707, 375, 666, 389, 710, 423, 684, 467, 774, 456, 790, 489, 742, 528, 697, 536, 784, 552, 745, 588, 597, 586, 538, 606, 491, 587, 437, 624, 359, 656, 430, 589, 544, 542, 566, 488, 523, 404, 562, 393, 524, 334)
    p(R, 523, 404, 566, 488, 544, 542, 462, 538, 421, 510, 490, 470, 423, 450, 484, 429, 449, 396)
    p('#d8d2ba', 132, 555, 173, 513, 112, 476, 184, 462, 138, 402, 191, 385, 146, 338, 227, 332, 200, 295, 281, 240, 356, 280, 369, 349, 337, 407, 340, 468, 237, 507)
    p(O, 231, 336, 291, 297, 276, 271, 347, 260, 365, 301, 341, 317, 369, 349, 341, 379, 282, 351, 258, 370)
    en('uk', 'The four countries of the UK', 'Scotland/l’Écosse|England/l’Angleterre|Wales/le pays de Galles|Northern Ireland/l’Irlande du Nord', [(503, 151), (636, 466), (517, 483, 3), (313, 319, 3.8)])
    panels()
    fish(164, 341, 1.2)
    e(497, 362, 82, O, 65)
    e(561, 292, 47, O)
    p(Y, 605, 275, 644, 299, 605, 308)
    e(569, 282, 6, K)
    e(470, 360, 48, T, 35)
    butterfly(832, 352)
    en('wildlife', 'Small animals', 'fish/un poisson|bird/un oiseau|butterfly/un papillon')
    panels()
    e(162, 368, 99, O)
    leaf(188, 241, 0.66)
    arc(449, 311, 148, 1, 122, Y, 54)
    e(829, 367, 104, G, 134)
    for i in [-1, 0, 1]:
        e(829, 361, 37 + i * 22, None, 127, U)
    en('fruit', 'Fruit at the market', 'orange/une orange|banana/une banane|watermelon/une pastèque')
    panels()
    p(O, 97, 253, 246, 253, 160, 511)
    for a in [-68, 0, 68]:
        l(U, 19, 170, 258, 170 + a, 151)
    e(501, 354, 106, R)
    for j in range(5):
        l(G, 14, 502, 272, 502 + 61 * cos(j * pi * 0.4), 272 + 45 * sin(j * pi * 0.4))
    box(778, 160, 101, 381, G, K, 50)
    for y in range(214, 502, 53):
        e(802, y, 6, U)
    en('vegetables', 'Vegetables', 'carrot/une carotte|tomato/une tomate|cucumber/un concombre')
    panels()
    for x, c in zip(X, [R, B, Y]):
        e(x, 350, 119, c)
    en('colours', 'Primary colours in painting', 'red/rouge|blue/bleu|yellow/jaune')
    panels()
    e(169, 350, 121, S)
    box(392, 242, 216, 216, S)
    p(S, 829, 207, 695, 462, 965, 462)
    en('shapes', 'Basic shapes', 'circle/un cercle|square/un carré|triangle/un triangle')
    new()
    e(491, 359, 246, W)
    e(491, 359, 176, None, o=A)
    for x in [108, 154, 200]:
        l(K, 15, x, 119, x, 286)
    l(K, 16, 108, 282, 199, 282)
    l(K, 21, 154, 283, 154, 599)
    e(861, 226, 67, A, 110)
    l(A, 25, 861, 325, 861, 602)
    en('table', 'At the table', 'fork/une fourchette|plate/une assiette|spoon/une cuillère', [(149, 257), (512, 343, 13), (858, 223)])
    panels()
    hill(173, 454, 1.08)
    tree(499, 509, 3.13)
    l(B, 64, 808, 163, 919, 249, 761, 411, 881, 527)
    en('nature', 'In the countryside', 'mountain/une montagne|tree/un arbre|river/une rivière')
    panels()
    sun(172, 317, 64)
    box(19, 324, 303, 118, G, None)
    sun(494, 215, 88)
    box(349, 462, 302, 63, G, None)
    box(678, 47, 303, 601, K, None, 33)
    e(827, 286, 80, W)
    e(865, 249, 73, K, o=None)
    for x, y in [(768, 167), (897, 408), (815, 477)]:
        e(x, y, 7, Y)
    en('day', 'Times of day', 'sunrise/le lever du soleil|noon/midi|night/la nuit', [(164, 302), (499, 212), (835, 328)])
    panels()
    for x, a in zip(X, [3, 6, 9]):
        dial(x, 345, 127, a)
    en('time', 'Telling the time', 'three o’clock/trois heures|six o’clock/six heures|nine o’clock/neuf heures')
    panels()
    for x, a in zip(X, [-1, 0, 1]):
        arrow(x - 104 * a, 353 + 103 * (not a), x + 104 * a, 353 - 103 * (not a), B, 21)
    en('directions', 'Giving directions', 'left/à gauche|straight ahead/tout droit|right/à droite')
    n = 14
    m = 'histoire'
    new(S)
    p('#eac578', 119, 318, 177, 242, 300, 234, 374, 267, 468, 257, 481, 345, 535, 376, 621, 353, 577, 415, 517, 451, 536, 525, 464, 629, 403, 650, 363, 552, 330, 444, 278, 409, 173, 413)
    p(L, 192, 226, 194, 163, 264, 156, 306, 95, 394, 48, 428, 75, 382, 156, 446, 187, 426, 236, 362, 202, 330, 235, 291, 186, 225, 222)
    p('#6faf83', 385, 144, 461, 72, 684, 42, 899, 105, 954, 198, 885, 185, 842, 317, 782, 354, 817, 441, 746, 361, 721, 303, 662, 378, 615, 284, 545, 277, 566, 313, 509, 341, 468, 258, 423, 241, 439, 180)
    arrow(437, 461, 451, 233, R, 11)
    arrow(449, 224, 309, 146, R, 10)
    arrow(469, 211, 749, 181, R, 11)
    save('peuplements-anciens', 'Premières migrations hors d’Afrique', 'Afrique:Les plus anciennes traces connues du genre Homo proviennent de ce continent|Europe:Cette partie occidentale de l’Eurasie est peuplée par étapes|Asie:Des groupes humains atteignent très tôt ce continent. Les flèches résument des directions générales', [(332, 359), (331, 144), (674, 184, 9)])
    n = 15
    m = 'sciences'
    new()
    l(K, 9, 142, 145, 828, 145, 828, 540, 142, 540, 142, 145)
    box(89, 238, 106, 210, Y)
    box(126, 216, 32, 28, A)
    e(827, 337, 79, W)
    l(K, 8, 776, 284, 878, 393)
    l(K, 8, 776, 393, 878, 284)
    box(293, 101, 171, 89, V)
    l(R, 12, 578, 148, 578, 538)
    for y in [145, 540]:
        dot(578, y)
    save('lampe-court-circuitee', 'Reconnaître une lampe court-circuitée', 'lampe contournée:Ses deux bornes sont au même potentiel. Elle reste éteinte|branche de dérivation:Le trajet rouge contourne la lampe|résistance en série:Elle limite le courant dans ce modèle théorique', [(826, 336), (578, 344), (376, 143, 5)])
    new('#23364a')
    e(92, 344, 41, Y)
    for x in [295, 497, 715]:
        box(x, 103, 24, 222, W)
        box(x, 362, 24, 231, W)
    arrow(114, 344, 877, 344, Y, 8)
    box(885, 112, 34, 488, A)
    e(885, 345, 16, W)
    save('rayon-ouvertures', 'La propagation rectiligne de la lumière', 'source lumineuse:Elle émet de la lumière|ouverture centrale:La lumière passe si les ouvertures sont alignées dans un milieu homogène|écran:Une tache lumineuse apparaît sur celui-ci', [(92, 344, 4), (507, 343, 4), (894, 343, 4)])
    m = 'histoire'
    panels()
    for x in [97, 237]:
        box(x, 325, 20, 167, Y)
    p(R, 58, 354, 67, 182, 117, 251, 168, 132, 215, 251, 278, 182, 285, 354)
    box(62, 342, 216, 47, Y)
    for x in [103, 171, 239]:
        e(x, 325, 18, S)
    box(397, 194, 211, 291, H, K, 17)
    for y in [231, 263, 295, 327]:
        l(D, 6, 433, y, 568, y)
    e(505, 417, 44, R)
    columns(719, 436, 222, 141, 5)
    l(D, 14, 829, 234, 829, 141)
    l(D, 14, 786, 181, 872, 181)
    save('empire-carolingien', 'Gouverner l’Empire carolingien', 'couronne impériale:Charlemagne est couronné empereur à Rome en 800|acte écrit:Les décisions impériales sont notamment diffusées par écrit|église:Le pouvoir de Charlemagne s’appuie sur l’Église')
    new()
    box(50, 90, 397, 506, L, K, 90)
    box(551, 90, 397, 506, L, K, 90)
    for x in [84, 585]:
        p(Y, x, 212, x + 113, 142, x + 192, 249, x + 148, 351, x + 11, 335)
        p(B, x + 192, 251, x + 292, 238, x + 267, 462, x + 151, 356)
        house(x + 226, 350, 0.63)
    p(B, 585, 212, 698, 142, 777, 249, 733, 351, 596, 335)
    arrow(443, 359, 554, 359)
    save('extension-domaine-royal', 'Le principe de l’agrandissement du domaine royal', 'domaine initial:Le bleu montre les terres contrôlées directement par le roi|territoire acquis:Le fief jaune passe sous contrôle royal dans la seconde vue|domaine agrandi:La surface bleue augmente. Ce modèle est fictif et ne reproduit pas de frontières historiques', [(306, 355), (166, 254), (739, 286, 9)])
    m = 'geographie'
    panels()
    cup(171, 201, 146, 295, B, 0.7)
    box(383, 352, 231, 124, A)
    e(498, 350, 112, B, 36)
    l(T, 14, 399, 345, 399, 175, 596, 175, 596, 345)
    l(D, 7, 490, 175, 490, 318)
    box(746, 180, 51, 294, A)
    box(750, 181, 168, 44, A)
    box(878, 212, 43, 56, A)
    for y in [305, 370, 435]:
        e(897, y, 13, B, 24)
    box(85, 177, 174, 40, T)
    save('acces-eau-potable', 'Accéder à l’eau potable', 'eau stockée:L’eau doit être conservée dans un récipient propre et couvert|puits:Une source souterraine peut nécessiter un traitement et un contrôle|robinet:Une distribution à domicile évite les trajets de collecte', [(168, 369), (494, 365), (807, 208)])
    for numero, fiches in lots.items():
        (sortie / f'lot{numero:03}.json').write_text(json.dumps(fiches, ensure_ascii=False, indent=2), encoding='utf8')
