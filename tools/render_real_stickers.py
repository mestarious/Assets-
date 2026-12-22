"""Renders Poly Haven models (CC0) as photo-real transparent stickers.

Usage: python render_real_stickers.py <models folder> <light.hdr> <out folder> <id:turn:tilt[:part]> ...
Turn and tilt are the camera angles in degrees. Part keeps only the objects
whose name contains it, for models that are a set of things.
Needs `pip install bpy`. Each model is <models folder>/<id>/<id>.gltf (1k),
from https://polyhaven.com/a/<id>.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Euler, Vector

SIZE = 480


def setup(light):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 96
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = SIZE
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    world = scene.world = bpy.data.worlds.new('light')
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    background = next(n for n in nodes if n.type == 'BACKGROUND')
    texture = nodes.new('ShaderNodeTexEnvironment')
    texture.image = bpy.data.images.load(light)
    links.new(texture.outputs[0], background.inputs[0])
    background.inputs[1].default_value = 1.1
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    camera.data.lens = 85
    camera.data.clip_start = .001
    camera.data.clip_end = 10000
    scene.collection.objects.link(camera)
    scene.camera = camera
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
    sun.data.energy = 2.2
    sun.data.angle = math.radians(12)
    scene.collection.objects.link(sun)
    return scene, camera, sun


def render(models, light, out, spec):
    name, turn, tilt, part = (spec + ':').split(':')[:4]
    scene, camera, sun = setup(light)
    bpy.ops.import_scene.gltf(filepath=str(Path(models) / name / f'{name}.gltf'))
    # The 1k downloads carry no see-through data for glass, which would
    # otherwise come out as solid black.
    for material in bpy.data.materials:
        if material.name.lower().endswith('glass'):
            shader = next(n for n in material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
            for socket, value in (('Base Color', (1, 1, 1, 1)), ('Alpha', .12),
                                  ('Transmission Weight', 0), ('Roughness', .05)):
                for link in list(shader.inputs[socket].links):
                    material.node_tree.links.remove(link)
                shader.inputs[socket].default_value = value
    bpy.context.view_layer.update()
    corners = []
    graph = bpy.context.evaluated_depsgraph_get()
    for item in scene.objects:
        if item.type != 'MESH':
            continue
        if part not in item.name:
            item.hide_render = True
            continue
        shape = item.evaluated_get(graph)
        vertices = shape.data.vertices
        step = max(1, len(vertices) // 20000)
        corners += [item.matrix_world @ vertices[i].co for i in range(0, len(vertices), step)]
    turn, tilt = math.radians(float(turn)), math.radians(float(tilt))
    camera.rotation_euler = Euler((math.pi / 2 - tilt, 0, turn))
    sun.rotation_euler = Euler((math.radians(48), 0, turn - math.radians(40)))
    bpy.context.view_layer.update()
    place, _ = camera.camera_fit_coords(graph, [c for v in corners for c in v])
    centre = sum(corners, Vector()) / len(corners)
    # A little air around it, so shadows and soft edges are not cut.
    camera.location = centre + (Vector(place) - centre) * 1.04
    scene.render.filepath = str(Path(out) / f'{name}{part and "-" + part}.png')
    bpy.ops.render.render(write_still=True)


models, light, out = sys.argv[1:4]
for spec in sys.argv[4:]:
    render(models, light, out, spec)
