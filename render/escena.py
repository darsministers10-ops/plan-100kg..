# Escena de INVER FILIP para Blender (bpy 4.2): un invernadero tipo Almería de raspa y amagado
# que se monta por etapas en una finca rodeada del mar de plástico, renderizado con Cycles.
#
# Uso:
#   python escena.py --out carpeta [--frames 0-149 | 0,40,80] [--res 1600x900] [--samples 32]
#   móvil: --res 648x1152 --portrait
# El fotograma f marca a la vez la cámara, la hora del sol y el avance de cada etapa.
import bpy, math, random, sys, os, time, json, argparse
import addon_utils
import numpy as np
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--frames', default='0-149')
ap.add_argument('--res', default='1600x900')
ap.add_argument('--samples', type=int, default=32)
ap.add_argument('--font', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bigshoulders900.ttf'))
ap.add_argument('--skip-existing', action='store_true')
ap.add_argument('--meta-only', action='store_true')
ap.add_argument('--portrait', action='store_true', help='encuadre vertical para móvil: mismo ancho de campo, invernadero en la mitad de arriba')
ap.add_argument('--sun', type=float, default=2.5)
ap.add_argument('--sky', type=float, default=.4)
ap.add_argument('--haze', type=float, default=.8)
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])

def parse_frames(s):
    out = []
    for part in s.split(','):
        if '-' in part:
            a, b = part.split('-'); out += list(range(int(a), int(b) + 1))
        else:
            out.append(int(part))
    return out

N = 150
CUT = 124  # a partir de aquí, plano aéreo (corte con fundido en la web)
rnd = random.Random(7)
clamp = lambda x, a=0., b=1.: min(b, max(a, x))
lerp = lambda a, b, t: a + (b - a) * t
ease = lambda t: t * t * (3 - 2 * t)
def stagger(p, d, w=.35): return clamp((p - d * (1 - w)) / w)
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c)

bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('cycles', default_set=True)
sc = bpy.context.scene
COL = sc.collection

# ---------------------------------------------------------------- materiales
def nodes_of(m):
    m.use_nodes = True
    return m.node_tree.nodes, m.node_tree.links

