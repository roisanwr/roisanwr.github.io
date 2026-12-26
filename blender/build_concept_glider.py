"""
Blender 5.2 procedural aerospace sculptor for Option 2C: Minimalist Concept Glider / AI Craft.
Exports: D:/projects/cloud-pockets/public/models/concept-glider.glb
Orientation in Blender (Z-up) -> glTF (Y-up):
  Nose at -Y -> +Z in glTF (matches g650.glb forward lookAt axis)
  Tail at +Y -> -Z in glTF
  Wingspan along X, Height along +Z -> +Y in glTF
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector

ROOT = r"D:\projects\cloud-pockets"
OUT_GLB = os.path.join(ROOT, "public", "models", "concept-glider.glb")
OUT_BLEND = os.path.join(ROOT, "blender", "concept_glider.blend")
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
os.makedirs(os.path.dirname(OUT_BLEND), exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color, roughness=0.2, metallic=0.15, coat=0.65, emission=None, em_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*color, 1.0)
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
        if emission and "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = em_strength
    return mat


def set_smooth(obj):
    vals = [True] * len(obj.data.polygons)
    if vals:
        obj.data.polygons.foreach_set("use_smooth", vals)
    obj.data.update()


def build_lofted_mesh(name, rings, mat, close_caps=True):
    """Lofts a sequence of closed vertex rings [(x,y,z), ...] into a smooth mesh."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    bm_rings = []
    for ring in rings:
        bm_rings.append([bm.verts.new(Vector(p)) for p in ring])

    n_seg = len(bm_rings[0])
    for i in range(len(bm_rings) - 1):
        r0 = bm_rings[i]
        r1 = bm_rings[i + 1]
        for j in range(n_seg):
            jn = (j + 1) % n_seg
            bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))

    if close_caps:
        bm.faces.new(list(reversed(bm_rings[0])))
        bm.faces.new(bm_rings[-1])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj.data.materials.append(mat)
    set_smooth(obj)
    return obj


def build_fuselage(mat_white):
    """Sculpted aerodynamic blended-body fuselage (nose at Y=-11.5, tail at Y=+10.5)."""
    # (y, half_width, top_z, bot_z)
    stations = [
        (-11.5, 0.04, 0.02, -0.02),
        (-10.2, 0.34, 0.24, -0.18),
        (-8.2, 0.72, 0.56, -0.34),
        (-5.6, 1.14, 0.96, -0.48),
        (-2.6, 1.38, 1.12, -0.56),
        (0.6, 1.46, 1.06, -0.58),
        (3.8, 1.32, 0.92, -0.52),
        (6.8, 1.04, 0.72, -0.40),
        (9.2, 0.72, 0.50, -0.24),
        (10.6, 0.28, 0.22, -0.08),
    ]
    n_seg = 28
    rings = []
    for y, hw, tz, bz in stations:
        ring = []
        for j in range(n_seg):
            a = (j / n_seg) * math.tau
            cx = math.cos(a)
            sz = math.sin(a)
            # Subtle flattened underside & sculpted upper spine
            x = cx * hw
            if sz >= 0:
                z = (sz ** 0.88) * tz
            else:
                z = -((-sz) ** 0.78) * abs(bz)
            ring.append((x, y, z))
        rings.append(ring)

    obj = build_lofted_mesh("GliderFuselage", rings, mat_white)
    mod = obj.modifiers.new("Subsurf", "SUBSURF")
    mod.levels = 1
    mod.render_levels = 1
    return obj


def build_canopy(mat_glass):
    """Flush panoramic smoked-glass cockpit canopy."""
    stations = [
        (-7.6, 0.06, 0.44, 0.36),
        (-6.2, 0.58, 0.86, 0.42),
        (-4.0, 0.82, 1.14, 0.46),
        (-1.6, 0.78, 1.16, 0.46),
        (0.6, 0.52, 1.04, 0.44),
        (2.2, 0.08, 0.90, 0.44),
    ]
    n_seg = 20
    rings = []
    for y, hw, tz, bz in stations:
        ring = []
        for j in range(n_seg):
            a = (j / n_seg) * math.tau
            x = math.cos(a) * hw
            mid = 0.5 * (tz + bz)
            rad = 0.5 * (tz - bz)
            z = mid + math.sin(a) * rad
            ring.append((x, y, z))
        rings.append(ring)
    return build_lofted_mesh("CockpitCanopy", rings, mat_glass)


def airfoil_ring(span_x, le_y, chord, thick, z_base, twist_rad=0.0, n_seg=20):
    """Creates a clean symmetric-cambered airfoil cross-section at span X."""
    pts = []
    for j in range(n_seg):
        t = j / n_seg
        ang = t * math.tau
        # Cosine spacing along chord (0 = leading edge, 1 = trailing edge)
        u = 0.5 * (1.0 - math.cos(ang))
        # NACA-like thickness envelope
        yt = 5.0 * thick * (0.2969 * math.sqrt(max(u, 1e-5)) - 0.1260 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1015 * u ** 4)
        camber = 0.045 * chord * math.sin(u * math.pi)
        sign = 1.0 if ang < math.pi else -1.0
        local_y = (u - 0.35) * chord
        local_z = camber + sign * yt
        # Apply gentle washout twist
        ry = local_y * math.cos(twist_rad) - local_z * math.sin(twist_rad)
        rz = local_y * math.sin(twist_rad) + local_z * math.cos(twist_rad)
        pts.append((span_x, le_y + 0.35 * chord + ry, z_base + rz))
    return pts


