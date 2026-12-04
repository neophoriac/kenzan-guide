import pieceTypePalette from '../../data/shogi/piece-type-palette.json' with { type: 'json' };
import sideFinishPalette from '../../data/shogi/piece-side-finishes.json' with { type: 'json' };

const CAMERA_HEIGHT = 9;
export const BOARD_WIDTH = 9;
export const BOARD_HEIGHT = 9.9;
const MAX_PIECES = 81;
const INSTANCE_FLOATS = 8;

const shader = /* wgsl */ `
  struct MeshVertex {
    positionU: vec4f,
    towardV: vec4f,
    awayFace: vec4f,
  }

  struct Camera {
    projection: vec4f,
    setup: vec4f,
  }

  struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
    @location(1) labelUV: vec2f,
    @location(2) @interpolate(flat) shade: vec3f,
    @location(3) @interpolate(flat) tintIndex: u32,
    @location(4) @interpolate(flat) useLatinLabel: f32,
    @location(5) @interpolate(flat) preserveHighlightLuma: f32,
    @location(6) @interpolate(flat) finishIndex: u32,
  }

  @group(0) @binding(0) var<storage, read> mesh: array<MeshVertex>;
  @group(0) @binding(1) var<storage, read> tints: array<vec4f>;
  @group(0) @binding(2) var pieceSampler: sampler;
  @group(0) @binding(3) var pieceTexture: texture_2d<f32>;
  @group(0) @binding(4) var labelSampler: sampler;
  @group(0) @binding(5) var labelTexture: texture_2d<f32>;
  @group(0) @binding(6) var finishTexture: texture_2d_array<f32>;
  @group(1) @binding(0) var<uniform> camera: Camera;

  @vertex fn vertexMain(
    @builtin(vertex_index) vertexIndex: u32,
    @location(0) placement: vec4f,
    @location(1) appearance: vec4f,
  ) -> VertexOutput {
    let vertex = mesh[u32(placement.w) * u32(camera.setup.y) + vertexIndex];
    let local = vertex.positionU.xyz;
    let facing = vec3f(appearance.x, appearance.x, 1.0);
    let world = local * facing + placement.xyz;
    let distance = camera.setup.x - world.z;
    let projection = camera.projection;
    let xy = world.xy * camera.setup.x * projection.xy + distance * projection.zw;
    let labelY = (local.y + 0.55) / 1.1;
    var out: VertexOutput;
    out.position = vec4f(xy, distance - 0.1, distance);
    out.uv = vec2f(vertex.positionU.w, vertex.towardV.w);
    out.labelUV = vec2f(local.x + 0.5, (appearance.z + labelY) / camera.setup.z);
    out.shade = select(vertex.awayFace.xyz, vertex.towardV.xyz, appearance.x > 0.0);
    let topFace = vertex.awayFace.w > 0.0;
    out.tintIndex = u32(appearance.y);
    out.useLatinLabel = select(0.0, 1.0, topFace && appearance.z >= 0.0);
    out.preserveHighlightLuma = select(smoothstep(0.82, 0.91, out.shade.r), 0.0, topFace);
    out.finishIndex = u32(appearance.w);
    return out;
  }

  fn tintDiffuse(diffuse: vec3f, paletteColor: vec3f, preserveHighlightLuma: f32) -> vec3f {
    // The diffuse atlas and the palette use normalized sRGB code values with
    // unorm sampling. The atlas contains warm wood and dark or neutral kanji.
    let lumaWeights = vec3f(0.2126, 0.7152, 0.0722);
    let luma = dot(diffuse, lumaWeights);
    let warmth = diffuse.r - diffuse.b;
    let wood = smoothstep(105.0 / 255.0, 155.0 / 255.0, luma)
      * smoothstep(36.0 / 255.0, 90.0 / 255.0, warmth);
    // Measure the grain relative to the median clean wood in the diffuse atlas.
    let referenceWood = vec3f(216.0, 178.0, 92.0) / 255.0;
    let referenceWoodLuma = dot(referenceWood, lumaWeights);
    let grainChroma = diffuse - referenceWood - vec3f(luma - referenceWoodLuma);
    // Preserve native brightness on the strongest bevel lights and keep part
    // of the grain's color variation around the selected palette color.
    let referenceLuma = mix(referenceWoodLuma, dot(paletteColor, lumaWeights), preserveHighlightLuma);
    let tinted = paletteColor + vec3f(luma - referenceLuma) + 0.5 * grainChroma;
    return mix(diffuse, tinted, wood);
  }

  @fragment fn fragmentMain(in: VertexOutput) -> @location(0) vec4f {
    let dx = dpdx(in.uv);
    let dy = dpdy(in.uv);
    var texel: vec4f;
    if in.finishIndex > 0u {
      texel = textureSampleGrad(finishTexture, pieceSampler, in.uv, i32(in.finishIndex - 1u), dx, dy);
    } else {
      texel = textureSampleGrad(pieceTexture, pieceSampler, in.uv, dx, dy);
    }
    if texel.a <= 0.25 { discard; }
    var diffuse = texel.rgb;
    if in.finishIndex == 0u && in.tintIndex > 0u {
      diffuse = tintDiffuse(diffuse, tints[in.tintIndex].rgb, in.preserveHighlightLuma);
    }
    var color = clamp(diffuse * in.shade, vec3f(0.0), vec3f(1.0));
    if in.useLatinLabel > 0.0 {
      let label = textureSampleLevel(labelTexture, labelSampler, in.labelUV, 0.0);
      color = mix(color, label.rgb, label.a);
    }
    return vec4f(color, 1.0);
  }
`;