def principled(name, color, rough=.5, metal=0.):
    m = bpy.data.materials.new(name); nd, ln = nodes_of(m)
    p = nd['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    return m

def node(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        setattr(n, k, v)
    return n

def math_n(nt, op, a, b=None, clamp_=False):
    n = nt.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp_
    for i, v in enumerate([a, b]):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]

def objco(nt):
    return nt.nodes.new('ShaderNodeTexCoord').outputs['Object']

def world_pos(nt):
    g = nt.nodes.new('ShaderNodeNewGeometry')
    s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'], s.inputs[0])
    return s.outputs

def pillow(nt, step=.5):
    # almohadillado del plástico entre las dos mallas de alambre: sin(pi u) * sin(pi v)
    x, y, _ = world_pos(nt)
    def wave(c):
        f = math_n(nt, 'FRACT', math_n(nt, 'DIVIDE', c, step))
        return math_n(nt, 'SINE', math_n(nt, 'MULTIPLY', f, math.pi))
    return math_n(nt, 'MULTIPLY', wave(x), wave(y))

def galv():
    m = principled('acero', srgb('#b9c0c4'), .32, 1.)
    nt = m.node_tree; p = nt.nodes['Principled BSDF']
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 60; nt.links.new(objco(nt), nz.inputs['Vector'])
    mr = node(nt, 'ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .22; mr.inputs['To Max'].default_value = .5
    nt.links.new(nz.outputs['Fac'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], p.inputs['Roughness'])
    return m

def film_mat(name, tint='#f3f4f0', clear=.3, dirt=.25, step=.5, bump=.35):
    m = bpy.data.materials.new(name); nd, ln = nodes_of(m); nt = m.node_tree
    nd.remove(nd['Principled BSDF']); out = nd['Material Output']
    col = srgb(tint)
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .35; nz.inputs['Detail'].default_value = 6
    ln.new(objco(nt), nz.inputs['Vector'])
    ramp = node(nt, 'ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = .35; ramp.color_ramp.elements[0].color = (*col, 1)
    ramp.color_ramp.elements[1].position = .8; ramp.color_ramp.elements[1].color = (*[c * (1 - dirt) + d * dirt for c, d in zip(col, srgb('#b9a585'))], 1)
    ln.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    tr = node(nt, 'ShaderNodeBsdfTranslucent'); ln.new(ramp.outputs['Color'], tr.inputs['Color'])
    df = node(nt, 'ShaderNodeBsdfDiffuse'); ln.new(ramp.outputs['Color'], df.inputs['Color'])
    tp = node(nt, 'ShaderNodeBsdfTransparent')
    gl = node(nt, 'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .18
    m1 = node(nt, 'ShaderNodeMixShader'); m1.inputs[0].default_value = .5
    ln.new(tp.outputs[0], m1.inputs[1]); ln.new(tr.outputs[0], m1.inputs[2])
    m2 = node(nt, 'ShaderNodeMixShader'); m2.inputs[0].default_value = 1 - clear
    ln.new(tp.outputs[0], m2.inputs[1]); ln.new(m1.outputs[0], m2.inputs[2])
    m3 = node(nt, 'ShaderNodeMixShader'); m3.inputs[0].default_value = .34
    ln.new(m2.outputs[0], m3.inputs[1]); ln.new(df.outputs[0], m3.inputs[2])
    lw = node(nt, 'ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = .35
    m4 = node(nt, 'ShaderNodeMixShader')
    ln.new(lw.outputs['Fresnel'], m4.inputs[0]); ln.new(m3.outputs[0], m4.inputs[1]); ln.new(gl.outputs[0], m4.inputs[2])
    if bump:
        h = pillow(nt, step)
        wr = node(nt, 'ShaderNodeTexNoise'); wr.inputs['Scale'].default_value = 9; wr.inputs['Detail'].default_value = 3
        ln.new(objco(nt), wr.inputs['Vector'])
        hh = math_n(nt, 'ADD', h, math_n(nt, 'MULTIPLY', wr.outputs['Fac'], .35))
        bp = node(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
        ln.new(hh, bp.inputs['Height'])
        for s in (tr, df, gl):
            ln.new(bp.outputs['Normal'], s.inputs['Normal'])
    ln.new(m4.outputs[0], out.inputs['Surface'])
    return m

def ground_mat(name, a='#c9b08a', b='#a88a66', scale=.08, bump=.4):
    m = principled(name, srgb(a), .95); nt = m.node_tree; p = nt.nodes['Principled BSDF']
    co = objco(nt)
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 8
    nt.links.new(co, nz.inputs['Vector'])
    ramp = node(nt, 'ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*srgb(a), 1); ramp.color_ramp.elements[1].color = (*srgb(b), 1)
    ramp.color_ramp.elements[0].position = .3; ramp.color_ramp.elements[1].position = .75
    nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], p.inputs['Base Color'])
    vo = node(nt, 'ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 14; nt.links.new(co, vo.inputs['Vector'])
    fine = node(nt, 'ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = 60; fine.inputs['Detail'].default_value = 4
    nt.links.new(co, fine.inputs['Vector'])
    hh = math_n(nt, 'ADD', math_n(nt, 'MULTIPLY', vo.outputs['Distance'], -1), fine.outputs['Fac'])
    bp = node(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .03
    nt.links.new(hh, bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    return m

def leaf_mat():
    m = bpy.data.materials.new('hoja'); nd, ln = nodes_of(m); nt = m.node_tree
    p = nd['Principled BSDF']; p.inputs['Roughness'].default_value = .55
    oi = node(nt, 'ShaderNodeObjectInfo')
    ramp = node(nt, 'ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*srgb('#2f5a1e'), 1); ramp.color_ramp.elements[1].color = (*srgb('#4d7a2a'), 1)
    ln.new(oi.outputs['Random'], ramp.inputs['Fac']); ln.new(ramp.outputs['Color'], p.inputs['Base Color'])
    tr = node(nt, 'ShaderNodeBsdfTranslucent'); ln.new(ramp.outputs['Color'], tr.inputs['Color'])
    mx = node(nt, 'ShaderNodeMixShader'); mx.inputs[0].default_value = .3
    ln.new(p.outputs[0], mx.inputs[1]); ln.new(tr.outputs[0], mx.inputs[2]); ln.new(mx.outputs[0], nd['Material Output'].inputs['Surface'])
    return m

def sea_mat():
    # bloques lejanos: plástico opaco con la cuadrícula de alambre y el tinte de cada invernadero
    m = principled('mar', (1, 1, 1), .45); nt = m.node_tree; p = nt.nodes['Principled BSDF']
    at1 = node(nt, 'ShaderNodeAttribute'); at1.attribute_name = 'tinte'
    at0 = node(nt, 'ShaderNodeAttribute'); at0.attribute_name = 'tinte0'
    wv = node(nt, 'ShaderNodeValue'); wv.name = 'letras'; wv.outputs[0].default_value = 1.
    at = node(nt, 'ShaderNodeMixRGB'); nt.links.new(wv.outputs[0], at.inputs['Fac'])
    nt.links.new(at0.outputs['Color'], at.inputs['Color1']); nt.links.new(at1.outputs['Color'], at.inputs['Color2'])
    x, y, _ = world_pos(nt)
    def lines(c, step):
        f = math_n(nt, 'FRACT', math_n(nt, 'DIVIDE', c, step))
        return math_n(nt, 'LESS_THAN', math_n(nt, 'ABSOLUTE', math_n(nt, 'SUBTRACT', f, .5)), .06)
    grid = math_n(nt, 'MAXIMUM', lines(x, .5), lines(y, .5))
    dark = node(nt, 'ShaderNodeMixRGB'); dark.blend_type = 'MULTIPLY'
    nt.links.new(grid, dark.inputs['Fac']); nt.links.new(at.outputs['Color'], dark.inputs['Color1']); dark.inputs['Color2'].default_value = (.55, .57, .58, 1)
    nt.links.new(dark.outputs['Color'], p.inputs['Base Color'])
    h = pillow(nt, .5); bp = node(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .02
    nt.links.new(h, bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    return m

def water_mat():
    m = principled('agua', srgb('#163a35'), .04); nt = m.node_tree; p = nt.nodes['Principled BSDF']
    p.inputs['IOR'].default_value = 1.33
    nz = node(nt, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.2; nz.inputs['Detail'].default_value = 5
    nt.links.new(objco(nt), nz.inputs['Vector'])
    bp = node(nt, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .12
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], p.inputs['Normal'])
    return m

MAT = {
    'acero': galv(),
    'film': film_mat('plastico'),
    'pared': film_mat('pared', clear=.24, dirt=.35),
    'ventana': film_mat('ventana', clear=.26),
    'film_vecino': film_mat('plastico_vecino', clear=.1, dirt=.35),
    'malla': principled('malla', srgb('#3d4448'), .8),
    'verde': principled('malla_sombreo', srgb('#1e6b32'), .7),
    'muerto': principled('hormigon', srgb('#a39d93'), .9),
    'suelo': ground_mat('suelo', '#b39a77', '#93785a'),
    'enarenado': ground_mat('enarenado', '#a08f7a', '#7d6d5c', .2, .6),
    'camino': ground_mat('camino', '#c2ad8a', '#a98f6c', .05, .3),
    'estaca': principled('estaca', srgb('#b48a5a'), .8),
    'naranja': principled('cinta', srgb('#ff6a13'), .5),
    'cuerda': principled('cuerda', srgb('#f3f0e6'), .7),
    'negro': principled('tuberia', srgb('#151716'), .45),
    'hoja': leaf_mat(),
    'tallo': principled('tallo', srgb('#5f7f35'), .7),
    'tomate': principled('tomate', srgb('#cf2a12'), .22),
    'rafia': principled('rafia', srgb('#e8e2c8'), .8),
    'mar': sea_mat(),
    'agua': water_mat(),
    'blanco': principled('cal', srgb('#f1eee6'), .85),
    'azul': principled('deposito', srgb('#2f63b8'), .35),
    'madera': principled('pale', srgb('#9a7650'), .85),
    'monte': ground_mat('monte', '#9c8466', '#6f5b47', .002, .2),
    'rollo': principled('rollo', srgb('#eef2ee'), .3),
}
mm = MAT['malla'].node_tree; mp = mm.nodes['Principled BSDF']; mp.inputs['Alpha'].default_value = .55
mv = MAT['verde'].node_tree.nodes['Principled BSDF']; mv.inputs['Alpha'].default_value = .92

# ---------------------------------------------------------------- geometría
def mesh_obj(name, verts, faces, mat=None, smooth=False, coll=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    if mat:
        me.materials.append(mat)
    if smooth:
        me.shade_smooth()
    ob = bpy.data.objects.new(name, me); (coll or COL).objects.link(ob)
    return ob

def cyl_mesh(name, r, h, n=10, mat=None, z0=0.):
    v, f = [], []
    for i in range(n):
        a = 2 * math.pi * i / n
        v += [(r * math.cos(a), r * math.sin(a), z0), (r * math.cos(a), r * math.sin(a), z0 + h)]
    for i in range(n):
        j = (i + 1) % n; f.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    f.append(tuple(2 * i + 1 for i in range(n))); f.append(tuple(2 * i for i in reversed(range(n))))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); me.shade_smooth()
    if mat:
        me.materials.append(mat)
    return me

def box_mesh(name, sx, sy, sz, mat=None, z0=0.):
    v = [(x * sx / 2, y * sy / 2, z0 + z * sz) for z in (0, 1) for y in (-1, 1) for x in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    if mat:
        me.materials.append(mat)
    return me

def inst(me, name, loc, rot=(0, 0, 0), scale=(1, 1, 1), coll=None):
    ob = bpy.data.objects.new(name, me); (coll or COL).objects.link(ob)
    ob.location = loc; ob.rotation_euler = rot; ob.scale = scale
    return ob

def curve_obj(name, polylines, r, mat, coll=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = 0; cu.use_fill_caps = False
    cu.bevel_factor_mapping_start = 'SPLINE'; cu.bevel_factor_mapping_end = 'SPLINE'
    for pts in polylines:
        sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            sp.points[i].co = (p[0], p[1], p[2], 1)
    cu.materials.append(mat)
    ob = bpy.data.objects.new(name, cu); (coll or COL).objects.link(ob)
    return ob

def reveal(ob, t):
    ob.hide_render = t <= 0.002
    ob.data.bevel_factor_end = clamp(t)

def show(ob, t, axis='z', base=None):
    ob.hide_render = t <= 0.002
    s = list(base or (1, 1, 1))
    i = 'xyz'.index(axis) if axis != 'all' else None
    if i is None:
        s = [v * max(t, 1e-3) for v in s]
    else:
        s[i] *= max(t, 1e-3)
    ob.scale = s

# ---------------------------------------------------------------- invernadero tipo Almería
SPAN, BAY = 6., 4.
HR, HV, HB, LEAN = 4.2, 3.0, 2.9, 1.35  # altura de raspa, de amagado, de banda e inclinación del perímetro

def gh_profile(S):
    W = S * SPAN; xs = [-W / 2 - LEAN]; zs = [HB]
    for k in range(2 * S + 1):
        xs.append(-W / 2 + k * SPAN / 2); zs.append(HR if k % 2 else HV)
    xs.append(W / 2 + LEAN); zs.append(HB)
    return xs, zs

def roof_z(xs, zs, x):
    for i in range(len(xs) - 1):
        if xs[i] <= x <= xs[i + 1]:
            t = (x - xs[i]) / (xs[i + 1] - xs[i]); return lerp(zs[i], zs[i + 1], t)
    return zs[0] if x < xs[0] else zs[-1]

def roof_pt(xs, zs, L, x, y):
    z = roof_z(xs, zs, x); h = L / 2
    if abs(y) > h:
        z = lerp(z, HB, clamp((abs(y) - h) / LEAN))
    return z

def greenhouse(cx, cy, S, NB, full=True, tag='gh', crop=True):
    """Devuelve un diccionario de piezas. full=False: invernadero vecino ya terminado y más ligero."""
    W, L = S * SPAN, NB * BAY
    xs, zs = gh_profile(S)
    P = {'W': W, 'L': L, 'cx': cx, 'cy': cy}
    gc = bpy.data.collections.new(tag); COL.children.link(gc)
    o = Vector((cx, cy, 0))
    # muertos y pies derechos perimetrales inclinados, cada 2 m
    per = []
    for i in range(int(L / 2) + 1):
        y = -L / 2 + i * 2
        for s in (-1, 1):
            per.append((Vector((s * W / 2, y, 0)), Vector((s * LEAN, 0, 0)), (s, 0)))
    for i in range(1, int(W / 2)):
        x = -W / 2 + i * 2
        for s in (-1, 1):
            per.append((Vector((x, s * L / 2, 0)), Vector((0, s * LEAN, 0)), (0, s)))
    post_me = cyl_mesh(tag + '_pie', .045, 1., 10, MAT['acero'])
    anc_me = box_mesh(tag + '_muerto', .5, .5, .35, MAT['muerto'], -.15)
    P['per'], P['anc'], guys = [], [], []
    for base, lean, d in per:
        top = base + lean + Vector((0, 0, HB))
        vec = top - base
        ob = inst(post_me, tag + '_p', o + base, vec.to_track_quat('Z', 'Y').to_euler(), (1, 1, vec.length), gc)
        anc = o + base + lean * 2.4
        a = inst(anc_me, tag + '_m', anc, coll=gc)
        P['per'].append((ob, vec.length)); P['anc'].append(a)
        guys.append([o + top, anc + Vector((0, 0, .1))])
    P['guys'] = curve_obj(tag + '_vientos', guys, .004, MAT['acero'], gc)
    # pilares interiores en raspas y amagados, cada 4 m
    ins = []
    for k in range(1, 2 * S):
        x = -W / 2 + k * SPAN / 2; h = HR if k % 2 else HV
        for j in range(1, NB):
            ins.append((x, -L / 2 + j * BAY, h))
    pr = cyl_mesh(tag + '_pr', .04, HR, 10, MAT['acero']); pv = cyl_mesh(tag + '_pv', .04, HV, 10, MAT['acero'])
    P['ins'] = [inst(pr if h == HR else pv, tag + '_pi', o + Vector((x, y, 0)), coll=gc) for x, y, h in ins]
    P['ins_d'] = [(abs(y) / L + (x + W / 2) / W * .3) for x, y, h in ins]
    # malla de alambre: longitudinales y transversales, por encima y por debajo del plástico
    step = .5 if full else 1.
    long_, trans = [], []
    nx = int((W + 2 * LEAN) / step)
    for i in range(nx + 1):
        x = -W / 2 - LEAN + i * step
        pts = [(x, y, roof_pt(xs, zs, L, x, y)) for y in np.linspace(-L / 2 - LEAN, L / 2 + LEAN, 7)]
        long_.append([o + Vector((p[0], p[1], p[2] + .02)) for p in pts])
        if full:
            long_.append([o + Vector((p[0], p[1], p[2] - .02)) for p in pts])
    ny = int((L + 2 * LEAN) / step)
    for j in range(ny + 1):
        y = -L / 2 - LEAN + j * step
        pts = [(x, y, roof_pt(xs, zs, L, x, y)) for x in xs]
        trans.append([o + Vector((p[0], p[1], p[2] + .02)) for p in pts])
        if full:
            trans.append([o + Vector((p[0], p[1], p[2] - .02)) for p in pts])
    cords = []
    for k, x in enumerate(xs[1:-1]):
        cords.append([o + Vector((x, y, roof_pt(xs, zs, L, x, y) + .03)) for y in np.linspace(-L / 2 - LEAN, L / 2 + LEAN, 9)])
    P['wl'] = curve_obj(tag + '_al_long', long_, .0016, MAT['acero'], gc)
    P['wt'] = curve_obj(tag + '_al_trans', trans, .0016, MAT['acero'], gc)
    P['wc'] = curve_obj(tag + '_cordones', cords, .006, MAT['acero'], gc)
    # plástico de cubierta, una pieza por nave, que se desenrolla desde el frontal sur
    P['film'] = []
    for k in range(S):
        x0 = -W / 2 - (LEAN if k == 0 else 0); x1 = -W / 2 + (k + 1) * SPAN + (LEAN if k == S - 1 else 0)
        xsamp = sorted(set([x for x in xs if x0 - 1e-6 <= x <= x1 + 1e-6] + list(np.linspace(x0, x1, 13))))
        ys = np.linspace(-L / 2 - LEAN, L / 2 + LEAN, int(L / .5) + 7)
        v, f = [], []
        for y in ys:
            for x in xsamp:
                v.append((x, y + L / 2 + LEAN, roof_pt(xs, zs, L, x, y)))
        n = len(xsamp)
        for j in range(len(ys) - 1):
            for i in range(n - 1):
                a = j * n + i; f.append((a, a + 1, a + n + 1, a + n))
        ob = mesh_obj(tag + '_film', v, f, MAT['film'] if full else MAT['film_vecino'], coll=gc); ob.location = o + Vector((0, -L / 2 - LEAN, 0))
        P['film'].append(ob)
    # bandas: paredes de plástico inclinadas y malla antiinsectos en lo alto
    def wall(name, b0, b1, t0, t1, mat, z0=0., z1=1., out=0.):
        off = Vector(((t0 - b0).x, (t0 - b0).y, 0)).normalized() * out
        q = [b0.lerp(t0, z0) + off, b1.lerp(t1, z0) + off, b1.lerp(t1, z1) + off, b0.lerp(t0, z1) + off]
        return mesh_obj(name, [o + p for p in q], [(0, 1, 2, 3)], mat, coll=gc)
    P['walls'], P['nets'] = [], []
    sides = []
    for s in (-1, 1):
        sides.append((Vector((s * W / 2, -L / 2, 0)), Vector((s * W / 2, L / 2, 0)), Vector((s * (W / 2 + LEAN), -L / 2 - LEAN, HB)), Vector((s * (W / 2 + LEAN), L / 2 + LEAN, HB))))
        sides.append((Vector((-W / 2, s * L / 2, 0)), Vector((W / 2, s * L / 2, 0)), Vector((-W / 2 - LEAN, s * (L / 2 + LEAN), HB)), Vector((W / 2 + LEAN, s * (L / 2 + LEAN), HB))))
    for i, (b0, b1, t0, t1) in enumerate(sides):
        front = i == 1  # frontal sur, con la puerta
        if front and full:
            dl, dr = -1.6, 1.6
            for (u0, u1) in ((-W / 2, dl), (dr, W / 2)):
                f0 = (u0 + W / 2) / W; f1 = (u1 + W / 2) / W
                P['walls'].append(wall(tag + '_banda', b0.lerp(b1, f0), b0.lerp(b1, f1), t0.lerp(t1, f0), t1.lerp(t0, 1 - f1), MAT['pared']))
            f0 = (dl + W / 2) / W; f1 = (dr + W / 2) / W
            P['walls'].append(wall(tag + '_dintel', b0.lerp(b1, f0), b0.lerp(b1, f1), t0.lerp(t1, f0), t1.lerp(t0, 1 - f1), MAT['pared'], .82, 1.))
        else:
            P['walls'].append(wall(tag + '_banda', b0, b1, t0, t1, MAT['pared']))
        P['nets'].append(wall(tag + '_malla', b0, b1, t0, t1, MAT['malla'], .62, .86, .05))
    # puerta
    P['door'] = []
    if full:
        y = -L / 2 - LEAN * .82
        dm = cyl_mesh(tag + '_marco', .04, 2.55, 8, MAT['acero'])
        for x in (-1.6, 1.6):
            P['door'].append(inst(dm, tag + '_pu', o + Vector((x, y, 0)), coll=gc))
        P['door'].append(inst(dm, tag + '_pu', o + Vector((-1.6, y, 2.55)), (0, math.pi / 2, 0), (1, 1, 3.2 / 2.55), gc))
    # ventanas cenitales abatibles en cada raspa
    P['win'] = []
    slope = Vector((SPAN / 2, 0, HV - HR)).normalized()
    for k in range(S):
        xr = -W / 2 + k * SPAN + SPAN / 2
        for j in range(int(L / 8)):
            y0 = -L / 2 + 2 + j * 8
            q = [Vector((0, 0, .05)), Vector((0, 4, .05)), slope * 1.1 + Vector((0, 4, .05)), slope * 1.1 + Vector((0, 0, .05))]
            ob = mesh_obj(tag + '_vent', q, [(0, 1, 2, 3)], MAT['ventana'], coll=gc)
            ob.location = o + Vector((xr, y0, HR))
            P['win'].append(ob)
    # interior: enarenado, líneas de goteo, tomateras
    P['floor'] = mesh_obj(tag + '_enarenado', [o + Vector(p) for p in [(-W / 2, -L / 2, .02), (W / 2, -L / 2, .02), (W / 2, L / 2, .02), (-W / 2, L / 2, .02)]], [(0, 1, 2, 3)], MAT['enarenado'], coll=gc)
    rows = []
    for k in range(S):
        c = -W / 2 + k * SPAN + SPAN / 2
        rows += [c - 1.5, c + 1.5]
    P['rows'] = rows
    P['drip'] = curve_obj(tag + '_goteo', [[o + Vector((x, -L / 2 + 1, .04)), o + Vector((x, L / 2 - 1, .04))] for x in rows], .009, MAT['negro'], gc)
    P['plants'], P['fruit'] = [], []
    if crop:
        for x in rows:
            for i in range(int((L - 2) / .5) + 1):
                y = -L / 2 + 1 + i * .5
                v = PLANTS[rnd.randrange(len(PLANTS))]
                rz = rnd.random() * 6.28
                pl = inst(v[0], tag + '_planta', o + Vector((x + (rnd.random() - .5) * .06, y, 0)), (0, 0, rz), coll=gc)
                fr = inst(v[1], tag + '_tomates', o + Vector((x, y, 0)), (0, 0, rz), coll=gc)
                d = (y + L / 2) / L * .7 + rnd.random() * .3
                P['plants'].append((pl, d)); P['fruit'].append((fr, d))
    return P

# tomateras: tres variantes de malla, con tallo, hilo de rafia, hojas compuestas y racimos
def plant_variant(seed):
    r = random.Random(seed)
    v, f = [], []
    def quad(p, a, b):
        i = len(v); v.extend([p, p + a, p + a + b, p + b]); f.append((i, i + 1, i + 2, i + 3))
    def leaflet(p, d, side, ln):
        # folíolo: rombo alargado y algo curvado
        n = Vector((0, 0, 1)); s = d.cross(n).normalized() * side
        i = len(v)
        v.extend([p, p + d * ln * .3 + s * ln * .2 + Vector((0, 0, .02)), p + d * ln * .62 + s * ln * .2 + Vector((0, 0, .015)), p + d * ln,
                  p + d * ln * .62 - s * ln * .2 + Vector((0, 0, .015)), p + d * ln * .3 - s * ln * .2 + Vector((0, 0, .02))])
        f.append((i, i + 1, i + 2, i + 3, i + 4, i + 5))
    H = 1.9 + r.random() * .3
    leaves = []
    nl = 36
    for k in range(nl):
        t = k / (nl - 1); z = .12 + t * (H - .2)
        a = r.random() * 6.28 + k * 2.4
        d = Vector((math.cos(a), math.sin(a), -.2 + r.random() * .4)).normalized()
        ln = (.42 - t * .14) * (.85 + r.random() * .3)
        p = Vector((0, 0, z))
        for j in range(1, 5):
            q = p + d * ln * j / 4.3 + Vector((0, 0, -.03 * j))
            side = Vector((-d.y, d.x, 0)).normalized()
            for sd in (-1, 1):
                dd = (d * .35 + side * sd).normalized(); dd.z -= .25 + r.random() * .2
                leaflet(q, dd.normalized(), 1, ln * (.5 - j * .04))
        leaflet(p + d * ln + Vector((0, 0, -.12)), (d + Vector((0, 0, -.3))).normalized(), 1, ln * .45)
    me = bpy.data.meshes.new('hojas%d' % seed); me.from_pydata(v, [], f); me.update(); me.materials.append(MAT['hoja'])
    # tallo y rafia en la misma malla con otros materiales
    stem = []
    sv, sf = [], []
    for k in range(6):
        a = 2 * math.pi * k / 6
        sv += [(.009 * math.cos(a), .009 * math.sin(a), 0), (.009 * math.cos(a) + .02, .009 * math.sin(a), H)]
    for k in range(6):
        j = (k + 1) % 6; sf.append((2 * k, 2 * j, 2 * j + 1, 2 * k + 1))
    base = len(v)
    me2 = bpy.data.meshes.new('tallo%d' % seed); me2.from_pydata(sv, [], sf); me2.update(); me2.materials.append(MAT['tallo'])
    # racimos de tomates
    tv, tf = [], []
    def sphere(c, rr):
        i0 = len(tv); n = 8
        for a in range(4):
            th = math.pi * (a + .5) / 4
            for b in range(n):
                ph = 2 * math.pi * b / n
                tv.append((c[0] + rr * math.sin(th) * math.cos(ph), c[1] + rr * math.sin(th) * math.sin(ph), c[2] + rr * .9 * math.cos(th)))
        for a in range(3):
            for b in range(n):
                p0 = i0 + a * n + b; p1 = i0 + a * n + (b + 1) % n
                tf.append((p0, p1, p1 + n, p0 + n))
        tf.append(tuple(i0 + b for b in range(n))); tf.append(tuple(i0 + 3 * n + b for b in reversed(range(n))))
    for c in range(3):
        a = r.random() * 6.28; z = .35 + c * .32 + r.random() * .1
        for k in range(4):
            rr = .028 + r.random() * .012
            sphere((math.cos(a) * (.12 + k * .02) + (r.random() - .5) * .05, math.sin(a) * (.12 + k * .02) + (r.random() - .5) * .05, z - k * .035), rr)
    me3 = bpy.data.meshes.new('tomates%d' % seed); me3.from_pydata(tv, [], tf); me3.update(); me3.shade_smooth(); me3.materials.append(MAT['tomate'])
    # junta hojas + tallo + rafia en un objeto
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me)
    bm2 = bmesh.new(); bm2.from_mesh(me2)
    me.materials.append(MAT['tallo']); me.materials.append(MAT['rafia'])
    tmp = bpy.data.meshes.new('tmp'); bm2.to_mesh(tmp)
    for p in tmp.polygons:
        p.material_index = 1
    bm.from_mesh(tmp)
    raf = box_mesh('rafia_tmp', .006, .006, 2.7 - H + H)
    for p in raf.polygons:
        p.material_index = 2
    bm.from_mesh(raf)
    bm.to_mesh(me); bm.free(); bm2.free()
    for p in me.polygons:
        p.use_smooth = False
    return me, me3, H

PLANTS = [plant_variant(s)[:2] for s in (1, 2, 3)]

# ---------------------------------------------------------------- finca, vecinos y mar de plástico
def plane(name, x0, y0, x1, y1, z, mat):
    return mesh_obj(name, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], mat)

ground = plane('suelo', -9000, -9000, 9000, 9000, 0, MAT['suelo'])
plane('parcela', -32, -36, 32, 40, .01, MAT['camino'])

GH = greenhouse(0, 0, 5, 10, True, 'nuestro')
# vecinos terminados, más ligeros
NEIGH = []
for (x, y, s, nb) in [(-62, 6, 4, 12), (60, 4, 4, 11), (-6, 66, 6, 9), (-68, 66, 4, 10), (62, 64, 4, 10), (-66, -60, 4, 9)]:
    NEIGH.append(greenhouse(x, y, s, nb, False, 'vecino', crop=False))

# balsa de riego y cabezal
balsa_c = Vector((44, -16, 0))
for (sx, sy, dx, dy) in [(22, .4, 0, -8), (22, .4, 0, 8), (.4, 16, -11, 0), (.4, 16, 11, 0)]:
    inst(box_mesh('balsa_muro', sx, sy, 1.5, MAT['muerto']), 'balsa', balsa_c + Vector((dx, dy, 0)))
plane('balsa_agua', balsa_c.x - 10.8, balsa_c.y - 7.8, balsa_c.x + 10.8, balsa_c.y + 7.8, 1.15, MAT['agua'])
cab = bpy.data.collections.new('cabezal'); COL.children.link(cab)
cab_o = Vector((24, -30, 0))
CAB = [inst(box_mesh('caseta', 4, 3, 2.6, MAT['blanco']), 'caseta', cab_o, coll=cab),
       inst(box_mesh('caseta_techo', 4.4, 3.4, .14, MAT['muerto'], 2.6), 'techo', cab_o, coll=cab),
       inst(box_mesh('caseta_puerta', 1., .05, 2., MAT['azul']), 'puerta', cab_o + Vector((.6, -1.52, 0)), coll=cab)]
for i in range(3):
    CAB.append(inst(cyl_mesh('deposito', .55, 1.6, 16, MAT['blanco']), 'dep', cab_o + Vector((-3.2, -1 + i * 1.2, 0)), coll=cab))
for i in range(3):
    CAB.append(inst(cyl_mesh('filtro', .22, 1.1, 12, MAT['azul']), 'filtro', cab_o + Vector((3, -1 + i * .6, 0)), coll=cab))
PIPE = curve_obj('tubo_general', [[cab_o + Vector((0, 1.6, .06)), Vector((cab_o.x, -22.5, .06)), Vector((-13.5, -22.5, .06))], [balsa_c + Vector((-11, -6, .06)), cab_o + Vector((3, 0, .06))]], .03, MAT['negro'])
# materiales de obra sobre palés: tubos, alambre y rollos de plástico
pale = box_mesh('pale', 1.2, 1, .14, MAT['madera'])
STOCK = {'tubos': [], 'alambre': [], 'rollos': []}
for i in range(3):
    b = Vector((-24 + i * 1.6, -30, 0))
    inst(pale, 'pale', b)
    tb = cyl_mesh('tubo', .045, 4.5, 8, MAT['acero'])
    for k in range(18):
        STOCK['tubos'].append(inst(tb, 'tubo', b + Vector((-.45 + (k % 6) * .18, 2.2 - 4.5 / 2 + 2.25, .2 + (k // 6) * .09)), (math.pi / 2, 0, 0)))
for i in range(4):
    b = Vector((-18 + (i % 2) * 1.3, -33 - (i // 2) * 1.2, .14))
    STOCK['alambre'].append(inst(cyl_mesh('bobina', .42, .35, 20, MAT['acero']), 'bobina', b))
for i in range(4):
    b = Vector((-12 + i * .55, -31, .14))
    STOCK['rollos'].append(inst(cyl_mesh('rollo', .25, 2.2, 16, MAT['rollo']), 'rollo', b, (math.pi / 2, 0, 0)))
# replanteo: estacas con cinta y cordeles
st_me = box_mesh('estaca', .07, .07, .9, MAT['estaca']); tp_me = box_mesh('cinta', .09, .09, .14, MAT['naranja'], .78)
STAKES = []
W0, L0 = GH['W'], GH['L']
pts = [(x, -L0 / 2) for x in np.arange(-W0 / 2, W0 / 2 + .1, 6)] + [(x, L0 / 2) for x in np.arange(-W0 / 2, W0 / 2 + .1, 6)] + [(-W0 / 2, y) for y in np.arange(-L0 / 2 + 4, L0 / 2, 4)] + [(W0 / 2, y) for y in np.arange(-L0 / 2 + 4, L0 / 2, 4)]
for i, (x, y) in enumerate(pts):
    d = i / len(pts)
    STAKES.append((inst(st_me, 'estaca', (x, y, 0)), inst(tp_me, 'cinta', (x, y, 0)), d))
LINES = curve_obj('cordeles', [[(-W0 / 2, -L0 / 2, .35), (W0 / 2, -L0 / 2, .35), (W0 / 2, L0 / 2, .35), (-W0 / 2, L0 / 2, .35), (-W0 / 2, -L0 / 2, .35)]] +
                  [[(x, -L0 / 2, .3), (x, L0 / 2, .3)] for x in np.arange(-W0 / 2 + 3, W0 / 2, 3)], .012, MAT['naranja'])

# mar de plástico: bloques con cubierta de raspa y amagado en una sola malla, y las letras de INVER FILIP
from PIL import Image, ImageDraw, ImageFont
def word_mask(text, cols, rows):
    font = ImageFont.truetype(A.font, 400)
    bb = font.getbbox(text)
    img = Image.new('L', (bb[2] - bb[0] + 40, bb[3] - bb[1] + 40), 0)
    ImageDraw.Draw(img).text((20 - bb[0], 20 - bb[1]), text, font=font, fill=255)
    img = img.resize((cols, rows), Image.BILINEAR)
    return np.array(img) > 110

def sea():
    V, F, T, T0 = [], [], [], []
    def block(cx, cy, w, l, tint, rot=0., tint0=None):
        span = 6.; ns = max(1, int(w / span)); w = ns * span
        c, s = math.cos(rot), math.sin(rot)
        tr = lambda x, y, z: (cx + x * c - y * s, cy + x * s + y * c, z)
        xs = [-w / 2 + k * span / 2 for k in range(2 * ns + 1)]; zs = [HR if k % 2 else HV for k in range(2 * ns + 1)]
        i0 = len(V)
        for y in (-l / 2, l / 2):
            for x, z in zip(xs, zs):
                V.append(tr(x, y, z))
        n = len(xs)
        for i in range(n - 1):
            F.append((i0 + i, i0 + i + 1, i0 + n + i + 1, i0 + n + i))
        # paredes
        b0 = len(V)
        for (x, y) in ((-w / 2 - .8, -l / 2 - .8), (w / 2 + .8, -l / 2 - .8), (w / 2 + .8, l / 2 + .8), (-w / 2 - .8, l / 2 + .8)):
            V.append(tr(x, y, 0))
        F.append((b0, b0 + 1, i0 + n - 1, i0)); F.append((b0 + 1, b0 + 2, i0 + 2 * n - 1, i0 + n - 1))
        F.append((b0 + 2, b0 + 3, i0 + n, i0 + 2 * n - 1)); F.append((b0 + 3, b0, i0, i0 + n))
        T.extend([tint] * (len(V) - i0)); T0.extend([tint0 or tint] * (len(V) - i0))
    r = random.Random(3); r2 = random.Random(11)
    def tint(r=r):
        q = r.random(); g = .8 + r.random() * .2
        if q < .55: return (g, g, g * (.97 + r.random() * .03))           # plástico blanco
        if q < .78: return (g * .93, g * .89, g * .8)                     # con polvo
        if q < .9: return (g * .74, g * .75, g * .75)                     # gris, más viejo
        if q < .96: return (.97, .97, .96)                                # encalado
        return (g * .36, g * .38, g * .37)                                # malla de sombreo
    # palabra al norte de la finca, en celdas más pequeñas
    cols, rows, mg = 120, 22, 8
    mask = np.pad(word_mask('INVER FILIP', cols, rows), mg)
    cols += 2 * mg; rows += 2 * mg
    cw, ch = 16., 14.; wx0 = -cols * cw / 2; wy0 = 760. - mg * ch
    word_box = (wx0, wy0, -wx0, wy0 + rows * ch)
    green = srgb('#2f9e48')
    for j in range(rows):
        for i in range(cols):
            if r.random() < .03 and not mask[rows - 1 - j, i]:
                continue
            on = mask[rows - 1 - j, i]
            t = green if on else tint()
            block(wx0 + (i + .5) * cw, wy0 + (j + .5) * ch, cw - 2.5, ch - 2.5, t, 0., tint(r2) if on else None)
    WB = (wx0 + mg * cw, wy0 + mg * ch, (cols - 2 * mg) * cw, (rows - 2 * mg) * ch)
    # resto del mar
    PX, PY = 62., 50.
    for gy in range(-80, 81):
        y0 = gy * PY + (8 if gy % 7 == 0 else 0)
        for gx in range(-72, 73):
            x, y = gx * PX + (gy % 3) * 9, y0
            d = math.hypot(x, y)
            if d > 4600 or (abs(x) < 110 and abs(y) < 110):
                continue
            if word_box[0] - 26 < x < word_box[2] + 26 and word_box[1] - 22 < y < word_box[3] + 22:
                continue
            if r.random() < .05 or (gx % 8 == 0 and r.random() < .5):
                continue
            road = 4 + r.random() * 3 + (6 if gx % 6 == 0 else 0)
            w = PX - road; l = PY - 4 - r.random() * 3
            if r.random() < .3:
                block(x, y, l, w, tint(), math.pi / 2 + (r.random() - .5) * .03)
            elif r.random() < .25:
                w2 = w * (.4 + r.random() * .2)
                block(x - (w - w2) / 2 - 1.5, y, w2, l, tint(), (r.random() - .5) * .03)
                block(x + w2 / 2 + 1.5, y, w - w2 - 3, l, tint(), (r.random() - .5) * .03)
            else:
                block(x + (r.random() - .5) * 3, y, w, l, tint(), (r.random() - .5) * .03)
    me = bpy.data.meshes.new('mar'); me.from_pydata(V, [], F); me.update()
    at = me.color_attributes.new('tinte', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.array([(*t, 1) for t in T], dtype=np.float32).ravel())
    at0 = me.color_attributes.new('tinte0', 'FLOAT_COLOR', 'POINT')
    at0.data.foreach_set('color', np.array([(*t, 1) for t in T0], dtype=np.float32).ravel())
    me.materials.append(MAT['mar'])
    ob = bpy.data.objects.new('mar', me); COL.objects.link(ob)
    # balsas y cortijos sueltos
    for k in range(160):
        a = r.random() * 6.28; d = 180 + r.random() * 3800
        x, y = math.cos(a) * d, math.sin(a) * d
        if word_box[0] < x < word_box[2] and word_box[1] < y < word_box[3]:
            continue
        if k % 2:
            plane('balsa_lejos', x - 9, y - 6, x + 9, y + 6, 1.0, MAT['agua'])
        else:
            inst(box_mesh('cortijo', 9 + r.random() * 6, 6 + r.random() * 4, 3 + r.random() * 2, MAT['blanco']), 'cortijo', (x, y, 0), (0, 0, r.random()))
    return ob, WB

SEA, WORD = sea()

# sierras al fondo
def mountains(r0, depth, h0, h1, n, m, seed):
    r = random.Random(seed); ph = [r.random() * 6.28 for _ in range(7)]
    def ridge(a):
        return sum(math.sin(a * (2 + o * 2.7 + o * o) + ph[o]) / (1 + o * 1.1) for o in range(7)) / sum(1 / (1 + o * 1.1) for o in range(7))
    v, f = [], []
    for i in range(n + 1):
        a = i / n * 2 * math.pi; H = h0 + (h1 - h0) * clamp(.5 + .9 * ridge(a))
        for j in range(m + 1):
            t = j / m; rr = r0 + t * depth
            g = 1 + .14 * math.sin(a * 190 + j * 2.1) * math.sin(a * 37 + j)
            v.append((math.cos(a) * rr, math.sin(a) * rr, H * math.sin(math.pi * min(1, t * 1.15)) ** .7 * g - 20))
    for i in range(n):
        for j in range(m):
            a = i * (m + 1) + j; b = a + m + 1; f.append((a, a + 1, b + 1, b))
    ob = mesh_obj('sierra', v, f, MAT['monte'], smooth=True)
    return ob
mountains(9000, 5000, 300, 1400, 360, 10, 4)

# ---------------------------------------------------------------- cielo, sol, cámara, render
world = bpy.data.worlds.new('cielo'); sc.world = world; world.use_nodes = True
wt = world.node_tree; SKY = wt.nodes.new('ShaderNodeTexSky'); SKY.sky_type = 'NISHITA'; SKY.sun_disc = False
SKY.air_density = 1.; SKY.dust_density = 1.; SKY.ozone_density = 1.
BG = wt.nodes['Background']; wt.links.new(SKY.outputs[0], BG.inputs[0]); BG.inputs['Strength'].default_value = .16 * A.sky
world.mist_settings.start = 60; world.mist_settings.depth = 7000; world.mist_settings.falloff = 'QUADRATIC'

sun = bpy.data.objects.new('sol', bpy.data.lights.new('sol', 'SUN')); COL.objects.link(sun)
sun.data.angle = math.radians(.8)
cam = bpy.data.objects.new('camara', bpy.data.cameras.new('camara')); COL.objects.link(cam); sc.camera = cam
cam.data.sensor_width = 36; cam.data.clip_start = .05; cam.data.clip_end = 30000; cam.data.shift_x = -.07
if A.portrait:
    cam.data.sensor_fit = 'HORIZONTAL'

rx, ry = map(int, A.res.split('x'))
R = sc.render; R.engine = 'CYCLES'; R.resolution_x, R.resolution_y = rx, ry; R.resolution_percentage = 100
R.image_settings.file_format = 'PNG'; R.image_settings.color_depth = '8'; R.use_persistent_data = True
cy = sc.cycles; cy.device = 'CPU'; cy.samples = A.samples; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 6; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 4; cy.transparent_max_bounces = 16
cy.sample_clamp_indirect = 8; cy.caustics_reflective = False; cy.caustics_refractive = False
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -.45
sc.view_layers[0].use_pass_mist = True

# composición: bruma atmosférica con el pase de niebla y un poco de resplandor
sc.use_nodes = True; ct = sc.node_tree
for n in list(ct.nodes):
    ct.nodes.remove(n)
rl = ct.nodes.new('CompositorNodeRLayers'); comp = ct.nodes.new('CompositorNodeComposite')
HAZE = ct.nodes.new('CompositorNodeMixRGB'); HAZE.blend_type = 'MIX'
mfac = ct.nodes.new('CompositorNodeMath'); mfac.operation = 'MULTIPLY'
ct.links.new(rl.outputs['Mist'], mfac.inputs[0]); mfac.inputs[1].default_value = .8
ct.links.new(mfac.outputs[0], HAZE.inputs['Fac']); ct.links.new(rl.outputs['Image'], HAZE.inputs[1])
glare = ct.nodes.new('CompositorNodeGlare'); glare.glare_type = 'FOG_GLOW'; glare.threshold = 1.2; glare.mix = -.85; glare.size = 8
ct.links.new(HAZE.outputs[0], glare.inputs['Image']); ct.links.new(glare.outputs['Image'], comp.inputs['Image'])

# ---------------------------------------------------------------- guion: cámara, sol y etapas por fotograma
CAMK = [  # fotograma, posición, objetivo, focal
    (0, (-330, -440, 250), (0, 30, 0), 35),
    (10, (-170, -230, 118), (0, 10, 0), 35),
    (18, (-58, -76, 26), (2, 0, 1), 35),
    (30, (-50, -60, 19), (2, 2, 1), 35),
    (44, (-44, -48, 13), (4, 4, 2), 35),
    (56, (-30, -50, 12), (2, 4, 2.5), 35),
    (70, (-8, -56, 15), (0, 4, 3), 35),
    (86, (18, -54, 11), (0, 2, 3), 35),
    (96, (36, -44, 8), (2, 0, 3), 35),
    (106, (40, -40, 5.5), (20, -24, 1.2), 32),
    (110, (.7, -27, 1.7), (.7, 0, 1.5), 26),
    (123, (.7, -6, 1.6), (.9, 20, 1.3), 26),
    (124, (2, -46, 34), (0, 30, 0), 35),
    (136, (-60, -420, 520), (0, 500, 0), 32),
    (149, (-20, -560, 1150), (0, 905, 0), 30),
]
SUNK = [(0, 6, 92), (30, 14, 96), (70, 26, 104), (106, 36, 112), (123, 40, 118), (124, 22, 262), (149, 6, 282)]
HRK = [(0, 7.3), (18, 7.6), (123, 11.7), (124, 18.9), (149, 20.1)]
HAZEK = [(0, '#d8c4ab', .55), (30, '#c9d3dc', .45), (96, '#c3d0dc', .4), (123, '#c9d2da', .4), (124, '#d9c8b1', .5), (149, '#e2b48e', .6)]
STAGES = {'rep': (18, 30), 'per': (30, 44), 'pil': (44, 56), 'ala': (56, 70), 'pla': (70, 86), 'ven': (86, 96), 'rie': (96, 106), 'cos': (106, 123)}

def cr(p0, p1, p2, p3, t):
    t2, t3 = t * t, t * t * t
    return .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)

def cam_at(f):
    seg = [k for k in CAMK if (k[0] < CUT) == (f < CUT)]
    i = 0
    while i < len(seg) - 2 and f > seg[i + 1][0]:
        i += 1
    a, b = seg[i], seg[i + 1]; t = clamp((f - a[0]) / (b[0] - a[0]))
    p0 = seg[max(i - 1, 0)]; p3 = seg[min(i + 2, len(seg) - 1)]
    pos = Vector([cr(p0[1][j], a[1][j], b[1][j], p3[1][j], t) for j in range(3)])
    tg = Vector([cr(p0[2][j], a[2][j], b[2][j], p3[2][j], t) for j in range(3)])
    return pos, tg, lerp(a[3], b[3], t)

def keyed(K, f):
    i = 0
    while i < len(K) - 2 and f > K[i + 1][0]:
        i += 1
    a, b = K[i], K[i + 1]; t = clamp((f - a[0]) / (b[0] - a[0]))
    return a, b, ease(t)

def stage_vals(f):
    if f >= CUT:
        return {k: 1. for k in STAGES}
    return {k: clamp((f - a) / (b - a)) for k, (a, b) in STAGES.items()}

def apply(f):
    st = stage_vals(f)
    pos, tg, lens = cam_at(f)
    cam.location = pos; cam.rotation_euler = (tg - pos).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
    cam.data.shift_x = -.07 if f < 108 or f >= CUT else -.03
    if A.portrait:
        cam.data.lens = lens * (lerp(.74, .95, clamp((f - 136) / 13)) if f >= CUT else 1.12); cam.data.shift_x = 0; cam.data.shift_y = -.1 if f < 108 or f >= CUT else -.04
    cam.data.dof.use_dof = 108 <= f < CUT
    cam.data.dof.focus_distance = 9.; cam.data.dof.aperture_fstop = 4.
    a, b, t = keyed(SUNK, f); el = lerp(a[1], b[1], t); az = lerp(a[2], b[2], t)
    SKY.sun_elevation = math.radians(el); SKY.sun_rotation = math.radians(az)
    d = Vector((math.sin(math.radians(az)) * math.cos(math.radians(el)), math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el))))
    sun.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    warm = clamp(1 - (el - 4) / 30)
    sun.data.color = (1, lerp(.97, .72, warm), lerp(.93, .48, warm))
    sun.data.energy = lerp(6.5, 4., warm) * A.sun
    a, b, t = keyed(HAZEK, f)
    ca, cb = srgb(a[1]), srgb(b[1]); HAZE.inputs[2].default_value = (*[lerp(x, y, t) * (.2 + .65 * A.sky) for x, y in zip(ca, cb)], 1)
    mfac.inputs[1].default_value = lerp(a[2], b[2], t) * A.haze
    MAT['mar'].node_tree.nodes['letras'].outputs[0].default_value = 1. if f >= CUT else 0.
    # replanteo
    rem = 1 - clamp((f - 52) / 6)
    for s, tp, d in STAKES:
        v = stagger(st['rep'], d, .5) * rem; show(s, v); show(tp, v)
    reveal(LINES, clamp(st['rep'] * 1.6 - .3) * (1 - clamp((f - 58) / 4)))
    # muertos, perímetro y vientos
    for i, a_ in enumerate(GH['anc']):
        show(a_, stagger(clamp(st['per'] * 2.2), i / len(GH['anc']), .4), 'all')
    for i, (ob, ln) in enumerate(GH['per']):
        v = stagger(clamp(st['per'] * 1.6 - .45), i / len(GH['per']), .35)
        show(ob, v, 'z', (1, 1, ln))
    reveal(GH['guys'], clamp((st['per'] - .7) / .3))
    for ob, d in zip(GH['ins'], GH['ins_d']):
        show(ob, stagger(st['pil'], clamp(d), .3))
    reveal(GH['wc'], clamp(st['ala'] * 2.5)); reveal(GH['wl'], clamp(st['ala'] * 2 - .25)); reveal(GH['wt'], clamp(st['ala'] * 2 - 1))
    for k, ob in enumerate(GH['film']):
        v = ease(stagger(st['pla'], k / len(GH['film']), .5)); show(ob, v, 'y')
    for ob in GH['walls']:
        show(ob, ease(clamp(st['ven'] * 1.6)), 'all' if False else 'z')
    for ob in GH['nets']:
        ob.hide_render = st['ven'] < .55
    for ob in GH['door']:
        ob.hide_render = st['ven'] < .5
    ang = math.radians(22) * ease(clamp((st['ven'] - .45) / .55))
    for ob in GH['win']:
        ob.hide_render = st['ven'] < .3; ob.rotation_euler = (0, -ang, 0)
    # riego
    for ob in CAB:
        ob.hide_render = st['rie'] < .1
    reveal(PIPE, clamp((st['rie'] - .2) / .5)); reveal(GH['drip'], clamp((st['rie'] - .4) / .6))
    # plantas y tomates
    for ob, d in GH['plants']:
        g = ease(stagger(clamp(st['cos'] * 1.5), d, .4)); show(ob, g, 'all')
    ripe = clamp((st['cos'] - .55) / .45)
    MAT['tomate'].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*[lerp(x, y, ripe) for x, y in zip(srgb('#5f9a35'), srgb('#cf2a12'))], 1)
    for ob, d in GH['fruit']:
        show(ob, stagger(clamp((st['cos'] - .4) / .5), d, .4), 'all')
    # material de obra que se va gastando
    for i, ob in enumerate(STOCK['tubos']):
        ob.hide_render = i / len(STOCK['tubos']) > 1 - clamp((f - 30) / 26) or f > 60
    for i, ob in enumerate(STOCK['alambre']):
        ob.hide_render = f > 64 + i * 2 or f < 20
    for i, ob in enumerate(STOCK['rollos']):
        ob.hide_render = f < 50 or f > 74 + i * 3
    # pantalla: dónde cae el invernadero en el encuadre (para recortar en móvil)
    from bpy_extras.object_utils import world_to_camera_view
    sc.frame_set(sc.frame_current)
    p = world_to_camera_view(sc, cam, Vector((0, 0, 2)) if f < CUT else Vector((0, WORD[1] + WORD[3] / 2, 0)))
    a, b, t = keyed(HRK, f)
    return {'f': f, 'fx': round(p.x, 3), 'fy': round(1 - p.y, 3), 'alt': round(pos.z, 1), 'hr': round(lerp(a[1], b[1], (f - a[0]) / max(1, b[0] - a[0])), 2)}

os.makedirs(A.out, exist_ok=True)
meta = []
t0 = time.time()
mpath = os.path.join(A.out, 'meta_%s.json' % A.frames.replace(',', '_'))
for f in parse_frames(A.frames):
    path = os.path.join(A.out, 'f%03d.png' % f)
    info = apply(f)
    meta.append(info)
    with open(mpath, 'w') as fh:
        json.dump(meta, fh)
    if A.meta_only or A.skip_existing and os.path.exists(path):
        continue
    R.filepath = path
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('FOTOGRAMA', f, 'seg', round(time.time() - t, 1), flush=True)
print('TOTAL', round(time.time() - t0, 1))
