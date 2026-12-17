import { liveSkin } from './skin.js'
// A continuous skin over the shoulders, neck and skull. Vertices are in portrait UV space.
// Canvas is optional. The DOM underneath is also the fallback for software-only browsers.
export function makeRig(cast) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  })
  if (!gl) return null
  const vertex = `
 attribute vec2 uv;
 varying vec2 v;
 uniform vec4 motion;
 uniform vec4 air;
 uniform float speech;
 uniform float young;
 uniform vec4 face;
 void main(){
  v=uv;
  float y=uv.y, x=uv.x-.5;
  float neck=mix(.36,.414,young);
  float rigid=1.-smoothstep(neck-.018,neck+.087,y);
  float chest=(1.-rigid)*(1.-smoothstep(.40,.95,y));
  float hair=(1.-smoothstep(.04,.21,y));
  vec2 d=vec2(x,y-neck);
  float a=motion.x;
  vec2 head=mat2(cos(a),sin(a),-sin(a),cos(a))*d-d;
  head+=vec2(motion.y,motion.z);
  vec2 p=uv+rigid*head;
  p+=chest*vec2(.29*motion.y + x*air.x*.008,-.0045*air.x+.21*motion.z+x*motion.x*.095);
  p.x+=hair*(air.y+.002*air.z*sin(22.*x+air.w*2.));
  p.y+=hair*.0016*air.z*cos(air.w*2.+x*29.);
  float eyeH=mix(.225,.271,young);
  vec2 eyes=vec2((abs(x-.004)-.051)*25.,(y-eyeH+x*.065)*46.);
  float focus=exp(-dot(eyes,eyes)*1.55);
  p.x+=focus*motion.w*.0032;
  // Upper lids lead the blink, then the lower lid releases.
  p.y+=(eyeH-y)*focus*face.w*.34;
  float collar=smoothstep(.34,.46,y)*(1.-smoothstep(.54,.87,y));
  p.x-=x*collar*.040;
  p.y+=collar*abs(x)*.011;
  p.y+=.008*smoothstep(.30,.38,y)*(1.-smoothstep(.38,.46,y))*(1.-smoothstep(.05,.11,abs(x)));
  p.y+=focus*face.w*.004;
  float lip=mix(.314,.36,young);
  vec2 mouth=vec2((x-.007)*21.,(y-lip)*51.);
  p.y+=exp(-dot(mouth,mouth))*(.001*air.x);
  float jaw=exp(-(y-lip-.023)*(y-lip-.023)*900.-x*x*200.);

  gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);
 }`
  const fragment = `
 precision highp float;
 varying vec2 v;
 uniform float young;
 uniform vec4 face;
 uniform sampler2D base;
 uniform sampler2D atlas;
 uniform sampler2D reading;
 uniform float look;
 uniform float speech;
 vec3 feature(vec2 uv,float idx,vec3 neutral){
  if(idx<.5)return neutral;
  vec2 cell=vec2(mod(idx,3.),floor(idx/3.));
  return texture2D(atlas,(cell+uv)/3.).rgb;
 }
 void main(){
   vec4 body=texture2D(base,v);
   vec3 rgb=body.rgb/max(.0001,body.a);
   if(v.y<.45&&abs(v.x-.5)<.155){
    vec2 pivot=mix(vec2(.503,.225),vec2(.504,.27),young);
    vec2 scale=mix(vec2(.36,.364),vec2(.394,.396),young);
    float theta=mix(.067,.029,young);
    vec2 f=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*(v-pivot)/scale+mix(vec2(.516,.426),vec2(.534,.474),young);
    float edge=1.-smoothstep(.63,1.,length((f-vec2(.527,.547))/vec2(.326,.316)));
    vec3 prev=feature(f,face.x,rgb);
    vec3 next=feature(f,face.y,rgb);
    // Let the eyes settle a fraction before the corners of the mouth.
    float ease=smoothstep(.16,.54,face.z);
    float change=mix(ease,smoothstep(.49,.86,face.z),smoothstep(.50,.64,f.y));
    // Keep the bridge of the nose stable when expression plates change.
    float bridge=1.-smoothstep(.018,.069,length((f-vec2(.523,.555))*vec2(1.25,.8)));
    rgb=mix(rgb,mix(prev,next,change),edge*(1.-.82*bridge));
    // Move the lip corners less than the jaw. Keep the original teeth and lip line.
    vec2 lip=v-vec2(.507,mix(.314,.36,young));
    lip.y+=.06*lip.x;
    float speaking=(1.-smoothstep(.002,.031,abs(lip.x)))*speech*(1.-mix(min(1.,face.x),min(1.,face.y),change));
    float opening=(1.-smoothstep(.0004,.0015+.0018*speaking,abs(lip.y-.001*speaking)))*speaking;
    rgb=mix(rgb,vec3(.32,.107,.088),opening*.5);
    vec2 eye=v-pivot;
    eye.y+=eye.x*.067;
    float mask=1.-smoothstep(.56,1.,length(vec2((abs(eye.x)-.052)/.052,eye.y/.039)));
    vec3 lid=feature(f+vec2(0.,.044),7.,rgb);
    float settle=smoothstep(.08,.34,face.z)*(1.-smoothstep(.34,.62,face.z));
    float blink=max(face.w,.8*settle*step(.5,abs(face.x-face.y)));
    rgb=mix(rgb,lid,blink*mask);
    rgb=mix(rgb,texture2D(reading,v+vec2(.003,.008)).rgb,look*mask);
   }
   gl_FragColor=vec4(rgb*body.a,body.a);
 }`
  try {
    const { pr, count } = portraitMesh(gl, vertex, fragment)
    const skin = liveSkin(gl, pr, canvas)
    const loc = Object.fromEntries(
      ['face', 'motion', 'air', 'young', 'look', 'base', 'atlas', 'reading'].map((k) => [
        k,
        gl.getUniformLocation(pr, k),
      ]),
    )
    let drawn,
      requested,
      was = 0,
      goal = 0,
      change = 0
    const cache = new Map()
    function form(young) {
      requested = young
      skin.load(young ? 'youngbody' : 'adultbody')
      if (!cache.has(young))
        cache.set(
          young,
          Promise.all(
            ['body', '-faces', 'read'].map(async (stem) => {
              const key = (young ? 'young' : 'adult') + stem,
                im = new Image()
              im.src = window.artURL?.[key] || 'assets/' + key + '.webp'
              await im.decode()
              return im
            }),
          ),
        )
      canvas.hidden = true
      cast.classList.remove('rigged')
      cache
        .get(young)
        .then((images) => {
          if (young !== requested || gl.isContextLost()) return
          const size = Math.min(1100, Math.ceil(cast.clientWidth * Math.min(devicePixelRatio, 1.5)))
          canvas.width = canvas.height = Math.max(640, size)
          gl.viewport(0, 0, canvas.width, canvas.height)
          images.forEach((img, i) => {
            gl.activeTexture(gl.TEXTURE0 + i)
            const tex = gl.createTexture()
            gl.bindTexture(gl.TEXTURE_2D, tex)
            if (drawn) gl.deleteTexture(drawn[i])
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
            gl.uniform1i([loc.base, loc.atlas, loc.reading][i], i)
          })
          drawn = images.map((_, i) => {
            gl.activeTexture(gl.TEXTURE0 + i)
            return gl.getParameter(gl.TEXTURE_BINDING_2D)
          })
          gl.uniform1f(loc.young, +young)
          was = goal = 0
          canvas.hidden = false
        })
        .catch(() => cast.classList.remove('rigged'))
    }
    canvas.className = 'skin'
    cast.insertBefore(canvas, cast.firstChild)
    canvas.addEventListener('webglcontextlost', () => {
      canvas.hidden = true
      cast.classList.remove('rigged')
    })
    const speechLocation = gl.getUniformLocation(pr, 'speech')
    function draw(t, rot, x, y, aim, breath, hair, still, emo, blink, look, speech) {
      if (!drawn || canvas.hidden) return
      if (goal !== emo) {
        was = t - change > 0.145 ? goal : was
        goal = emo
        change = t
      }
      const mix = still ? 1 : Math.min(1, (t - change) / 0.38)
      skin.pose([
        rot * 5,
        rot * 8,
        x / 0.011,
        y / 0.022,
        breath,
        hair / 0.006 + 0.15 * Math.sin(t * 2) * !still,
        0,
        aim,
        blink,
        0,
        emo === 1 ? 0.85 : emo === 2 ? 0.45 : 0,
      ])
      gl.uniform4f(loc.face, was, goal, mix * mix * (3 - 2 * mix), blink)
      gl.uniform4f(loc.motion, rot, x, y, aim)
      gl.uniform4f(loc.air, breath, hair, still ? 0 : 1, t)
      gl.uniform1f(loc.look, look)
      gl.uniform1f(speechLocation, speech)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0)
      if (!cast.classList.contains('rigged')) cast.classList.add('rigged')
    }
    return { form, draw }
  } catch (e) {
    console.warn('使用分层立绘', e)
    return null
  }
}

export function portraitMesh(gl, vertex, fragment) {
  vertex =
    'attribute vec2 bound;uniform float weight;\n' +
    vertex.replace('gl_Position=', 'p=mix(p,bound,weight);gl_Position=')
  const pr = gl.createProgram()
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(pr, sh)
  }
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr))
  gl.useProgram(pr)
  const points = [],
    indices = [],
    n = 90
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      points.push(i / n, j / n)
      const a = j * (n + 1) + i
      if (i < n && j < n) indices.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1)
    }
  for (const [target, data] of [
    [gl.ARRAY_BUFFER, new Float32Array(points)],
    [gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices)],
  ]) {
    gl.bindBuffer(target, gl.createBuffer())
    gl.bufferData(target, data, gl.STATIC_DRAW)
  }
  const a = gl.getAttribLocation(pr, 'uv')
  gl.enableVertexAttribArray(a)
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  return { pr, count: indices.length }
}