function packMesh(meshes) {
  const forms = Object.keys(meshes);
  const verticesPerForm = Math.max(...forms.map(form => meshes[form].triangles.length * 3));
  const packed = new Float32Array(forms.length * verticesPerForm * 12);
  let referenceFaceLight;
  for (const [row, form] of forms.entries()) {
    const { vertices, triangles, lighting } = meshes[form];
    const levels = vertices.map(vertex => vertex[2]);
    const halfway = (Math.min(...levels) + Math.max(...levels)) / 2;
    let offset = row * verticesPerForm * 12;
    for (const [index, triangle] of triangles.entries()) {
      const points = triangle.map(index => vertices[index]);
      const face = Number(points.every(vertex => vertex[2] > halfway));
      const [r, g, b, awayR, awayG, awayB] = lighting[index];
      if (face && !referenceFaceLight) referenceFaceLight = [r, g, b];
      for (const [x, y, z, u, v] of points) {
        packed.set([x, y, z, u, r, g, b, v, awayR, awayG, awayB, face], offset);
        offset += 12;
      }
    }
  }
  return { packed, verticesPerForm, referenceFaceLight,
    formIndex: new Map(forms.map((form, row) => [form, row])) };
}

const tintDefinitions = Object.entries(pieceTypePalette);
const tintIndex = new Map(tintDefinitions.map(([name], index) => [name, index + 1]));
const sides = ['b', 'w'];
const finishIndex = new Map(sides.map((side, index) => [side, index + 1]));

const diffuseColor = (channels, faceLight) => channels.map((channel, index) => channel / (255 * faceLight[index]));

function packTints(referenceFaceLight = [1, 1, 1]) {
  // The palette describes display colors. The native mesh uses a shared light
  // for its flat faces. Convert back to diffuse values before lighting them.
  // Slot zero means unmodified artwork, and each entry is a GPU-aligned vec4f.
  return new Float32Array([0, 0, 0, 0, ...tintDefinitions.flatMap(([, channels]) =>
    [...diffuseColor(channels, referenceFaceLight), 0])]);
}

