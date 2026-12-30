
export const mapParams = {
  zombie: {
    startUpPositions: {
      south: [-20, 0.2, 20],
      north: [0, 0.2, -36],
      // Main arena flanks
      p1: [-10.5, 0.2, 6.0],
      p2: [10.5, 0.2, 6.0],
      p3: [8.5, 0.2, -8.5],
      p4: [-9.0, 0.2, -9.0],
      // East bunker & corridor
      p5: [29.0, 0.2, 0.0],
      p6: [33.0, 0.2, -6.5],
      p7: [32.0, 0.2, 6.5],
      // North crypt arena
      p8: [-6.0, 0.2, -32.0],
      p9: [6.0, 0.2, -32.0],
      p10: [0.0, 0.2, -40.0],
      // West tunnel & maze approaches
      p11: [-26.0, 0.2, 0.0],
      p12: [-44.5, 1.1, -0.3],
      p13: [-44.1, 1.1, -21.4],
      p14: [-58.0, -2.5, -14.0],
      // Upper Floor 1 (y top=4.3)
      p15: [-4.5, 4.5, 22.0],
      p16: [5.5, 4.5, 19.5],
      // Upper Floor 2 (y top=7.8)
      p17: [25.0, 8.0, 18.5],
      p18: [34.5, 8.0, 23.5],
      // Upper Floor 3 (y top=11.3)
      p19: [22.5, 11.5, 42.0],
      p20: [36.5, 11.5, 42.0],
      p21: [24.0, 11.5, 52.0],
      p22: [35.0, 11.5, 52.0]
    },
  },
  collectItems: [
    // Start room & main arena
    {id: '1', position: {x: 2.5, y: 0.4, z: 10}, radius: 0.6, type: 'ammo', amount: '100', scale: [0.2, 0.2, 0.2], tex: './res/textures/metal/metal1.webp'},
    {id: '2', position: {x: -4, y: 0.4, z: -10}, radius: 0.6, type: 'energy', amount: '50', scale: [0.8, 0.8, 0.8], tex: './res/textures/blankgray2.webp'},
    {id: '5', position: {x: 11, y: 0.4, z: 11}, radius: 0.6, type: 'ammo', amount: '80', scale: [0.2, 0.2, 0.2], tex: './res/textures/metal/metal1.webp'},
    {id: '6', position: {x: -11, y: 0.4, z: 11}, radius: 0.6, type: 'energy', amount: '40', scale: [0.8, 0.8, 0.8], tex: './res/textures/blankgray2.webp'},
    // East bunker wing
    {id: '7', position: {x: 34, y: 0.4, z: 0}, radius: 0.9, type: 'armor', amount: '50', scale: [1, 1, 1], tex: './res/meshes/obj/armor.webp'},
    {id: '8', position: {x: 30, y: 0.4, z: -6}, radius: 0.6, type: 'ammo', amount: '120', scale: [0.2, 0.2, 0.2], tex: './res/textures/metal/metal1.webp'},
    // North crypt wing
    {id: '9', position: {x: 0, y: 0.4, z: -38}, radius: 0.6, type: 'energy', amount: '60', scale: [0.8, 0.8, 0.8], tex: './res/textures/blankgray2.webp'},
    {id: '10', position: {x: 9, y: 0.4, z: -30}, radius: 0.6, type: 'ammo', amount: '100', scale: [0.2, 0.2, 0.2], tex: './res/textures/metal/metal1.webp'},
    {id: '11', position: {x: -9, y: 0.4, z: -36}, radius: 0.9, type: 'armor', amount: '50', scale: [1, 1, 1], tex: './res/meshes/obj/armor.webp'},
    // Multi-level maze wing
    {id: '3', position: {x: -60.56, y: -1.799, z: -0.045}, radius: 0.6, type: 'energy', amount: '50', scale: [1, 1.5, 1], tex: './res/textures/blankgray2.webp'},
    {id: '4', position: {x: -44.79292678833008, y: 2.3, z: -0.29}, radius: 1, type: 'armor', amount: '50', scale: [1, 1, 1], tex: './res/meshes/obj/armor.webp'},
    {id: '12', position: {x: -24, y: 0.4, z: 0}, radius: 0.6, type: 'ammo', amount: '80', scale: [0.2, 0.2, 0.2], tex: './res/textures/metal/metal1.webp'},
    // Upper Floor 1 (y top=4.3)
    {id: '13', position: {x: -6, y: 4.6, z: 23.5}, radius: 0.6, type: 'ammo', amount: '120', scale: [0.2, 0.2, 0.2], tex: './res/textures/metal/metal1.webp'},
    {id: '14', position: {x: 6, y: 4.6, z: 24.0}, radius: 0.6, type: 'energy', amount: '60', scale: [0.8, 0.8, 0.8], tex: './res/textures/blankgray2.webp'},
    // Upper Floor 2 (y top=7.8)
    {id: '15', position: {x: 22, y: 8.1, z: 24.0}, radius: 0.6, type: 'ammo', amount: '140', scale: [0.2, 0.2, 0.2], tex: './res/textures/metal/metal1.webp'},
    {id: '16', position: {x: 37, y: 8.1, z: 16.5}, radius: 0.9, type: 'armor', amount: '60', scale: [1, 1, 1], tex: './res/meshes/obj/armor.webp'},
    // Upper Floor 3 (y top=11.3)
    {id: '17', position: {x: 22, y: 11.6, z: 53.5}, radius: 0.6, type: 'energy', amount: '80', scale: [0.8, 0.8, 0.8], tex: './res/textures/blankgray2.webp'},
    {id: '18', position: {x: 37, y: 11.6, z: 53.5}, radius: 0.9, type: 'armor', amount: '75', scale: [1, 1, 1], tex: './res/meshes/obj/armor.webp'},
  ]
};