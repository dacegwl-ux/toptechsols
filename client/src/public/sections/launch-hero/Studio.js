// Orthographic product stage. Project the approved surfaces onto meshes,
// independent pivots and a rotating sphere. The unit frame is 1200 by 1000.
import * as T from "three";
import { angle, lift, zoom } from "./motion";
import { modelY } from "./opening";
import { frames, homes, movement, parts, relief } from "./parts";

function materialTexture(image) {
  const map = new T.Texture(image);
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

function surface(name, image, planet) {
  const [x, y, w, h] = frames[name];
  const geo = new T.PlaneGeometry(
    w,
    h,
    Math.max(4, Math.ceil(w / 7)),
    Math.max(4, Math.ceil(h / 7)),
  );
  const pos = geo.getAttribute("position");
  for (let k = 0; k < pos.count; k++) {
    const u = x + w / 2 + pos.getX(k),
      v = y + h / 2 - pos.getY(k);
    pos.setXYZ(k, u, -v, relief(name, u, v));
  }
  geo.computeVertexNormals();
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      planet: { value: planet },
      spin: { value: 0 },
      art: { value: materialTexture(image) },
      strength: { value: 1 },
      light: { value: 0 },
      arc: { value: 0 },
      tilt: { value: 0 },
      tap: { value: 0 },
    },
    vertexShader: `
    varying vec2 coord;
    varying vec2 point;
    varying float edge;
    uniform float arc;
    void main(){
     coord=uv;
     edge=(normalMatrix*normal).x;
     vec2 p=vec2(position.x,-position.y)-vec2(709.,556.);
     point=vec2(709.,556.)+mat2(cos(arc),sin(arc),-sin(arc),cos(arc))*p;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec2 coord;
    varying vec2 point;
    varying float edge;
    uniform float strength,light,tilt,tap;
    uniform sampler2D art;
    uniform sampler2D planet;
    uniform float spin;
    void main(){
      vec4 col=texture2D(art,coord);
      ${name === "arrow" ? "col.a*=smoothstep(854.,876.,point.x);" : ""}
      ${
        name === "loupe"
          ? `
        vec2 lensDelta=point-vec2(783.,958.);
        float radius=length(lensDelta/vec2(88.,83.));
        vec2 local=(lensDelta*(.60+.115*radius*radius)+vec2(-121.,66.))/vec2(236.,242.5);
        float curvature=sqrt(max(.005,1.-dot(local,local)));
        vec2 coordSphere=vec2(.361111+atan(local.x,curvature)/6.2831853-spin/6.2831853,.5-asin(local.y)/3.14159265);
        float turning=smoothstep(.02,.35,abs(sin(spin*.5)));
        float inside=turning*(1.-smoothstep(.91,.996,radius));
        vec3 focus=texture2D(planet,coordSphere).rgb;
        col.rgb=mix(col.rgb,focus*vec3(.84,.96,1.)+vec3(.035,.071,.142),inside*.85);
      `
          : ""
      }
      ${
        name === "browser"
          ? `float dist=distance(point,vec2(688.,390.));
        float ring=1.-smoothstep(2.,5.,abs(dist-(9.+tap*60.)));
        col.rgb=mix(col.rgb,vec3(0.63,0.94,1.),ring*sin(tap*3.14159265));`
          : ""
      }
      float glint=pow(max(0.,1.-abs(coord.x+.32*coord.y-.59+tilt*1.8+edge*.12)),11.);
      col.rgb=col.rgb*(1.+light)+vec3(.64,.86,1.)*glint*abs(tilt)*.39;
      gl_FragColor=vec4(col.rgb,col.a*strength);
    }`,
  });
  return new T.Mesh(geo, mat);
}

