import{a as e,n as t,t as n}from"./jsx-runtime-CXCudH8Z.js";import{A as r,K as i,N as a,Q as o,R as s,Z as c,a as l,b as u,i as d,nt as f,p,rt as m,s as h,t as g,v as _,w as v,x as y}from"./react-three-fiber.esm-DDqzMFpd.js";import{t as b}from"./extends-CvVTau-c.js";import{n as x,t as S}from"./Lightformer-By3-k3ZP.js";function C(e,t,n,a){var s;return s=class extends i{constructor(r){super({vertexShader:t,fragmentShader:n,...r});for(let t in e)this.uniforms[t]=new c(e[t]),Object.defineProperty(this,t,{get(){return this.uniforms[t].value},set(e){this.uniforms[t].value=e}});this.uniforms=o.clone(this.uniforms),a?.(this)}},s.key=r.generateUUID(),s}var w=e(t());function T(e,t,n){let r=h(e=>e.size),i=h(e=>e.viewport),a=typeof e==`number`?e:r.width*i.dpr,o=typeof t==`number`?t:r.height*i.dpr,s=(typeof e==`number`?n:e)||{},{samples:c=0,depth:l,...d}=s,f=l??s.depthBuffer,p=w.useMemo(()=>{let e=new m(a,o,{minFilter:v,magFilter:v,type:y,...d});return f&&(e.depthTexture=new _(a,o,u)),e.samples=c,e},[]);return w.useLayoutEffect(()=>{p.setSize(a,o),c&&(p.samples=c)},[c,p,a,o]),w.useEffect(()=>()=>p.dispose(),[]),p}var E=C({},`void main() { }`,`void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0); discard;  }`),D=class extends a{constructor(e=6,t=!1){super(),this.uniforms={chromaticAberration:{value:.05},transmission:{value:0},_transmission:{value:1},transmissionMap:{value:null},roughness:{value:0},thickness:{value:0},thicknessMap:{value:null},attenuationDistance:{value:1/0},attenuationColor:{value:new p(`white`)},anisotropicBlur:{value:.1},time:{value:0},distortion:{value:0},distortionScale:{value:.5},temporalDistortion:{value:0},buffer:{value:null}},this.onBeforeCompile=n=>{n.uniforms={...n.uniforms,...this.uniforms},(this.anisotropy??0)>0&&(n.defines.USE_ANISOTROPY=``),t?n.defines.USE_SAMPLER=``:n.defines.USE_TRANSMISSION=``,n.fragmentShader=`
      uniform float chromaticAberration;         
      uniform float anisotropicBlur;      
      uniform float time;
      uniform float distortion;
      uniform float distortionScale;
      uniform float temporalDistortion;
      uniform sampler2D buffer;

      vec3 random3(vec3 c) {
        float j = 4096.0*sin(dot(c,vec3(17.0, 59.4, 15.0)));
        vec3 r;
        r.z = fract(512.0*j);
        j *= .125;
        r.x = fract(512.0*j);
        j *= .125;
        r.y = fract(512.0*j);
        return r-0.5;
      }

      uint hash( uint x ) {
        x += ( x << 10u );
        x ^= ( x >>  6u );
        x += ( x <<  3u );
        x ^= ( x >> 11u );
        x += ( x << 15u );
        return x;
      }

      // Compound versions of the hashing algorithm I whipped together.
      uint hash( uvec2 v ) { return hash( v.x ^ hash(v.y)                         ); }
      uint hash( uvec3 v ) { return hash( v.x ^ hash(v.y) ^ hash(v.z)             ); }
      uint hash( uvec4 v ) { return hash( v.x ^ hash(v.y) ^ hash(v.z) ^ hash(v.w) ); }

      // Construct a float with half-open range [0:1] using low 23 bits.
      // All zeroes yields 0.0, all ones yields the next smallest representable value below 1.0.
      float floatConstruct( uint m ) {
        const uint ieeeMantissa = 0x007FFFFFu; // binary32 mantissa bitmask
        const uint ieeeOne      = 0x3F800000u; // 1.0 in IEEE binary32
        m &= ieeeMantissa;                     // Keep only mantissa bits (fractional part)
        m |= ieeeOne;                          // Add fractional part to 1.0
        float  f = uintBitsToFloat( m );       // Range [1:2]
        return f - 1.0;                        // Range [0:1]
      }

      // Pseudo-random value in half-open range [0:1].
      float randomBase( float x ) { return floatConstruct(hash(floatBitsToUint(x))); }
      float randomBase( vec2  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float randomBase( vec3  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float randomBase( vec4  v ) { return floatConstruct(hash(floatBitsToUint(v))); }
      float rand(float seed) {
        float result = randomBase(vec3(gl_FragCoord.xy, seed));
        return result;
      }

      const float F3 =  0.3333333;
      const float G3 =  0.1666667;

      float snoise(vec3 p) {
        vec3 s = floor(p + dot(p, vec3(F3)));
        vec3 x = p - s + dot(s, vec3(G3));
        vec3 e = step(vec3(0.0), x - x.yzx);
        vec3 i1 = e*(1.0 - e.zxy);
        vec3 i2 = 1.0 - e.zxy*(1.0 - e);
        vec3 x1 = x - i1 + G3;
        vec3 x2 = x - i2 + 2.0*G3;
        vec3 x3 = x - 1.0 + 3.0*G3;
        vec4 w, d;
        w.x = dot(x, x);
        w.y = dot(x1, x1);
        w.z = dot(x2, x2);
        w.w = dot(x3, x3);
        w = max(0.6 - w, 0.0);
        d.x = dot(random3(s), x);
        d.y = dot(random3(s + i1), x1);
        d.z = dot(random3(s + i2), x2);
        d.w = dot(random3(s + 1.0), x3);
        w *= w;
        w *= w;
        d *= w;
        return dot(d, vec4(52.0));
      }

      float snoiseFractal(vec3 m) {
        return 0.5333333* snoise(m)
              +0.2666667* snoise(2.0*m)
              +0.1333333* snoise(4.0*m)
              +0.0666667* snoise(8.0*m);
      }
`+n.fragmentShader,n.fragmentShader=n.fragmentShader.replace(`#include <transmission_pars_fragment>`,`
        #ifdef USE_TRANSMISSION
          // Transmission code is based on glTF-Sampler-Viewer
          // https://github.com/KhronosGroup/glTF-Sample-Viewer
          uniform float _transmission;
          uniform float thickness;
          uniform float attenuationDistance;
          uniform vec3 attenuationColor;
          #ifdef USE_TRANSMISSIONMAP
            uniform sampler2D transmissionMap;
          #endif
          #ifdef USE_THICKNESSMAP
            uniform sampler2D thicknessMap;
          #endif
          uniform vec2 transmissionSamplerSize;
          uniform sampler2D transmissionSamplerMap;
          uniform mat4 modelMatrix;
          uniform mat4 projectionMatrix;
          varying vec3 vWorldPosition;
          vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in vec3 modelScale ) {
            // Direction of refracted light.
            // n is normalized once when the sample normal is built.
            vec3 refractionVector = refract( - v, n, 1.0 / ior );
            // The thickness is specified in local space.
            return normalize( refractionVector ) * thickness * modelScale;
          }
          float applyIorToRoughness( const in float roughness, const in float ior ) {
            // Scale roughness with IOR so that an IOR of 1.0 results in no microfacet refraction and
            // an IOR of 1.5 results in the default amount of microfacet refraction.
            return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
          }
          vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
            float framebufferLod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );            
            #ifdef USE_SAMPLER
              #ifdef texture2DLodEXT
                return texture2DLodEXT(transmissionSamplerMap, fragCoord.xy, framebufferLod);
              #else
                return texture2D(transmissionSamplerMap, fragCoord.xy, framebufferLod);
              #endif
            #else
              return texture2D(buffer, fragCoord.xy);
            #endif
          }
          vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
            const in vec3 position, const in vec3 modelScale, const in vec3 attenuationCoefficient, const in vec3 F,
            const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
            const in float attenuationDistance ) {
            vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelScale );
            vec3 refractedRayExit = position + transmissionRay;
            // Project refracted vector on the framebuffer, while mapping to normalized device coordinates.
            vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
            vec2 refractionCoords = ndcPos.xy / ndcPos.w;
            refractionCoords += 1.0;
            refractionCoords /= 2.0;
            // Sample framebuffer to get pixel the refracted ray hits.
            vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
            vec3 attenuatedColor = transmittedLight.rgb;
            if ( !isinf( attenuationDistance ) ) {
              // Apply Beer's law.
              attenuatedColor *= exp( - attenuationCoefficient * length( transmissionRay ) );
            }
            return vec4( ( 1.0 - F ) * attenuatedColor * diffuseColor, transmittedLight.a );
          }
        #endif
`),n.fragmentShader=n.fragmentShader.replace(`#include <transmission_fragment>`,`  
        // Improve the refraction to use the world pos
        material.transmission = _transmission;
        material.transmissionAlpha = 1.0;
        material.thickness = thickness;
        material.attenuationDistance = attenuationDistance;
        material.attenuationColor = attenuationColor;
        #ifdef USE_TRANSMISSIONMAP
          material.transmission *= texture2D( transmissionMap, vUv ).r;
        #endif
        #ifdef USE_THICKNESSMAP
          material.thickness *= texture2D( thicknessMap, vUv ).g;
        #endif
        
        if (material.transmission != 0.0) {
          vec3 pos = vWorldPosition;
          float runningSeed = 0.0;
          vec3 v = normalize( cameraPosition - pos );
          vec3 n = inverseTransformDirection( normal, viewMatrix );
          vec3 transmission = vec3(0.0);
          float randomCoords = rand(runningSeed++);
          float thickness_smear = thickness * max(pow(roughnessFactor, 0.33), anisotropicBlur);
          vec3 distortionNormal = vec3(0.0);
          vec3 temporalOffset = vec3(time, -time, -time) * temporalDistortion;

          vec3 modelScale = vec3(
            length( vec3( modelMatrix[ 0 ].xyz ) ),
            length( vec3( modelMatrix[ 1 ].xyz ) ),
            length( vec3( modelMatrix[ 2 ].xyz ) )
          );

          // Beer's-law coefficient
          vec3 attenuationCoefficient = vec3(0.0);
          if ( !isinf( material.attenuationDistance ) ) {
            attenuationCoefficient = -log( material.attenuationColor ) / material.attenuationDistance;
          }

          if (distortion > 0.0) {
            distortionNormal = distortion * vec3(snoiseFractal(vec3((pos * distortionScale + temporalOffset))), snoiseFractal(vec3(pos.zxy * distortionScale - temporalOffset)), snoiseFractal(vec3(pos.yxz * distortionScale + temporalOffset)));
          }
          for (float i = 0.0; i < ${e}.0; i ++) {
            vec3 sampleNorm;
            if (roughnessFactor > 0.0) {
              sampleNorm = normalize(n + roughnessFactor * roughnessFactor * 2.0 * normalize(vec3(rand(runningSeed++) - 0.5, rand(runningSeed++) - 0.5, rand(runningSeed++) - 0.5)) * pow(rand(runningSeed++), 0.33) + distortionNormal);
            } else {
              // Smooth surfaces skip four hashes, a pow, and a normalization per sample
              sampleNorm = normalize(n + distortionNormal);
            }
            float sampleProgress = (i + randomCoords) / float(${e});
            float sampleThickness = material.thickness + thickness_smear * sampleProgress;
            // Fresnel is identical for RGB; only the refracted IOR changes.
            vec3 F = EnvironmentBRDF( sampleNorm, v, material.specularColor, material.specularF90, material.roughness );
            if (chromaticAberration == 0.0) {
              // With one IOR, a single framebuffer sample supplies all RGB channels
              transmission += getIBLVolumeRefraction(
                sampleNorm, v, material.roughness, material.diffuseColor, pos, modelScale, attenuationCoefficient, F,
                viewMatrix, projectionMatrix, material.ior, sampleThickness, material.attenuationDistance
              ).rgb;
            } else {
              float aberration = chromaticAberration * sampleProgress;
              transmission.r += getIBLVolumeRefraction(
                sampleNorm, v, material.roughness, material.diffuseColor, pos, modelScale, attenuationCoefficient, F,
                viewMatrix, projectionMatrix, material.ior, sampleThickness, material.attenuationDistance
              ).r;
              transmission.g += getIBLVolumeRefraction(
                sampleNorm, v, material.roughness, material.diffuseColor, pos, modelScale, attenuationCoefficient, F,
                viewMatrix, projectionMatrix, material.ior * (1.0 + aberration), sampleThickness, material.attenuationDistance
              ).g;
              transmission.b += getIBLVolumeRefraction(
                sampleNorm, v, material.roughness, material.diffuseColor, pos, modelScale, attenuationCoefficient, F,
                viewMatrix, projectionMatrix, material.ior * (1.0 + 2.0 * aberration), sampleThickness, material.attenuationDistance
              ).b;
            }
          }
          transmission /= ${e}.0;
          totalDiffuse = mix( totalDiffuse, transmission, material.transmission );
        }\n`)},Object.keys(this.uniforms).forEach(e=>Object.defineProperty(this,e,{get:()=>this.uniforms[e].value,set:t=>this.uniforms[e].value=t}))}},O=w.forwardRef(({buffer:e,transmissionSampler:t=!1,backside:n=!1,side:r=0,transmission:i=1,thickness:a=0,backsideThickness:o=0,backsideEnvMapIntensity:s=1,samples:c=10,resolution:u,backsideResolution:f,background:p,anisotropy:m,anisotropicBlur:h,...g},_)=>{d({MeshTransmissionMaterial:D});let v=w.useRef(null),[y]=w.useState(()=>new E),x=f??u,S=T(x,x),C=T(u,u),O,k,A,j;return l(e=>{let i=v.current;if(i.uniforms.time.value=e.clock.elapsedTime,i.uniforms.buffer.value===C.texture&&!t){var c;j=(c=i.__r3f)==null||(c=c.parent)==null?void 0:c.object,j&&i.visible&&i.uniforms._transmission.value!==0&&(A=e.gl.toneMapping,O=e.scene.background,k=i.envMapIntensity,e.gl.toneMapping=0,p&&(e.scene.background=p),j.material=y,n&&(e.gl.setRenderTarget(S),e.gl.render(e.scene,e.camera),j.material=i,i.uniforms.buffer.value=S.texture,i.uniforms.thickness.value=o,i.side=1,r!==1&&(i.needsUpdate=!0),i.envMapIntensity=s),e.gl.setRenderTarget(C),e.gl.render(e.scene,e.camera),j.material=i,i.uniforms.thickness.value=a,i.side=r,n&&r!==1&&(i.needsUpdate=!0),i.uniforms.buffer.value=C.texture,i.envMapIntensity=k,e.scene.background=O,e.gl.setRenderTarget(null),e.gl.toneMapping=A)}}),w.useImperativeHandle(_,()=>v.current,[]),w.createElement(`meshTransmissionMaterial`,b({args:[c,t],ref:v},g,{buffer:e||C.texture,_transmission:i,anisotropicBlur:h??m,transmission:t?i:0,thickness:a,side:r}))}),k=w.forwardRef(({children:e,enabled:t=!0,speed:n=1,rotationIntensity:i=1,floatIntensity:a=1,floatingRange:o=[-.1,.1],autoInvalidate:s=!1,...c},u)=>{let d=w.useRef(null);w.useImperativeHandle(u,()=>d.current,[]);let f=w.useRef(Math.random()*1e4);return l(e=>{if(!t||n===0)return;s&&e.invalidate();let c=f.current+e.clock.elapsedTime;d.current.rotation.x=Math.cos(c/4*n)/8*i,d.current.rotation.y=Math.sin(c/4*n)/8*i,d.current.rotation.z=Math.sin(c/4*n)/20*i;let l=Math.sin(c/4*n)/10;l=r.mapLinear(l,-.1,.1,o?.[0]??-.1,o?.[1]??.1),d.current.position.y=l*a,d.current.updateMatrix()}),w.createElement(`group`,c,w.createElement(`group`,{ref:d,matrixAutoUpdate:!1},e))}),A=n(),j=`#635BFF`,M=`#00D4FF`,N=`#9B8CFF`;function P(e){let t=e;return()=>(t=t*16807%2147483647,(t-1)/2147483646)}function F({radius:e=1.6}){let t=(0,w.useRef)(null),{points:n,lines:i}=(0,w.useMemo)(()=>{let t=P(7),n=[];for(let t=0;t<420;t++){let r=Math.acos(1-2*(t+.5)/420),i=Math.PI*(1+Math.sqrt(5))*t;n.push(new f().setFromSphericalCoords(e,r,i))}let r=new Float32Array(n.flatMap(e=>[e.x,e.y,e.z])),i=[];for(let r=0;r<28;r++){let r=n[Math.floor(t()*420)],a=n[Math.floor(t()*420)],o=r.clone().add(a).multiplyScalar(.5).normalize().multiplyScalar(e*1.35),c=new s(r,o,a).getPoints(24);for(let e=0;e<c.length-1;e++){let t=c[e],n=c[e+1];i.push(t.x,t.y,t.z,n.x,n.y,n.z)}}return{points:r,lines:new Float32Array(i)}},[e]);return l((e,n)=>{let i=t.current;if(!i)return;let a=Math.min(n,.05);i.rotation.y+=a*.12,i.rotation.x=r.lerp(i.rotation.x,e.pointer.y*.25,.05),i.rotation.z=r.lerp(i.rotation.z,-e.pointer.x*.15,.05)}),(0,A.jsxs)(`group`,{ref:t,children:[(0,A.jsxs)(`mesh`,{children:[(0,A.jsx)(`sphereGeometry`,{args:[e*.97,48,48]}),(0,A.jsx)(`meshStandardMaterial`,{color:`#10182B`,emissive:j,emissiveIntensity:.12,roughness:.6,metalness:.3,transparent:!0,opacity:.85})]}),(0,A.jsxs)(`mesh`,{children:[(0,A.jsx)(`sphereGeometry`,{args:[e*1.001,24,16]}),(0,A.jsx)(`meshBasicMaterial`,{color:N,wireframe:!0,transparent:!0,opacity:.08})]}),(0,A.jsxs)(`points`,{children:[(0,A.jsx)(`bufferGeometry`,{children:(0,A.jsx)(`bufferAttribute`,{attach:`attributes-position`,args:[n,3]})}),(0,A.jsx)(`pointsMaterial`,{color:M,size:.03,sizeAttenuation:!0})]}),(0,A.jsxs)(`lineSegments`,{children:[(0,A.jsx)(`bufferGeometry`,{children:(0,A.jsx)(`bufferAttribute`,{attach:`attributes-position`,args:[i,3]})}),(0,A.jsx)(`lineBasicMaterial`,{color:j,transparent:!0,opacity:.7})]}),(0,A.jsxs)(`mesh`,{rotation:[Math.PI/2.3,0,0],children:[(0,A.jsx)(`torusGeometry`,{args:[e*1.5,.006,8,160]}),(0,A.jsx)(`meshBasicMaterial`,{color:M,transparent:!0,opacity:.5})]})]})}function I({count:e=600,spread:t=14}){let n=(0,w.useRef)(null),r=(0,w.useMemo)(()=>{let n=P(42),r=new Float32Array(e*3);for(let e=0;e<r.length;e++)r[e]=(n()-.5)*t;return r},[e,t]);return l((e,t)=>{n.current&&(n.current.rotation.y+=Math.min(t,.05)*.02)}),(0,A.jsxs)(`points`,{ref:n,children:[(0,A.jsx)(`bufferGeometry`,{children:(0,A.jsx)(`bufferAttribute`,{attach:`attributes-position`,args:[r,3]})}),(0,A.jsx)(`pointsMaterial`,{color:N,size:.025,transparent:!0,opacity:.7,sizeAttenuation:!0})]})}function L({position:e,geometry:t,color:n,scale:r=1}){let i=(0,w.useRef)(null);return l((e,t)=>{let n=i.current;n&&(n.rotation.x+=t*.2,n.rotation.y+=t*.3)}),(0,A.jsx)(k,{speed:1.6,rotationIntensity:.6,floatIntensity:1.4,children:(0,A.jsxs)(`mesh`,{ref:i,position:e,scale:r,children:[t===`ico`&&(0,A.jsx)(`icosahedronGeometry`,{args:[.5,0]}),t===`torus`&&(0,A.jsx)(`torusKnotGeometry`,{args:[.32,.11,96,16]}),t===`oct`&&(0,A.jsx)(`octahedronGeometry`,{args:[.5,0]}),t===`box`&&(0,A.jsx)(`boxGeometry`,{args:[.9,.6,.04]}),(0,A.jsx)(O,{backside:!1,samples:4,resolution:256,thickness:.4,roughness:.15,chromaticAberration:.2,anisotropy:.2,color:n})]})})}function R(){return(0,A.jsxs)(A.Fragment,{children:[(0,A.jsx)(`ambientLight`,{intensity:.5}),(0,A.jsx)(`pointLight`,{position:[4,3,4],intensity:40,color:M}),(0,A.jsx)(`pointLight`,{position:[-4,-2,2],intensity:30,color:j}),(0,A.jsxs)(x,{resolution:64,children:[(0,A.jsx)(S,{intensity:2,position:[0,5,0],scale:[10,10,1],color:N}),(0,A.jsx)(S,{intensity:1.5,color:M,position:[-5,1,-1],"rotation-y":Math.PI/2,scale:[20,1,1]}),(0,A.jsx)(S,{intensity:1.5,color:j,position:[5,-1,1],"rotation-y":-Math.PI/2,scale:[20,1,1]})]})]})}function z(){let e=(0,w.useRef)(!1);return l(t=>{e.current||(e.current=!0,t.gl.domElement.parentElement?.parentElement?.setAttribute(`data-scene-ready`,`true`))}),null}function B({lite:e=!1}){return(0,A.jsxs)(g,{dpr:e?1:[1,1.75],camera:{position:[0,0,6],fov:45},gl:{antialias:!0,alpha:!0},children:[(0,A.jsx)(R,{}),(0,A.jsxs)(`group`,{position:[e?0:1.6,0,0],children:[(0,A.jsx)(F,{}),!e&&(0,A.jsxs)(A.Fragment,{children:[(0,A.jsx)(L,{position:[-2.2,1.3,.6],geometry:`torus`,color:N}),(0,A.jsx)(L,{position:[2.1,-1.3,.8],geometry:`ico`,color:M}),(0,A.jsx)(L,{position:[-1.9,-1.5,1],geometry:`oct`,color:j,scale:.8}),(0,A.jsx)(L,{position:[1.9,1.5,.4],geometry:`box`,color:`#ffffff`})]})]}),(0,A.jsx)(I,{count:e?250:700}),(0,A.jsx)(z,{})]})}function V(){let e=(0,w.useRef)(null);l((t,n)=>{let i=e.current;i&&(i.rotation.y+=Math.min(n,.05)*.25,i.rotation.x=r.lerp(i.rotation.x,t.pointer.y*.3,.05))});let t=(0,w.useMemo)(()=>{let e=[];for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++)(t+n+r)%2==0&&e.push([t*.75,n*.75,r*.75]);return e},[]);return(0,A.jsxs)(`group`,{ref:e,children:[t.map((e,t)=>(0,A.jsx)(k,{speed:2,floatIntensity:.4,rotationIntensity:.3,children:(0,A.jsxs)(`mesh`,{position:e,children:[(0,A.jsx)(`boxGeometry`,{args:[.5,.5,.5]}),(0,A.jsx)(`meshStandardMaterial`,{color:t%3==0?M:t%3==1?j:N,metalness:.6,roughness:.2,emissive:t%2?j:M,emissiveIntensity:.15})]})},t)),(0,A.jsxs)(`mesh`,{children:[(0,A.jsx)(`icosahedronGeometry`,{args:[1.9,1]}),(0,A.jsx)(`meshBasicMaterial`,{color:N,wireframe:!0,transparent:!0,opacity:.15})]})]})}function H(){return(0,A.jsxs)(g,{dpr:[1,1.5],camera:{position:[0,0,6],fov:45},gl:{alpha:!0},children:[(0,A.jsx)(R,{}),(0,A.jsx)(V,{}),(0,A.jsx)(I,{count:200,spread:8})]})}function U(){return(0,A.jsxs)(g,{dpr:1,camera:{position:[0,0,6],fov:50},gl:{alpha:!0},children:[(0,A.jsx)(R,{}),(0,A.jsx)(I,{count:500,spread:16}),(0,A.jsx)(L,{position:[3,1,0],geometry:`torus`,color:N}),(0,A.jsx)(L,{position:[-3.2,-1.2,0],geometry:`ico`,color:M})]})}export{U as AmbientScene,B as HeroScene,H as StructureScene};