def build_swept_wings(mat_white, mat_accent):
    """Slept-back main wings with graceful blended upturned winglets."""
    for side in (-1, 1):
        # (span_x, le_y, chord, thick, z_base)
        profiles = [
            (side * 1.05, -2.8, 6.2, 0.52, -0.05),
            (side * 3.4, -0.8, 4.4, 0.36, 0.05),
            (side * 6.8, 2.2, 2.7, 0.22, 0.28),
            (side * 9.8, 4.8, 1.55, 0.13, 0.62),
            (side * 10.9, 5.7, 1.1, 0.09, 1.32),
            (side * 11.4, 6.3, 0.72, 0.06, 2.35),
        ]
        rings = [airfoil_ring(sx, ly, ch, th, zb, -0.04) for sx, ly, ch, th, zb in profiles]
        if side < 0:
            rings = [list(reversed(r)) for r in rings]
        build_lofted_mesh(f"MainWing_{'R' if side > 0 else 'L'}", rings, mat_white)

        # Crisp cobalt leading-edge accent trim along outer wing
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * 6.4, 1.65, 0.34))
        trim = bpy.context.active_object
        trim.name = f"WingAccent_{'R' if side > 0 else 'L'}"
        trim.scale = (5.4, 0.12, 0.07)
        trim.rotation_euler = (0.04, side * -0.08, side * 0.72)
        bpy.ops.object.transform_apply(scale=True, rotation=True)
        trim.data.materials.append(mat_accent)
        set_smooth(trim)


def build_v_tail(mat_white, mat_titanium):
    """Iconic twin canted V-tail stabilizers for unmistakable chase-camera silhouette."""
    for side in (-1, 1):
        profiles = [
            (side * 0.72, 6.2, 3.2, 0.20, 0.28),
            (side * 2.1, 7.6, 2.2, 0.14, 1.55),
            (side * 3.45, 8.9, 1.25, 0.08, 2.85),
        ]
        rings = [airfoil_ring(sx, ly, ch, th, zb, 0.0) for sx, ly, ch, th, zb in profiles]
        if side < 0:
            rings = [list(reversed(r)) for r in rings]
        build_lofted_mesh(f"VTail_{'R' if side > 0 else 'L'}", rings, mat_white)

        # Metallic dorsal strake fillet
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(side * 0.65, 6.9, 0.32))
        strake = bpy.context.active_object
        strake.scale = (0.14, 2.6, 0.22)
        strake.rotation_euler = (0, side * 0.35, 0)
        bpy.ops.object.transform_apply(scale=True, rotation=True)
        strake.data.materials.append(mat_titanium)
        set_smooth(strake)


def build_thrusters(mat_titanium, mat_glow, mat_accent):
    """Twin recessed cobalt-ion rear engine nacelles visible from behind."""
    for side in (-1, 1):
        ex = side * 0.68
        ey = 8.4
        ez = 0.22

        # Sleek outer titanium nacelle shroud
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=28, radius=0.42, depth=3.4, location=(ex, ey, ez), rotation=(math.pi / 2, 0, 0)
        )
        nacelle = bpy.context.active_object
        nacelle.name = f"Nacelle_{'R' if side > 0 else 'L'}"
        set_smooth(nacelle)
        nacelle.data.materials.append(mat_titanium)

        # Glowing cobalt-cyan ion nozzle ring at the rear (+Y)
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.33,
            minor_radius=0.055,
            major_segments=32,
            minor_segments=12,
            location=(ex, ey + 1.66, ez),
            rotation=(math.pi / 2, 0, 0),
        )
        ring = bpy.context.active_object
        ring.name = f"ThrusterGlowRing_{'R' if side > 0 else 'L'}"
        set_smooth(ring)
        ring.data.materials.append(mat_glow)

        # Inner glowing core disc
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=24, radius=0.25, depth=0.14, location=(ex, ey + 1.56, ez), rotation=(math.pi / 2, 0, 0)
        )
        core = bpy.context.active_object
        core.data.materials.append(mat_glow)
        set_smooth(core)

    # Dorsal cobalt telemetry spine strip running along top fuselage
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 4.6, 0.90))
    spine = bpy.context.active_object
    spine.name = "DorsalSpineAccent"
    spine.scale = (0.10, 5.2, 0.06)
    spine.rotation_euler = (-0.08, 0, 0)
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    spine.data.materials.append(mat_accent)
    set_smooth(spine)


def main():
    clear_scene()
    mat_white = make_mat("PorcelainWhite", (0.96, 0.97, 0.995), roughness=0.18, metallic=0.12, coat=0.78)
    mat_titanium = make_mat("TitaniumSilver", (0.76, 0.80, 0.88), roughness=0.24, metallic=0.58, coat=0.3)
    mat_glass = make_mat("CockpitGlass", (0.05, 0.08, 0.14), roughness=0.06, metallic=0.22, coat=1.0)
    mat_accent = make_mat("CobaltAccent", (0.10, 0.18, 0.98), roughness=0.16, metallic=0.32, coat=0.8, emission=(0.14, 0.30, 1.0), em_strength=0.65)
    mat_glow = make_mat("ThrusterGlow", (0.35, 0.72, 1.0), roughness=0.1, metallic=0.1, coat=0.5, emission=(0.24, 0.68, 1.0), em_strength=2.6)

    build_fuselage(mat_white)
    build_canopy(mat_glass)
    build_swept_wings(mat_white, mat_accent)
    build_v_tail(mat_white, mat_titanium)
    build_thrusters(mat_titanium, mat_glow, mat_accent)

    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
    bpy.ops.export_scene.gltf(
        filepath=OUT_GLB,
        export_format="GLB",
        export_apply=True,
        export_materials="EXPORT",
    )
    print(f"Exported Concept Glider 2C: {OUT_GLB} ({os.path.getsize(OUT_GLB):,} bytes)")


if __name__ == "__main__":
    main()
