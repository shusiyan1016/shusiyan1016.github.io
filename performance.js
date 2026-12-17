import { captionMouth, followVoice } from './diction.js'
import { liveSkin } from './skin.js'
import { portraitMesh } from './rig.js'
import { links } from './links.js'

// One score per line, with a short action on top of a sustained attitude.
export function direction(p, state) {
  const listening = p.who === 'user'
  if (p.choice) return ['等待', 0.033, 0.002, 0, 0]
  if (p.pose === 'meeting') {
    if (/歪|等一下|扶耳/.test(p.line)) return ['扶耳', -0.066, 0.011, 1, 0.36]
    return state.reply === 2 ? ['招呼', 0.032, 0.008, 0.6, 0.12] : ['挥手', 0.052, -0.004, 1, 0.15]
  }
  if (/喜欢你|舍不得|当面|我也喜欢/.test(p.line)) return ['告白', -0.014, 0.002, 0.1, 1]
  if (/敢上来|紧张|袖子|害怕|躲开/.test(p.line)) return ['紧张', 0.046, 0.009, -0.6, 0.5]
  if (/想见你|下次|明天|继续|多陪/.test(p.line)) return ['安心', -0.023, 0.006, 0, 0.54]
  if (p.pose === 'date') return ['笑眼', -0.044, -0.005, 0, 0.34]
  if (listening) return ['倾听', 0.043, 0.006, -0.24, 0.16]
  if (/借你的手|好想|羡慕|要是你/.test(p.line)) return ['试探', 0.027, 0.005, -0.1, 0.74]
  if (/买票|摊开|折窄/.test(p.line)) return ['递票', -0.022, -0.003, 1, 0.16]
  return ['注视', -0.009, 0, 0, 0.1]
}
const sceneVertex = `
attribute vec2 uv;
varying vec2 v;
uniform vec4 drive; // lean, nod, breath, wrist
uniform vec4 face; // mouth, smile, glance, head lag
uniform vec4 mouth;
uniform float outfit;
void main(){
 v=uv;
 vec2 p=uv;
 float hood=1.-step(.5,outfit);
 float ticket=step(.5,outfit)*(1.-step(1.5,outfit));
 float arm=hood*(1.-smoothstep(.265,.42,uv.x))*smoothstep(.135,.235,uv.y)*(1.-smoothstep(.42,.67,uv.y));
 float card=ticket*smoothstep(.17,.34,uv.x)*(1.-smoothstep(.46,.59,uv.x))*smoothstep(.274,.346,uv.y)*(1.-smoothstep(.52,.71,uv.y));
 float skull=(1.-smoothstep(.27,.405,uv.y))*(1.-arm);
 float torso=(1.-smoothstep(.36,.96,uv.y));
 vec2 delta=(uv-vec2(.524,.324))*vec2(1.,1.5);
 float a=drive.x;
 vec2 spin=mat2(cos(a),sin(a),-sin(a),cos(a))*delta-delta;
 p+=skull*(spin*vec2(1.,.66667)+vec2(face.z*.006,drive.y));
 p+=torso*vec2(.007*drive.z*(uv.x-.5)+.135*a,-.005*drive.z+.18*drive.y);
 float fringe=(1.-smoothstep(.07,.19,uv.y))*(1.-hood);
 p.x+=fringe*face.w*(.65+.35*cos(uv.x*42.));
 vec2 wrist=(uv-vec2(.205,.413))*vec2(1.,1.5);
 float w=drive.w*.23;
 p+=arm*(mat2(cos(w),sin(w),-sin(w),cos(w))*wrist-wrist)*vec2(1.,.66667);
 p+=card*drive.w*vec2(.014,-.019);
 vec2 lip=uv-mouth.xy;
 lip.y+=lip.x*mouth.z;
 float seal=exp(-pow(abs(lip.x)*25.,2.)-pow(abs(lip.y)*89.,2.));
 float corners=exp(-pow(abs(abs(lip.x)-.036)*65.,2.)-pow(abs(lip.y)*83.,2.));
 p.y-=corners*.004*face.y;
 float chin=exp(-pow(abs(lip.x)*14.,2.)-pow(abs(lip.y-.022)*43.,2.));

 gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
}`
const sceneFragment = `
precision highp float;
varying vec2 v;
uniform sampler2D base, closed;
uniform vec4 eyes, mouth, face;
uniform vec2 mood;
void main(){
 float side=step((eyes.x+eyes.z)*.5,v.x);
 vec2 d=v-mix(eyes.xy,eyes.zw,side);
 vec2 point=v;
 float iris=1.-smoothstep(.003,.018,length(d*vec2(1.,1.6)));
 point.x-=iris*face.z*.003;
 vec2 lip=v-mouth.xy;
 lip.y+=lip.x*mouth.z;
 float opening=face.x*(1.-smoothstep(.004,.036,abs(lip.x)));
 float gap=opening*.0029;
 float radius=1.-smoothstep(.004,.014,abs(lip.y));
 point.y-=sign(lip.y)*min(abs(lip.y),gap)*radius;
 vec4 color=texture2D(base,point);
 float inside=mouth.w*(1.-smoothstep(.0,.0015,abs(lip.y)-gap))*opening;
 color.rgb=mix(color.rgb,vec3(.25,.073,.078),inside*.70);
 // Closed lashes come from the matching painted smile, aligned to the two eye corners.
 vec2 offset=vec2(d.x,d.y+(mouth.z-.165)*d.x);
 vec2 lash=mix(vec2(.435,.176),vec2(.549,.154),side)+offset+vec2(0.,-.003);
 float lid=(1.-smoothstep(.58,1.,length(vec2(d.x/.044,(d.y+mouth.z*d.x)/.014))))*mood.x;
 color.rgb=mix(color.rgb,texture2D(closed,lash).rgb,lid);
 vec2 cheek=(d-vec2(0.,.024))*vec2(19.,47.);
 color.rgb+=mood.y*exp(-dot(cheek,cheek))*vec3(.075,-.044,-.025)*color.a;
 gl_FragColor=color;
}`
const poses = {
  meeting: [0, [0.479, 0.192, 0.578, 0.184], [0.544, 0.251, 0.105, 0]],
  tickets: [1, [0.434, 0.19, 0.544, 0.172], [0.517, 0.249, 0.168, 1]],
  date: [2, [0.435, 0.176, 0.549, 0.154], [0.526, 0.228, 0.202, 0]],
}
export function sceneActor(reduced) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl', {
    depth: false,
    antialias: false,
    alpha: true,
    powerPreference: 'low-power',
  })
  if (!gl) return null
  const { pr, count } = portraitMesh(gl, sceneVertex, sceneFragment)
  const skin = liveSkin(gl, pr, canvas)
  const loc = (k) => gl.getUniformLocation(pr, k)
  const [drive, face, eyes, mouth, outfit, mood] = [
    'drive',
    'face',
    'eyes',
    'mouth',
    'outfit',
    'mood',
  ].map(loc)
  gl.uniform1i(loc('base'), 0)
  gl.uniform1i(loc('closed'), 1)
  canvas.width = Math.min(880, Math.max(480, Math.round(innerHeight * devicePixelRatio * 0.73)))
  canvas.height = canvas.width * 1.5
  gl.viewport(0, 0, canvas.width, canvas.height)
  const cache = {}
  function texture(id, img) {
    return (cache[id] ??= (async () => {
      if (!img) {
        img = new Image()
        img.src = window.artURL?.[id] || 'assets/' + id + '.webp'
      }
      await img.decode()
      const tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
        gl.texParameteri(gl.TEXTURE_2D, a, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      return tex
    })())
  }
  let current,
    frame,
    prev = 0,
    rot = 0,
    nod = 0,
    mouthCue = () => 0,
    opening = 0,
    arm = 0,
    blush = 0,
    lag = 0,
    look = 0,
    started,
    score,
    line,
    nextBlink = 0,
    target = 0
  const clip = (x) => Math.max(0, Math.min(1, x))
  function tick(now) {
    if (!current || gl.isContextLost()) return
    frame = requestAnimationFrame(tick)
    if (document.hidden || now - prev < 21) return
    const dt = Math.min(0.08, (now - prev) / 1000)
    prev = now
    const age = (now - started) / 1000,
      t = now / 1000
    const [kind, angle, down, wrist, warm] = score
    const mix = (a, b, k = 5) => a + (b - a) * (1 - Math.exp(-dt * k))
    const pulse = Math.sin(Math.PI * clip(age / 1.38)) ** 2
    const happy = kind === '笑眼',
      confess = kind === '告白',
      wait = kind === '等待'
    const beat = happy ? Math.sin(age * 13) * Math.exp(-age * 2) : 0
    const breath = Math.sin(1.68 * t + 0.24 * Math.sin(t * 0.65))
    const old = rot
    rot = mix(rot, angle + 0.015 * Math.sin(t * 1.24) + beat * 0.028 + target * 0.027)
    lag = mix(lag, (old - rot) * 1.35, 7)
    nod = mix(nod, down + beat * 0.022 + pulse * (confess ? 0.014 : 0.006), 8)
    blush = mix(blush, warm, 2.3)
    look = mix(
      look,
      target + (confess ? -0.76 * pulse : wait ? 0.55 * Math.sin(t) : Math.sin(t * 1.66) * 0.25),
      9,
    )
    const wave = kind === '挥手' || kind === '招呼'
    arm = mix(
      arm,
      wrist *
        (wave
          ? Math.sin(8.6 * age) * clip((2 - age) * 2)
          : kind === '扶耳'
            ? 0.98 * pulse
            : 0.62 + 0.38 * pulse),
      wave ? 16 : 6,
    )
    // The meeting texture includes the hood in the old wrist mask.
    if (line.pose === 'meeting') arm = 0
    if (now > nextBlink + 195) nextBlink = now + 2200 + Math.random() * 2600
    const blink = clip((now - nextBlink) / 65) * clip((nextBlink + 195 - now) / 112)
    const targetMouth =
      line.who === '树年' && line.pose === 'tickets'
        ? (links.level() ?? (links.output ? 0 : mouthCue(age * 1000)))
        : 0
    const talking = (opening = followVoice(opening, targetMouth, dt))
    skin.pose([
      rot * 6,
      rot * 8,
      look * 0.65,
      nod / 0.022,
      breath,
      lag / 0.006 + 0.35 * Math.sin(2.7 * t),
      0,
      look,
      line.pose === 'date' ? 0 : blink,
      arm,
      blush,
    ])
    gl.uniform4f(drive, rot, nod, breath, arm)
    gl.uniform4f(face, talking, blush, look, lag + 0.0024 * Math.sin(2.7 * t))
    gl.uniform2f(mood, line.pose === 'date' ? 0 : blink, blush)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0)
  }
  function detach() {
    cancelAnimationFrame(frame)
    current?.classList.remove('animated')
    current = null
    canvas.remove()
  }
  canvas.addEventListener('webglcontextlost', detach)
  return {
    async show(node, p, state) {
      score = direction(p, state)
      line = p
      opening = 0
      mouthCue = captionMouth(p.line)
      started = performance.now()
      target = 0
      if (node) node.dataset.expression = score[0]
      if (reduced() || !node) return detach()
      if (current === node) return
      detach()
      current = node
      skin.load(p.pose)
      const [id, e, m] = poses[p.pose]
      try {
        const images = await Promise.all([
          texture(p.pose, node.querySelector('img')),
          texture('date'),
        ])
        if (current !== node || gl.isContextLost()) return
        images.forEach((tex, i) => {
          gl.activeTexture(gl.TEXTURE0 + i)
          gl.bindTexture(gl.TEXTURE_2D, tex)
        })
        gl.uniform1f(outfit, id)
        gl.uniform4fv(eyes, e)
        gl.uniform4fv(mouth, m)
        node.append(canvas)
        prev = 0
        nextBlink = performance.now() + 1200
        tick(performance.now())
        node.classList.add('animated')
      } catch {
        if (current === node) detach()
      }
    },
    aim(v) {
      target = Math.max(-1, Math.min(1, v))
    },
    close() {
      detach()
      skin.free()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