function world(image) {
  const map = materialTexture(image);
  map.wrapS = T.RepeatWrapping;
  const geo = new T.SphereGeometry(1, 112, 76);
  const mat = new T.ShaderMaterial({
    uniforms: { art: { value: map } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
    varying vec3 local;
    varying vec3 viewN;
    void main(){
      local=position;
      viewN=normalize(normalMatrix*normal);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    varying vec3 local;
    varying vec3 viewN;
    uniform sampler2D art;
    void main(){
      vec3 p=normalize(local);
      vec2 uv=vec2(.361111111+atan(p.x,p.z)/6.283185307,.5+asin(clamp(p.y,-1.,1.))/3.14159265);
      vec3 color=texture2D(art,uv).rgb;
      vec3 n=normalize(viewN);
      float fresnel=pow(1.-max(n.z,0.),3.);
      float spec=pow(max(0.,dot(n,normalize(vec3(-.49,.56,.74)))),32.);
      color=color*(.93+.07*n.z)+vec3(.26,.51,.87)*fresnel*.65+vec3(.88,.96,1.)*spec*.21;
      gl_FragColor=vec4(color,1.);
    }`,
  });
  const obj = new T.Mesh(geo, mat);
  obj.scale.set(236, 242.5, 236);
  return obj;
}

export function setup(canvas, images) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-600, 600, 500, -500, 0.1, 4000);
  cam.position.z = 1800;
  const map = materialTexture(images.planet);
  map.wrapS = T.RepeatWrapping;
  const rigs = parts.map((names, i) => {
    const root = new T.Group();
    scene.add(root);
    const objects = names.map((name, j) => {
      const pivot = new T.Group(),
        obj =
          name === "planet"
            ? world(images.planet)
            : surface(name, images[name], map);
      obj.renderOrder = i * 20 + j;
      root.add(pivot);
      pivot.add(obj);
      return { name, obj, pivot };
    });
    return { root, objects };
  });
  function size(w, h) {
    renderer.setSize(w, h, false);
  }
  function render(levels, clock, tilts, opening, clocks) {
    rigs.forEach(({ root, objects }, i) => {
      const [cx, cy, scale] = homes[i];
      const a = levels[i],
        travel = opening?.models[i];
      const cycle = angle(i, clock);
      const rise = Math.sin(cycle) * (opening?.idle ?? 1);
      const shift = (lift(rise) * 1000 * 0.894427) / 13.7;
      const yaw =
        tilts[i].yaw +
        (travel?.yaw ?? 0) +
        Math.sin(cycle + 0.56) * 0.022 * (opening?.idle ?? 1);
      const pitch = tilts[i].pitch + (travel?.pitch ?? 0);
      root.position.set(
        (i % 2 ? 333.6 : -333.6) + (travel?.x ?? 0) * 1200,
        500 - modelY[i] * 1000 - (travel?.y ?? 0) * 1000 + shift,
        0,
      );
      root.scale.setScalar(scale * (travel?.scale ?? 1) * zoom(a));
      root.rotation.set(pitch, yaw, travel?.roll ?? 0, "YXZ");
      const pose = movement(i, clocks[i], clock, a);
      objects.forEach(({ name, obj, pivot }) => {
        const state = pose[name];
        pivot.position.set(state.x + state.dx - cx, cy - state.y - state.dy, 0);
        pivot.rotation.z = -state.angle;
        pivot.scale.setScalar(state.scale);
        pivot.visible = state.alpha > 0.001;
        if (name === "planet") {
          obj.rotation.y = state.spin;
          obj.position.z = -93;
        } else {
          obj.position.set(-state.x, state.y, 0);
          const u = obj.material.uniforms;
          u.light.value = state.light;
          u.strength.value = state.alpha;
          u.tilt.value = yaw;
          if (name === "loupe") u.spin.value = pose.planet.spin;
          if (name === "arrow") u.arc.value = state.angle;
          if (name === "browser") u.tap.value = pose.pointer.ripple;
        }
      });
    });
    renderer.render(scene, cam);
  }
  function dispose() {
    scene.traverse((node) => {
      if (!node.isMesh) return;
      node.material.uniforms.art.value.dispose();
      node.material.dispose();
      node.geometry.dispose();
    });
    map.dispose();
    renderer.dispose();
  }
  return { size, render, dispose };
}