function finishPixels(source, side, faceLight = [1, 1, 1]) {
  const { wood, engraving } = sideFinishPalette[side];
  const woodColor = wood.map((channel, index) => channel / faceLight[index]);
  const inkColor = engraving.map((channel, index) => channel / faceLight[index]);
  const ebony = side === 'b';
  const woodGain = ebony ? .66 : .93;
  const inkGain = ebony ? 1.35 : 1.15;
  const highlightHeadroom = ebony ? 255 - Math.max(...inkColor) : 55;
  const result = new Uint8ClampedArray(source.length);
  for (let i = 0; i < source.length; i += 4) {
    const red = source[i], green = source[i + 1], blue = source[i + 2];
    // Ink highlights are neutral in the decoded atlas. Warmth distinguishes
    // them from wood and estimates partial coverage at the edges of a stroke.
    const coverage = 1 - Math.min(1, Math.max(0, (red - blue - 12) / 88));
    const luma = .2126 * red + .7152 * green + .0722 * blue;
    // Remove the expected coverage blend before measuring relief. The
    // halfway texel's lighter source color is not a brighter ink highlight.
    const relief = luma - (180 - 140 * coverage);
    const inkLight = relief * inkGain;
    const boundedInkLight = Math.min(0, inkLight)
      - highlightHeadroom * Math.expm1(-Math.max(0, inkLight) / highlightHeadroom);
    // Pale, low-chroma texels also occur outside the original dark stroke.
    // Use its luminance to limit the gold fringe before mip filtering.
    const naturalStroke = Math.min(1, Math.max(0, (180 - luma) / 140));
    const paintedCoverage = ebony ? (coverage - .70 * Math.max(0, coverage - naturalStroke)) ** 1.45 : coverage;
    for (let channel = 0; channel < 3; channel++) {
      const woodValue = woodColor[channel] + relief * woodGain;
      const ink = inkColor[channel] + boundedInkLight;
      result[i + channel] = woodValue + paintedCoverage * (ink - woodValue);
    }
    result[i + 3] = source[i + 3];
  }
  return result;
}

function halveTexture(source, width, height, nextWidth, nextHeight) {
  const result = new Uint8ClampedArray(nextWidth * nextHeight * 4);
  for (let y = 0; y < nextHeight; y++) {
    const top = 2 * y * width;
    const bottom = Math.min(2 * y + 1, height - 1) * width;
    for (let x = 0; x < nextWidth; x++) {
      const left = 2 * x;
      const right = Math.min(left + 1, width - 1);
      const target = 4 * (y * nextWidth + x);
      for (let c = 0; c < 4; c++) {
        result[target + c] = (source[4 * (top + left) + c] + source[4 * (top + right) + c]
          + source[4 * (bottom + left) + c] + source[4 * (bottom + right) + c]) / 4;
      }
    }
  }
  return result;
}

