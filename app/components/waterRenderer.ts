// The surface normal drives both the reflected ray and the two refractions
// (air into water, then water back into air) through the sphere.
const vertexSource = `
attribute vec2 position;
varying vec2 plane;
void main() {
  plane = position * 1.12;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragmentSource = `
precision highp float;
varying vec2 plane;
uniform sampler2D coast;
uniform float time, waveAge, agitation, pressure, resolution;
uniform vec2 contact, drift;
const float pi = 3.14159265;

vec3 surroundings(vec3 ray, float phase) {
  float azimuth = atan(ray.x, -ray.z) / (2. * pi) + .5;
  float u = .5 - .47 * cos(azimuth * 2. * pi + .95);
  float horizon = .735;
  float v = ray.y > 0.
    ? horizon - .77 * pow(ray.y, .65)
    : horizon + .256 * pow(-ray.y, .67);
  u += .009 * sin(phase + 25. * v) * smoothstep(.01, .16, -ray.y);
  vec3 color = texture2D(coast, clamp(vec2(u, v), .002, .998)).rgb;
  // Open sky and bright, elongated highlights at the water's edge.
  vec3 sun = normalize(vec3(-.55, .63, .52));
  float light = max(dot(ray, sun), 0.);
  color += vec3(1., .96, .84) * (.43 * pow(light, 16.) + 1.65 * pow(light, 175.));
  return color;
}

void main() {
  vec2 p = plane;
  float angle = atan(p.y, p.x);
  float radius = 1. + .022 * sin(3. * angle + time * 1.07)
    + .012 * sin(5. * angle - time * .85) + .008 * cos(7. * angle + time * .6);
  radius += agitation * .038 * sin(4. * angle - waveAge * 8.);
  p /= radius;
  float r = length(p);
  float aa = 2.6 / resolution;
  if (r > 1. + aa) discard;
  vec3 sphere = normalize(vec3(p, sqrt(max(.001, 1. - dot(p,p)))));
  vec3 s = sphere + vec3(drift, 0.) * .12;
  vec3 a = vec3(3.1, 4.8, 2.5), b = vec3(-5.8, 2.1, 4.1), c = vec3(6.3, -6.8, 3.5);
  vec3 gradient = a * .019 * cos(dot(s, a) + time * .96)
                + b * .012 * cos(dot(s, b) - time * 1.21 + .9)
                + c * .006 * cos(dot(s, c) + time * .81);
  vec3 touch = vec3(contact, sqrt(max(.01, 1. - dot(contact,contact))));
  vec3 delta = sphere - normalize(touch);
  float distanceToTouch = max(.001, length(delta));
  float travel = distanceToTouch - waveAge * 1.85;
  float ring = exp(-8. * travel * travel) * sin(23. * travel) * exp(-1.2 * waveAge);
  gradient += delta / distanceToTouch * (.36 * ring + pressure * .8 * distanceToTouch * exp(-8. * distanceToTouch * distanceToTouch));
  vec3 normal = normalize(sphere - gradient + sphere * dot(gradient, sphere));
  vec3 eye = normalize(vec3(p * .11, -1.));
  vec3 reflected = reflect(eye, normal);
  vec3 inside = refract(eye, normal, 1. / 1.333);
  float path = max(0., -2. * dot(sphere, inside));
  vec3 exitNormal = normalize(sphere + path * inside);
  vec3 transmitted = refract(inside, -exitNormal, 1.333);
  vec3 reflection = surroundings(reflected, time * .44);
  vec3 transmission = dot(transmitted, transmitted) < .01
    ? reflection : surroundings(transmitted, time * .38);
  // A second path reflects off the back wall and exits at the lower rim.
  vec3 bounce = reflect(inside, exitNormal);
  vec3 secondExit = normalize(exitNormal - 2. * dot(exitNormal, bounce) * bounce);
  vec3 secondary = refract(bounce, -secondExit, 1.333);
  float rim = smoothstep(.35, 1., r);
  if (dot(secondary, secondary) > .01) {
    transmission = mix(transmission, surroundings(secondary, time * .31), .035 + .32 * rim * rim);
  }
  float facing = clamp(-dot(eye, normal), 0., 1.);
  float fresnel = .0204 + .9796 * pow(1. - facing, 5.);
  transmission *= exp(-vec3(.18, .045, .028) * path);
  vec3 color = mix(transmission, reflection, fresnel);
  // Light gathered along the far wall forms an irregular inner caustic.
  float focus = dot(normal, normalize(vec3(.38, -.81, .44)));
  float caustic = exp(-31. * abs(focus - .84)) * smoothstep(-.08, .62, -s.y);
  color += caustic * vec3(.24, .32, .29);
  float glint = max(0., dot(reflected, normalize(vec3(-.55, .63, .52))));
  color += vec3(1., .98, .9) * (.65 * pow(glint, 34.) + 2.4 * pow(glint, 155.));
  color += vec3(.34, .51, .55) * pow(1. - facing, 8.);
  gl_FragColor = vec4(color, 1. - smoothstep(1. - aa, 1. + aa, r));
}`;

export type WaterFrame = {
  time: number; waveAge: number; agitation: number; pressure: number;
  x: number; y: number; driftX: number; driftY: number;
};

export function createWaterRenderer(canvas: HTMLCanvasElement, scene: HTMLImageElement) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, premultipliedAlpha: false });
  if (!gl) return null;
  function compile(kind: number, source: string) {
    const shader = gl!.createShader(kind)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    return shader;
  }
  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram()!;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scene);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const uniforms = (name: string) => gl.getUniformLocation(program, name);
  const time = uniforms("time"), age = uniforms("waveAge"), agitation = uniforms("agitation"),
    pressure = uniforms("pressure"), contact = uniforms("contact"), drift = uniforms("drift"),
    resolution = uniforms("resolution");
  return {
    resize(size: number) {
      const pixels = Math.max(1, Math.min(800, Math.round(size * Math.min(devicePixelRatio, 1.65))));
      canvas.width = canvas.height = pixels;
      gl.viewport(0, 0, pixels, pixels);
      gl.uniform1f(resolution, pixels);
    },
    draw(frame: WaterFrame) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time, frame.time);
      gl.uniform1f(age, frame.waveAge);
      gl.uniform1f(agitation, frame.agitation);
      gl.uniform1f(pressure, frame.pressure);
      gl.uniform2f(contact, frame.x, frame.y);
      gl.uniform2f(drift, frame.driftX, frame.driftY);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