export async function createYakuza2Gpu(window, assets) {
  const gpu = window.isSecureContext && window.navigator.gpu;
  if (!gpu) throw new Error('WebGPU is unavailable on this page.');
  const adapter = await gpu.requestAdapter();
  if (!adapter) throw new Error('The browser did not provide a WebGPU adapter.');
  const device = await adapter.requestDevice();
  const { GPUBufferUsage: buffers, GPUTextureUsage: textures } = window;
  const format = gpu.getPreferredCanvasFormat();
  const sampleCount = window.devicePixelRatio >= 2 ? 1 : 4;
  const surfaces = new Set();
  const sharedResources = [];
  let disposed = false;
  let deviceLost = false;
  const lost = device.lost.then(info => {
    deviceLost = true;
    return info;
  });

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const surface of surfaces) surface.dispose();
    for (const resource of sharedResources) resource.destroy();
    device.destroy();
  }

  function uploadBuffer(data) {
    const buffer = device.createBuffer({ size: data.byteLength, usage: buffers.STORAGE | buffers.COPY_DST });
    sharedResources.push(buffer);
    device.queue.writeBuffer(buffer, 0, data);
    return buffer;
  }

  async function uploadTexture(image) {
    const source = image && await window.createImageBitmap(image, { premultiplyAlpha: 'none' });
    try {
      const size = { width: source?.width ?? 1, height: source?.height ?? 1 };
      const texture = device.createTexture({
        size, format: 'rgba8unorm',
        usage: textures.TEXTURE_BINDING | textures.COPY_DST | textures.RENDER_ATTACHMENT,
      });
      sharedResources.push(texture);
      if (source) {
        device.queue.copyExternalImageToTexture({ source }, { texture, premultipliedAlpha: false }, size);
      }
      return texture;
    } finally {
      source?.close();
    }
  }

  function uploadFinishes(image, ebony, faceLight) {
    const canvas = window.document.createElement('canvas');
    const { naturalWidth: width, naturalHeight: height } = image;
    if (ebony && (ebony.naturalWidth !== width || ebony.naturalHeight !== height)) {
      throw new Error('The ebony and natural Shogi atlases have different dimensions.');
    }
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('The browser could not prepare the Shogi piece finishes.');
    const readPixels = source => {
      context.clearRect(0, 0, width, height);
      context.drawImage(source, 0, 0);
      return context.getImageData(0, 0, width, height).data;
    };
    const source = readPixels(image);
    const bakedEbony = ebony && readPixels(ebony);
    const mipLevelCount = 1 + Math.floor(Math.log2(Math.max(width, height)));
    const texture = device.createTexture({
      size: [width, height, sides.length], format: 'rgba8unorm', mipLevelCount,
      usage: textures.TEXTURE_BINDING | textures.COPY_DST,
    });
    sharedResources.push(texture);
    // Filter the finished colors at every scale. Recoloring a prefiltered
    // native sample would classify part of a thin stroke as bare wood.
    for (const [layer, side] of sides.entries()) {
      let pixels = (side === 'b' && bakedEbony) || finishPixels(source, side, faceLight);
      let w = width, h = height;
      for (let mipLevel = 0; mipLevel < mipLevelCount; mipLevel++) {
        device.queue.writeTexture({ texture, mipLevel, origin: [0, 0, layer] }, pixels,
          { bytesPerRow: w * 4 }, [w, h]);
        if (mipLevel + 1 === mipLevelCount) break;
        const nextWidth = Math.max(1, Math.floor(w / 2));
        const nextHeight = Math.max(1, Math.floor(h / 2));
        pixels = halveTexture(pixels, w, h, nextWidth, nextHeight);
        w = nextWidth;
        h = nextHeight;
      }
    }
    return texture;
  }

  try {
    const { packed, verticesPerForm, referenceFaceLight, formIndex } = packMesh(assets.meshes);
    const labelIndex = new Map(assets.labelForms?.map((form, index) => [form, index]));
    const mesh = uploadBuffer(packed);
    const tints = uploadBuffer(packTints(referenceFaceLight));
    const pieceTexture = await uploadTexture(assets.texture);
    const labelTexture = await uploadTexture(assets.labelTexture);
    const finishTexture = uploadFinishes(assets.texture, assets.ebonyTexture, referenceFaceLight);
    const module = device.createShaderModule({ code: shader });
    const pipeline = await device.createRenderPipelineAsync({
      layout: 'auto',
      vertex: {
        module, entryPoint: 'vertexMain',
        buffers: [{
          arrayStride: INSTANCE_FLOATS * 4, stepMode: 'instance',
          attributes: [
            { shaderLocation: 0, offset: 0, format: 'float32x4' },
            { shaderLocation: 1, offset: 16, format: 'float32x4' },
          ],
        }],
      },
      fragment: { module, entryPoint: 'fragmentMain', targets: [{ format }] },
      depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
      multisample: { count: sampleCount },
    });
    const pieceSampler = device.createSampler({ addressModeU: 'repeat', addressModeV: 'repeat', magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear' });
    const labelSampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
    const artwork = device.createBindGroup({
      layout: pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: mesh } },
        { binding: 1, resource: { buffer: tints } },
        { binding: 2, resource: pieceSampler },
        { binding: 3, resource: pieceTexture.createView() },
        { binding: 4, resource: labelSampler },
        { binding: 5, resource: labelTexture.createView() },
        { binding: 6, resource: finishTexture.createView({ dimension: '2d-array' }) },
      ],
    });

    function createSurface(canvas) {
      if (disposed || deviceLost) throw new Error('The WebGPU device is unavailable.');
      const context = canvas.getContext('webgpu');
      if (!context) throw new Error('The browser could not create a WebGPU canvas.');
      const placement = new Float32Array(MAX_PIECES * INSTANCE_FLOATS);
      const instanceBuffer = device.createBuffer({ size: placement.byteLength, usage: buffers.VERTEX | buffers.COPY_DST });
      const camera = new Float32Array(8);
      camera.set([CAMERA_HEIGHT, verticesPerForm, Math.max(labelIndex.size, 1), 0], 4);
      const cameraBuffer = device.createBuffer({ size: camera.byteLength, usage: buffers.UNIFORM | buffers.COPY_DST });
      let attachments;
      let destroyed = false;
      const surface = { draw, dispose: destroySurface };
      surfaces.add(surface);

      function destroySurface() {
        if (destroyed) return;
        destroyed = true;
        context.unconfigure();
        attachments?.depth.destroy();
        attachments?.color?.destroy();
        cameraBuffer.destroy();
        instanceBuffer.destroy();
        surfaces.delete(surface);
      }

      function sizeToViewport(width, height, pixelRatio) {
        const scale = Math.min(pixelRatio, device.limits.maxTextureDimension2D / Math.max(width, height));
        const size = [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
        if (attachments && canvas.width === size[0] && canvas.height === size[1]) return;
        attachments?.depth.destroy();
        attachments?.color?.destroy();
        [canvas.width, canvas.height] = size;
        const depth = device.createTexture({ size, format: 'depth24plus', usage: textures.RENDER_ATTACHMENT, sampleCount });
        const color = sampleCount > 1 ? device.createTexture({ size, format, usage: textures.RENDER_ATTACHMENT, sampleCount }) : undefined;
        attachments = { depth, depthView: depth.createView(), color, colorView: color?.createView() };
      }

      let projection;
      try {
        context.configure({ device, format, alphaMode: 'premultiplied' });
        projection = device.createBindGroup({
          layout: pipeline.getBindGroupLayout(1),
          entries: [{ binding: 0, resource: { buffer: cameraBuffer } }],
        });
      } catch (error) {
        destroySurface();
        throw error;
      }

      function draw(pieces, { width, height, boardWidth, boardHeight, centerX = 0, centerY = 0,
        pixelRatio = window.devicePixelRatio || 1 }) {
        if (destroyed || deviceLost || !width || !height || !boardWidth || !boardHeight) return false;
        if (pieces.length > MAX_PIECES) return false;
        let offset = 0;
        for (const piece of pieces) {
          const index = formIndex.get(piece.form);
          if (index === undefined) return false;
          placement[offset++] = piece.x;
          placement[offset++] = piece.y;
          placement[offset++] = piece.lift ?? 0;
          placement[offset++] = index;
          placement[offset++] = piece.away ? -1 : 1;
          placement[offset++] = tintIndex.get(piece.tint) ?? 0;
          placement[offset++] = piece.labels && assets.labelTexture ? labelIndex.get(piece.form) ?? -1 : -1;
          placement[offset++] = finishIndex.get(piece.finish) ?? 0;
        }
        sizeToViewport(width, height, pixelRatio);
        camera[0] = 2 * boardWidth / (BOARD_WIDTH * width);
        camera[1] = -2 * boardHeight / (BOARD_HEIGHT * height);
        camera[2] = -2 * centerX / width;
        camera[3] = 2 * centerY / height;
        device.queue.writeBuffer(cameraBuffer, 0, camera);
        if (offset) device.queue.writeBuffer(instanceBuffer, 0, placement, 0, offset);

        const output = context.getCurrentTexture().createView();
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({
          colorAttachments: [{
            view: attachments.colorView ?? output,
            resolveTarget: attachments.colorView ? output : undefined,
            clearValue: [0, 0, 0, 0], loadOp: 'clear', storeOp: attachments.colorView ? 'discard' : 'store',
          }],
          depthStencilAttachment: { view: attachments.depthView, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'discard' },
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, artwork);
        pass.setBindGroup(1, projection);
        pass.setVertexBuffer(0, instanceBuffer);
        pass.draw(verticesPerForm, pieces.length);
        pass.end();
        device.queue.submit([encoder.finish()]);
        return true;
      }

      return surface;
    }

    return { createSurface, dispose, lost };
  } catch (error) {
    dispose();
    throw error;
  }
}
