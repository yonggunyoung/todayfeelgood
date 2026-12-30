(function(){
const camera=`
uniform vec3 eye,fw,rs,up;
uniform float lens,asp;
uniform int pass;
vec3 lightPoint(vec3 p){return vec3(dot(p,vec3(.640,-.768,0.))/22.,dot(p-vec3(0.,0.,3.),vec3(.583,.486,.65))/22.,dot(p,vec3(.499,.416,-.76))/42.);}
vec4 projectPoint(vec3 p){
 if(pass==1)return vec4(lightPoint(p),1.);
 vec3 v=p-eye;
 float z=dot(fw,v);
 return vec4(dot(rs,v)*lens,dot(up,v)*lens*asp,z*1.00045-.08,z);
}`;
const MESH=`#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tint;
layout(location=3) in vec3 material;
layout(location=4) in vec3 bindingInfo;
layout(location=5) in vec2 tex;

uniform vec4 place;
uniform vec2 spin;
uniform mat3 basis;
uniform bool animate;
uniform vec4 rows[144];
uniform int kind;

uniform float clockT;
${camera}
out vec3 worldPos;
out vec3 nrm;
out vec3 base;
out vec3 finish;
out vec3 ink;
out vec3 local;
out vec2 uv;
out float pebble;
vec3 pose(int bone,vec4 p) {
 int k=bone*3;
 return vec3(dot(rows[k],p),dot(rows[k+1],p),dot(rows[k+2],p));
}
vec3 deform(vec4 p) {
 vec3 q=pose(int(bindingInfo.x+.5),p);
 return bindingInfo.z>.0001?mix(q,pose(int(bindingInfo.y+.5),p),bindingInfo.z):q;
}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
void main(){
 vec3 p=position,n=normal;local=p;
 uv=tex;pebble=0.;
 if(animate){p=deform(vec4(p,1.));n=deform(vec4(n,0.));}
 if(kind==5){
   // The cat's head, toque and whiskers move together above the collar.
   float head=smoothstep(5.9,7.0,p.z);
   float breath=sin(clockT*2.13);
   mat2 tilt=rot((.031*breath+.018*sin(clockT*.71))*head);
   mat2 turn=rot((.072*sin(clockT*.94)+.024*sin(clockT*1.88))*head);
   p.z-=8.65;p.yz=tilt*p.yz;p.xy=turn*p.xy;p.z+=8.65+.066*head*breath;
   n.yz=tilt*n.yz;n.xy=turn*n.xy;
 }
 if((kind==4||kind==7)&&bindingInfo.x>12.5){
   if(bindingInfo.x<13.5){
     float flap=sin(clockT*18.+place.z);
     mat2 a=rot(sign(p.y)*(.37*flap-.04));
     vec2 pivot=vec2(sign(p.y)*.214,.0);
     p.yz=pivot+a*(p.yz-pivot);n.yz=a*n.yz;
   }else{
     p.z+=sin(clockT*4.7+3.*p.y)*.047;
   }
 }
 worldPos=place.xyz+(basis*p)*place.w;
 nrm=basis*n;base=tint;finish=material;
 // Authoring meshes use float attributes. SWM2 stores bytes and flags them
 // through the unused second skin index. Cake geometry always stays float.
 if(bindingInfo.y>100.){base*=255./232.;finish.z*=255./180.;}
 gl_Position=projectPoint(worldPos);
}`;
const PAINT=`#version 300 es
precision highp float; precision highp int;
in vec3 worldPos;
in vec3 nrm;
in vec3 base;
in vec3 finish;
in vec3 local;
in vec2 uv;
uniform int kind;
uniform highp sampler2DShadow shadowMap;
uniform vec4 tone;
uniform vec4 viewfx;
uniform vec4 lightSpot;
uniform float clockT;
${camera}
out vec4 frag;
float hsh(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise3(vec3 p){
 vec3 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(mix(hsh(a),hsh(a+vec3(1,0,0)),b.x),mix(hsh(a+vec3(0,1,0)),hsh(a+vec3(1,1,0)),b.x),b.y),
 mix(mix(hsh(a+vec3(0,0,1)),hsh(a+vec3(1,0,1)),b.x),mix(hsh(a+vec3(0,1,1)),hsh(a+1.),b.x),b.y),b.z);
}
vec3 dessert(vec3 p, vec3 n){
 float flavor=viewfx.z;
 float rho=length(p.xy);
 float pastry=noise3(p*3.6);
 float layer=fract((p.z+.19+.068*pastry+.028*sin(p.x*3.))/1.62);
 float spots=hsh(floor(p*114.));
 vec3 crust=vec3(1.,.865,.73),berry=vec3(.94,.19,.235),cake=vec3(1.,.668,.34);
 if(flavor>.5&&flavor<1.5){crust=vec3(.61,.332,.255);berry=vec3(.98,.631,.238);cake=vec3(.78,.47,.305);}
 if(flavor>1.5){crust=vec3(.791,.89,.52);berry=vec3(.915,.225,.341);cake=vec3(.725,.76,.365);}
 float V=abs(layer-.42);
 vec3 col=mix(cake,vec3(1.,.91,.755),smoothstep(.251,.289,V));
 if(V>.38&&V<.485)col=berry;
 float vein=noise3(p*vec3(1.7,2.1,1.85));
 if(V>.265&&vein>.52){col=mix(berry,vec3(1.,.712,.48),.82*smoothstep(.55,.68,vein));}
 if(V<.248){
  col*=.862+.225*pastry+.051*spots;
  vec3 s=p*9.5;float q=length(fract(s)-.5);
  col*=1.-.34*(1.-smoothstep(.15,.39,q))*step(.74,hsh(floor(s)));
 }
 float outer=smoothstep(6.64,6.74,rho+pastry*.11);
 float ridge=cos(p.z*17.+sin(p.y*3.)*.21);
 vec3 frost=crust*(.979+.025*ridge);
 float a=atan(p.y,p.x);
 float band=p.z+.17*cos(a*20.);
 vec3 piping=flavor<.5?vec3(.999,.415,.502):flavor<1.5?vec3(1.,.76,.47):vec3(.988,.864,.672);
 // Scalloped piped buttercream ribbon, candied hearts and sugar pearls.
 float ribbon=min(abs(band-3.82)-.063,abs(band-3.64)-.022);
 frost=mix(frost,piping*(.86+.21*smoothstep(3.76,3.875,band)),1.-smoothstep(-.012,.009,ribbon));
 vec2 uvp=vec2(fract(a*3.18309886+.5)-.5,p.z-3.025);
 vec2 heart=uvp*vec2(2.12,1.12);
 heart.y-=.155*sqrt(abs(heart.x)*5.)-.058;
 float jam=length(heart);
 float seal=length(uvp*vec2(2.12,1.));
 vec3 sugar=vec3(1.,.914,.768);
 frost=mix(frost,piping*.926,1.-smoothstep(.012,.029,abs(seal-.308)));
 frost=mix(frost,sugar,1.-smoothstep(.009,.023,abs(seal-.284)));
 frost=mix(frost,piping*(.87+.28*clamp(heart.y*3.+.5,0.,1.)),1.-smoothstep(.159,.174,jam));
 frost+=.25*(1.-smoothstep(.016,.042,length(heart-vec2(-.072,.071))));
 vec2 drop=vec2(fract(a*12.732395+.5)-.5,p.z-3.025-.106*cos(a*20.))*vec2(.53,1.);
 float pearl=length(drop);
 if(abs(uvp.x)>.15)frost=mix(frost,sugar*(.88+drop.y*2.),1.-smoothstep(.052,.066,pearl));
 float hem=p.z-.062*cos(a*58.);
 frost=mix(piping*(.82+.18*smoothstep(.03,.265,hem)),frost,smoothstep(.258,.271,hem));
 frost=mix(frost,piping,1.-smoothstep(.012,.023,abs(hem-.36)));
 col=mix(col,frost,outer);
 if(uv.x>.49)col=(uv.x<1.5?vec3(1.,.951,.832):uv.x<2.5?vec3(.999,.43,.535):vec3(.445,.238,.176))*(1.+.03*sin(p.z*26.+p.x*4.));
 col*=.969+.048*spots;
 return col;
}
void main(){
 if(pass==1){frag=vec4(1.);return;}
 vec3 p=worldPos;
 vec3 N=normalize(nrm+vec3(.00001));
 vec3 V=normalize(eye-p);
 vec3 c=base*tone.rgb;
 if(kind==2)c=abs(finish.y-.919)<.002?tone.rgb:base;
 if(kind==1)c=dessert(local,N);
 vec3 L=normalize(vec3(-.499,-.416,.76));
 float nl=dot(N,L),depth=length(eye-p);
 float shadow=1.;
 vec3 q=lightPoint(p+N*.037)*.5+.5;
 if(kind!=3&&kind!=4&&kind!=6&&abs(q.x-.5)<.492&&abs(q.y-.5)<.492&&q.z>.005&&q.z<.995){
  float s=0.;
  for(int i=0;i<5;i++)s+=texture(shadowMap,vec3(q.xy+vec2(cos(float(i)*2.51),sin(float(i)*2.51))*.00088,q.z-.00072));
  shadow=s*.2;
 }
 float sun=smoothstep(-.36,.91,nl)*shadow;
 float hemi=clamp(N.z*.54+.55,0.,1.);
 vec3 lit=mix(vec3(.51,.319,.353),vec3(.709,.667,.775),hemi)+vec3(.4,.32,.185)*sun;
 float bulb=36./(18.+dot(p-vec3(3.,mix(-1.,1.,step(0.,p.y))*12.,10.),p-vec3(3.,mix(-1.,1.,step(0.,p.y))*12.,10.)));
 bulb+=29./(16.+dot(p-vec3(-11.,mix(-1.,1.,step(0.,p.y))*7.,11.),p-vec3(-11.,mix(-1.,1.,step(0.,p.y))*7.,11.)));
 lit+=vec3(.222,.141,.054)*bulb;
 float rim=pow(clamp(1.-abs(dot(V,N)),0.,1.),3.);
 float spec=pow(max(0.,dot(N,normalize(L+V))),mix(82.,9.,finish.x));
 float ao=1.;
 if(kind==0&&p.z<.19){
  float r=length(p.xy);ao*=.61+.39*smoothstep(6.65,8.39,r);
 }
 if(kind==1){
   float inner=1.-smoothstep(5.9,6.94,length(local.xy));
   lit=mix(lit,vec3(.47,.262,.245)+vec3(.689,.621,.485)*pow(max(.1,dot(V,N)),.64)/(1.+depth*.18),inner);
   lit+=.103*vec3(1.,.89,.72)*shadow;
   ao*=.8+.2*smoothstep(.0,.33,p.z);
   ao*=.81+.19*smoothstep(.0,.54,abs(p.z-5.12));
 }
 if(kind==3)lit=vec3(.694,.622,.721)+vec3(.21,.15,.104)*bulb;
 if(kind==4||kind==6)lit=mix(lit,vec3(.865,.762,.742),.24);
 vec3 lightMix=vec3(.206,.384,.5)*max(0.,dot(N,normalize(vec3(.2,.78,.78))))+vec3(.239,.102,.065);
 vec3 o=c*(lit+finish.z*.84)*ao;
 o+=vec3(1.,.866,.592)*spec*(1.-finish.x)*.53*shadow;
 o+=rim*lightMix*(.44+.51*max(0.,N.z));
 if(kind==2||kind==5||kind==7||kind==4){
   // Cool moon fill opposite the amber bakehouse key. Satin and fur catch
   // a broad edge highlight without whitening the eyes or losing dark cloth.
   float edge=max(dot(N,vec3(.23,.67,.69)),0.);
   float satin=pow(max(0.,1.-abs(dot(V,N))),1.74);
   float velour=smoothstep(.22,.79,finish.x);
   o+=vec3(.182,.205,.251)*edge*satin*(.38+.62*velour);
   o+=vec3(.18,.073,.048)*satin*velour*max(0.,-N.y);
   o+=c*vec3(.046,.029,.017)*(1.-sun)*max(0.,-.8*N.z);
   o*=1.+.045*(velour-.24);
 }
 if(finish.y>.47&&finish.y<.91){
   vec3 R=reflect(-V,N);
   float strip=smoothstep(.25,.38,abs(R.x))*(1.-smoothstep(.42,.55,abs(R.x)));
   o=mix(o,o*(.78+.46*R.z)+vec3(.25,.28,.32)*strip,.77);
 }
 if(kind!=4&&kind!=6){
   float fog=smoothstep(15.,66.,depth);
   o=mix(o,vec3(.069,.129,.237),.498*fog);
   o+=.046*vec3(.9,.49,.16)*max(0.,1.-depth/27.);
   float cone=1.-smoothstep(1.32,2.43,distance(p.xy,lightSpot.xy));
   o+=lightSpot.w*cone*vec3(.61,.42,.19)*(1.-smoothstep(3.,6.,p.z));
   o*=1.-.086*viewfx.x;
 }
 o=mix(o,vec3(1.,.916,.62),tone.w);
 float vignette=pow(max(0.,dot(-V,fw)),1.42);
 o*=.776+.224*vignette;
 // Smooth the highlight shoulder in the lamps and reflective spoon.
 vec3 excess=max(o-.873,vec3(0.));
 o=min(o,vec3(.873))+excess/(1.+5.24*excess);
 float d=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 frag=vec4(o+.012*(d-.5),1.);
}`;
  function makeDraw(canvas, assets) {
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});
    if(!gl) throw new Error('WebGL 2를 사용할 수 없습니다. 브라우저의 하드웨어 가속을 확인하세요.');
    const models = new Map();
    const settings = {near:null, disk:null};
    function program(vs, fs, params) {
      const p=gl.createProgram();
      for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
        const s=gl.createShader(type);
        gl.shaderSource(s,src);
        gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p,s);gl.deleteShader(s);
      }
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u={p};
      for(const key of ['eye','fw','rs','up','pass','lens','asp',...params]) u[key]=gl.getUniformLocation(p,key==='rows'||key==='state'?key+'[0]':key);
      return u;
    }
    function init(){
      settings.near=program(MESH,PAINT,['rows','place','basis','animate','kind','lightSpot','tone','clockT','viewfx','shadowMap']);

      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.CULL_FACE);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(.55,.82,.958,1.);
    }
    init();
    function assetBytes(name){
      if(assets instanceof Map) return assets.get(name) || assets.get(name+'.swm');
      return assets[name] || assets[name+'.swm'];
    }
    function read(name){
      const src=assetBytes(name);
      if(!src) return null;
      let bytes=src instanceof Uint8Array ? src : new Uint8Array(src);
      if(bytes.byteOffset%4) bytes=Uint8Array.from(bytes);
      const raw=bytes.buffer;
      const h=new DataView(raw,bytes.byteOffset,bytes.byteLength);
      const word=i=>h.getUint32(i,true);
      const fail=()=>{throw new Error('Invalid SWM data: '+name);};
      if(bytes.byteLength<24 || (word(0)!==0x53574d31&&word(0)!==0x53574d32)) fail();
      const nv=word(4),count=word(8),bones=word(12),animationCount=word(16);
      const compact=word(0)===0x53574d32,indices=24+68*nv;
      let cursor=compact?48+word(20):indices+4*count;
      if(cursor>bytes.byteLength || count%3 || bones>48 || animationCount>32) fail();
      let vertices,triangles;
      if(compact){
        if(48+16*nv+count>cursor||cursor%4)fail();
        // Expand directly to the GPU layout. Single-bone binding, no UVs.
        vertices=new Uint8Array(nv*24);
        const positions=new Float32Array(vertices.buffer);
        for(let j=0;j<3;j++){
          const low=h.getFloat32(24+j*4,true),scale=h.getFloat32(36+j*4,true),k=48+2*j*nv;
          let value=0;
          for(let i=0;i<nv;i++){
            value=(value+bytes[k+i]+(bytes[k+i+nv]<<8))&65535;
            positions[6*i+j]=low+value*scale;
          }
        }
        for(let j=0;j<10;j++){
          const k=48+(6+j)*nv;
          for(let i=0;i<nv;i++)vertices[i*24+12+j]=bytes[k+i];
        }
        for(let i=0;i<nv;i++)vertices[i*24+22]=255;
        triangles=nv<=65535?new Uint16Array(count):new Uint32Array(count);
        let prev=0,k=48+16*nv;
        for(let i=0;i<count;i++){
          let d=0,bits=0,c;
          do{
            if(k>=cursor||bits>28)fail();
            c=bytes[k++];d|=(c&127)<<bits;bits+=7;
          }while(c&128);
          prev+=(d>>>1)^-(d&1);
          if(prev<0||prev>=nv)fail();
          triangles[i]=prev;
        }
      }else{
        vertices=bytes.subarray(24,indices);
        triangles=bytes.subarray(indices,indices+4*count);
      }
      const clips=[];
      const stride=12*bones+6;
      for(let i=0;i<animationCount;i++){
        if(cursor+8>bytes.length) fail();
        const n=word(cursor),duration=h.getFloat32(cursor+4,true);
        cursor+=8;
        if(n<2 || !(duration>0) || cursor+4*n*stride>bytes.length)fail();
        const frames=new Float32Array(raw,bytes.byteOffset+cursor,n*stride);
        clips.push({n,duration,frames});
        cursor+=4*n*stride;
      }
      if(cursor!==bytes.length) fail();
      const vao=gl.createVertexArray(), vb=gl.createBuffer(), ib=gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,vb);
      gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
      if(compact)[0,12,15,18,21].forEach((ofs,i)=>{
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,3,i===0?gl.FLOAT:i===1?gl.BYTE:gl.UNSIGNED_BYTE,i>0&&i<4,24,ofs);
      });
      else [0,3,8,11,14,6].forEach((ofs,i)=>{
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,i===5?2:3,gl.FLOAT,false,68,4*ofs);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      const m={vao,vb,ib,count,clips,stride,pose:new Float32Array(bones*12),short:triangles instanceof Uint16Array};
      models.set(name,m);
      return m;
    }
    function skin(u,m,clip,time){
      const k=m.clips[clip];
      gl.uniform1i(u.animate,k?1:0);
      if(!k) return;
      const phase=(Math.max(0,time)%k.duration)*(k.n-1)/k.duration;
      const i=Math.min(k.n-2,Math.floor(phase)),blend=phase-i;
      const a=i*m.stride,b=a+m.stride;
      for(let j=0;j<m.pose.length;j++) m.pose[j]=k.frames[a+j]+blend*(k.frames[b+j]-k.frames[a+j]);
      gl.uniform4fv(u.rows,m.pose);
    }


    function rebuild(geo){
     if(!geo)return;
     if(!models.has('Cake')){
      assets.Cake=new Uint8Array(24);
      new Uint32Array(assets.Cake.buffer)[0]=0x53574d31;
      read('Cake');
     }
     const m=models.get('Cake');m.count=geo.indices.length;
     gl.bindVertexArray(m.vao);
     gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.bufferData(gl.ARRAY_BUFFER,geo.vertices,gl.DYNAMIC_DRAW);
     gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,geo.indices,gl.DYNAMIC_DRAW);
     gl.bindVertexArray(null)
    }
    const mobile=matchMedia('(pointer:coarse)').matches;
    const depth=gl.createTexture(),target=gl.createFramebuffer(),S=mobile?768:1536;
    gl.bindTexture(gl.TEXTURE_2D,depth);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,S,S,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('그림자 프레임버퍼');
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);

    const unit=[1,0,0,0,1,0,0,0,1];
    let shadowKey='';
    function frame(items,view){
     rebuild(view.rebuild);const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
     const u=settings.near;gl.useProgram(u.p);
     gl.uniform3fv(u.eye,view.pos);
     gl.uniform3fv(u.fw,view.forward);
     gl.uniform3fv(u.rs,view.right);
     gl.uniform3fv(u.up,view.up);
     gl.uniform1f(u.lens,1/Math.tan((view.fov||80)*Math.PI/360));
     gl.uniform1f(u.asp,w/h);
     gl.uniform4f(u.viewfx,view.watch||0,0,view.flavor||0,0);gl.uniform1f(u.clockT,view.t);
     gl.uniform1i(u.shadowMap,1);gl.uniform4fv(u.lightSpot,view.spot||[0,0,0,0]);

     // Reuse the bakehouse shadow map until a static caster changes or the
     // cake is carved. Moving characters and fluttering fruit are lit separately.
     const key=items.find(i=>i.name==='Cake')?.scale||1;
     const repaint=shadowKey!==key||!!view.rebuild;
     shadowKey=key;
     for(let pass=repaint?1:0;pass>=0;pass--){
      gl.bindFramebuffer(gl.FRAMEBUFFER,pass?target:null);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,pass?null:depth);gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(u.pass,pass);
      gl.viewport(0,0,pass?S:w,pass?S:h);gl.clear(gl.DEPTH_BUFFER_BIT|(pass?0:gl.COLOR_BUFFER_BIT));
      let first=true;
      for(let o of items){
       if(!o||o.scale===0||pass&&o.name!=='Cake'&&o.name!=='Crown'&&o.name!=='Bakery')continue;
       const m=models.get(o.name)||read(o.name);if(!m)continue;
       if((o.kind==4||o.kind==6)&&first){gl.clear(gl.DEPTH_BUFFER_BIT);first=false;}
       const theta=o.yaw||0,c=Math.cos(theta),s=Math.sin(theta);
       gl.uniformMatrix3fv(u.basis,false,o.basis||[c,s,0,-s,c,0,0,0,1]);
       gl.uniform4f(u.place,...o.pos,o.scale??1);gl.uniform1i(u.kind,o.kind||0);
       gl.uniform4f(u.tone,...(o.color||[1,1,1]),o.flash||0);
       skin(u,m,o.clip||0,o.time||0);
       gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,o.count||m.count,m.short?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,(m.short?2:4)*(o.start||0));
      }
     }
     gl.bindVertexArray(null);
    }
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
    return frame;
  }
  window.bakeView=makeDraw;
})();

;
// Maison Minuit. Self-contained Foley for the pastry kitchen, 32 kHz mono
// one-shots placed into a shared stereo room. No audio or media requests.
(function(){
'use strict';
const SR=32000, TAU=Math.PI*2, {sin,cos,min,max,exp,sqrt,abs,PI}=Math;
const clip=(x,low=0,high=1)=>min(high,max(low,x));
const take=x=>Number.isFinite(x)?clip(x):0;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
let bits=0x43616b65;
function rand(){bits^=bits<<13;bits^=bits>>>17;bits^=bits<<5;return (bits>>>0)/4294967296}
const air=()=>rand()*2-1;
const widths={click:.129,scoop:.42,fill:.62,berry:.87,bank:.89,warn:.72,meow:1.32,caught:1.38,relief:.78,dash:.34,sonar:.694,upgrade:.81,win:1.47,lose:1.55,jump:.413,foot:.237,breath:3.66,clock:.146,flutter:.343};
function render(tag){
 const frames=Math.ceil(widths[tag]*SR),a=new Float32Array(frames);
 // Damped materials, from the very short release of a spoon leaving
 // sponge cake to a long brass oven-timer strike.
 function ring(at,level,f0,f1,decay,shift=.006,lead=.00085){
  let phase=0,k=(f0-f1)*TAU/SR,tail=exp(-1/(SR*decay)),bend=exp(-1/(SR*shift)),gain=0;
  const x=Math.round(at*SR),n=min(frames,x+Math.round((lead+6*decay)*SR)),h=1+Math.round(lead*SR);
  const omega=f1*TAU/SR;
  for(let i=x;i<n;i++){
   gain=i-x<h?(i-x+1)/h:gain*tail;
   phase+=omega+k;k*=bend;
   a[i]+=level*gain*sin(phase)
  }
 }
 // A moving, porous friction patch. Changes in pressure at the contact
 // point produce a few short bursts in a single continuous noise envelope.
 function rub(at,duration,level,lo,hi,grain=.28,peak=.27){
  let slow=0,fast=0,pressure=1,force=.93;
  const f=1-exp(-TAU*hi/SR),s=1-exp(-TAU*lo/SR);
  const gain=level/sqrt(.00001+f/(2-f)+s/(2-s)-2*f*s/(f+s-f*s));
  const start=Math.round(at*SR),n=Math.round(duration*SR);
  for(let j=0;j<n&&start+j<frames;j++){
   if((j&95)===0)pressure=1+grain*air();
   force+=(pressure-force)*.112;
   const t=j/n,env=t<=peak?ease(t/peak):ease((1-t)/(1-peak));
   const r=air();fast+=f*(r-fast);slow+=s*(r-slow);
   a[start+j]+=gain*force*env*(fast-slow)
  }
 }
 function crumbs(at,span,count,scale){
  for(let k=0;k<count;k++){
   const u=(k+rand())/count,dt=at+u*span,b=scale*(1-.56*u)*(.37+.63*rand());
   rub(dt,.017+rand()*.024,.128*b,839+rand()*843,3872+rand()*3759,.74,.077);
   if(k%3===0)ring(dt,.088*b,804+rand()*400,369,.011,.006)
  }
 }
 function cream(at,span,n,scale){
  for(let k=0;k<n;k++){
   const t=at+span*(k+rand())/n,r=218+rand()*627,b=scale*(.39+.61*rand());
   // Droplets accelerate in pitch as trapped air escapes.
   ring(t,.177*b,r*.44,r,.013+rand()*.015,.012,.002);
   ring(t,.058*b,r*.83,r*1.951,.011,.013,.0006);
   rub(t,.047,.083*b,398,2196,.41,.093)
  }
 }
 function porcelain(at,g,d,p){
  const modes=[[1,.21,.103],[1.024,.09,.077],[1.39,.079,.075],[2.492,.053,.029],[3.73,.037,.032],[5.39,.019,.021]];
  for(const [ratio,level,decay] of modes){
   const f=ratio*p;
   if(f>12300)continue;
   ring(at,g*level,f*1.013,f,d*decay,.0034,.00051)
  }
  rub(at,.024,g*.179,1200,6420,.23,.071);
 }
 function ovenDoor(at,g){
  ring(at,.42*g,246,71,.078,.018);
  ring(at+.002,.216*g,474,252,.036,.007);
  rub(at,.097,.284*g,155,1078,.53,.056);
  rub(at+.012,.078,.129*g,734,4839,.81,.098)
 }
 // Dynamic vowel filter: a slightly irregular glottal buzz and breath
 // excite three resonances. The muzzle opens and relaxes during a yowl.
 function cat(at,duration,g,shape){
  const sleeping=shape==='breath',low=shape==='droop',loud=shape==='caught';
  const begin=Math.round(at*SR),limit=min(frames-begin,Math.round(duration*SR));
  const formants=Array.from({length:3},(_,k)=>({z:0,p:0,w:[1.72,1.9,1.33][k],f:0,b:0}));
  let hz=0,interference=0,j=0,previous=0,buzz=0,hiss=0;
  for(let k=0;k<limit;k++){
   const t=k/limit,s=k/SR;
   if(!(k&63)){
    const vowel=sleeping?.28+.122*sin(18*t):ease(t*4.35)*(1-ease((t-.47)*2.15));
    const vibrato=1+.037*sin(35*s)+.012*sin(73*s)+.011*air();
    hz=(sleeping?49+18*sin(PI*t)+4*sin(13*t):low?398-221*t+66*vowel:loud?362+238*vowel-77*t:321+203*vowel-108*t)*vibrato/SR;
    const banks=sleeping?[163+vowel*147,469+116*vowel,957+116*vowel]:[361+vowel*611,1190+vowel*570,2394+vowel*361];
    for(let o=0;o<3;o++){
     const v=formants[o],width=(sleeping?54:116)+o*63,loss=exp(-PI*width/SR);
     v.f=2*loss*cos(TAU*banks[o]/SR);v.b=loss*loss;v.g=(1-loss)*v.w
    }
   }
   j=(j+hz)%1;
   const cycle=sin(j*PI),reed=cycle*cycle*(j<.48?j/.48:(1-j)/.52);
   const v=air();hiss+=.093*(v-hiss);
   interference+=.009*(air()-interference);
   const growl=.713+.287*sin(TAU*s*(sleeping?23.1:31.8));
   const excitation=(reed-.29)*(sleeping?growl:1)+v*(sleeping?.24:.044);
   let raw=excitation-previous;previous=excitation;
   let out=0;
   for(let b=0;b<3;b++){
    const r=formants[b],z=r.f*r.z-r.b*r.p+r.g*raw;
    r.p=r.z;r.z=z;out+=z;
   }
   buzz+=.146*(excitation-buzz);
   const env=ease(t/(sleeping?.39:loud?.081:.153))*ease((1-t)/(sleeping?.26:.443));
   a[begin+k]+=g*env*(Math.tanh(out*2.44)+buzz*.258+hiss*(sleeping?.294:.077)+interference*.186)
  }
 }
 switch(tag){
 case 'scoop':
  // Bent spoon, yielding filling, a last few crumbs and a porcelain ping.
  rub(0,.099,.139,550,4106,.47,.135);
  ring(.004,.263,582,172,.043,.018);
  ring(.004,.128,1236,1048,.048,.023);
  porcelain(.012,.51,.57,1837);
  rub(.018,.191,.135,184,1214,.632,.286);
  cream(.032,.07,4,.898);
  crumbs(.044,.19,11,.94);
  porcelain(.107,.26,.53,1499);
  break;
 case 'fill':
  rub(.004,.363,.126,788,3871,.721,.244);
  rub(.073,.219,.143,219,1303,.737,.343);
  ring(.018,.197,542,103,.059,.043);
  cream(.014,.314,13,.78);
  ring(.338,.212,174,624,.048,.028);
  break;
 case 'berry':
  ring(.004,.243,272,1118,.076,.039,.012);
  porcelain(.026,.779,1.26,1468);
  for(let i=0;i<7;i++)porcelain(.093+i*.057+air()*.011,.244-i*.019,.66,2019+air()*700);
  break;
 case 'bank':
  // Rack-and-pinion till drawer, stop, falling coins, return spring.
  for(let k=0;k<6;k++){
   const t=.019*k;
   ring(t,.122,863,421,.012,.004);
   rub(t,.021,.135,352,2675,.492,.08)
  }
  ovenDoor(.12,.604);porcelain(.134,1.086,1.86,948);
  for(let i=0;i<7;i++)porcelain(.245+.053*i+air()*.013,.37-i*.025,.447,1797+air()*621);
  break;
 case 'warn':
  // One small mechanical kitchen timer, alternating contact and release.
  for(let i=0;i<7;i++){
   const at=.062*i;
   porcelain(at,i===0?.815:.469,1.192,1394+(i%2)*6);
   ring(at,.108,493,391,.019);
   rub(at+.013,.024,.072,902,5166,.25,.08)
  }
  break;
 case 'meow':cat(.02,1.135,.472,'mew');rub(0,.17,.061,230,906);break;
 case 'caught':
  ovenDoor(.009,.94);
  cat(.039,1.087,.481,'caught');
  porcelain(.141,.75,1.68,617);
  crumbs(.181,.74,19,.71);
  break;
 case 'relief':
  rub(.009,.649,.086,194,1099,.292,.148);
  rub(.09,.543,.035,713,3511,.365,.182);
  ring(.006,.081,414,137,.162,.113,.011);
  break;
 case 'dash':
  rub(0,.184,.235,106,809,.178,.15);
  rub(.029,.227,.176,623,3504,.19,.34);
  ring(.004,.137,268,78,.082,.064,.007);
  crumbs(.066,.117,5,.43);
  break;
 case 'sonar':
  ring(0,.245,404,1264,.077,.061,.006);
  ring(.003,.073,541,2338,.079,.066,.009);
  ring(.187,.104,457,1251,.069,.052,.013);
  rub(.021,.362,.051,976,4728,.235,.411);
  break;
 case 'upgrade':
  ovenDoor(.007,.32);
  porcelain(.012,.679,.445,2245);
  rub(.037,.168,.167,504,3204,.507,.34);
  ring(.129,.217,1004,262,.031);
  porcelain(.146,.87,1.267,1201);
  break;
 case 'win':
  // A cork pops, the lid pops open and sugar crystals scatter.
  ring(.009,.513,691,117,.048,.018);
  rub(.007,.091,.311,232,3910,.641,.104);
  porcelain(.089,.931,1.81,1127);
  for(let i=0;i<16;i++)porcelain(.144+i*.051+air()*.022,.286-i*.011,.938,1996+air()*920);
  cream(.168,.353,7,.483);crumbs(.197,.809,19,.655);
  break;
 case 'lose':
  ovenDoor(.041,.553);cat(.089,1.199,.347,'droop');
  rub(.076,.676,.101,318,1679,.562,.229);
  break;
 case 'jump':
  ring(.006,.204,193,536,.058,.036,.007);
  rub(.003,.205,.115,261,1252,.31,.143);crumbs(.028,.1,7,.6);
  break;
 case 'click':
  ring(.001,.153,951,477,.018);
  ring(.018,.102,1660,1294,.011);
  rub(0,.04,.089,944,6304,.572,.141);
  break;
 case 'foot':
  ring(.002,.132,217,107,.029,.007);
  rub(.001,.08,.127,184,791,.58,.127);
  crumbs(.007,.072,5,.413);
  break;
 case 'breath':
  cat(.014,1.771,.207,'breath');rub(.016,1.69,.071,144,776,.293,.47);
  rub(1.693,1.329,.062,151,723,.26,.198);rub(1.75,1.191,.028,1002,2446,.136,.227);
  break;
 case 'clock':
  ring(.002,.167,1765,1586,.011);ring(.015,.088,700,416,.018);
  rub(.001,.028,.124,712,2971,.592,.061);break;
 case 'flutter':
  ring(.004,.259,151,69,.058,.023,.004);
  ring(.118,.199,119,51,.034,.013,.009);rub(.004,.139,.073,84,331,.369,.088);break;
 }
 // Preserve sharp attacks while limiting particularly dense grain clusters.
 let dc=0;
 for(let i=0;i<a.length;i++){
  dc+=.004*(a[i]-dc);
  const v=(a[i]-dc)*ease((a.length-1-i)/184);
  a[i]=v/sqrt(1+v*v)
 }
 return a
}

let ac,scene,room,insideFilter,limiter,monitor,bgGain,purr;
let motion=0,danger=0,alert=0,inside=false,silent=false;
let nextPaw=0,nextSnooze=0,nextTick=0,nextPulse=0,footSide=-1,lastBg=-1;
const refs=new Map(),played=new Map(),active=new Set();
function sound(name){
 if(refs.has(name))return refs.get(name);
 const signal=render(name),data=ac.createBuffer(1,signal.length,SR);
 data.getChannelData(0).set(signal);refs.set(name,data);
 return data
}
function ahead(){
 if(!window.requestIdleCallback)return;
 const todo=['breath','scoop','fill','meow','caught','foot','warn','berry','lose','win','sonar','bank'];
 function task(budget){
  if(!ac||ac.state==='closed')return;
  if(budget.timeRemaining()>8||budget.didTimeout)sound(todo.shift());
  if(todo.length)window.requestIdleCallback(task,{timeout:1150})
 }
 window.requestIdleCallback(task,{timeout:1300})
}
function warmKitchen(){
 // Air moving past the oven door, the faint motor of a refrigerator
 // and the occasional pop of a sugar bubble. Crossfaded loop boundary.
 const baseRate=16000,size=baseRate*3,join=1600,clip=ac.createBuffer(2,size,baseRate);
 for(let channel=0;channel<2;channel++){
  const stream=clip.getChannelData(channel);
  let slow=0,rapid=0,steam=0,pop=0;
  const first=TAU*59.92/baseRate,second=TAU*122.28/baseRate;
  const c1=2*cos(first),c2=2*cos(second);
  let a1=sin(.069*channel-first),a2=sin(.069*channel),b1=-sin(second),b2=0;
  for(let i=0;i<size+join;i++){
   const v=air();
   rapid+=.134*(v-rapid);slow+=.026*(v-slow);steam+=.699*(v-steam);
   pop=rand()<.00034?.49:pop*.976;
   const overtone=c2*b2-b1,sine=c1*a2-a1;
   a1=a2;a2=sine;b1=b2;b2=overtone;
   const val=(rapid-slow)*.677+(steam-rapid)*(.079+pop)+.047*sine+.018*overtone;
   if(i<size)stream[i]=val;else stream[i-size]=mix(val,stream[i-size],ease((i-size)/join))
  }
 }
 const bed=ac.createBufferSource();
 bed.buffer=clip;bed.loop=true;
 bgGain=ac.createGain();bgGain.gain.value=.047;
 bed.connect(bgGain);bgGain.connect(scene);bed.start()
}
function refresh(){
 if(!monitor)return;
 const off=silent||document.hidden;
 monitor.gain.setTargetAtTime(off?0:.861,ac.currentTime,.018)
}
function unlock(){
 try{
  if(!ac){
   const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
   ac=new Context({latencyHint:'interactive'});
   scene=ac.createGain();room=ac.createGain();
   insideFilter=ac.createBiquadFilter();insideFilter.type='lowpass';
   insideFilter.frequency.value=inside?901:17460;
   insideFilter.Q.value=.5;
   limiter=ac.createDynamicsCompressor();
   limiter.threshold.value=-11;limiter.knee.value=11;limiter.ratio.value=6.8;
   limiter.attack.value=.002;limiter.release.value=.14;
   // A single reflection from each wall, darkened by nearby pastry.
   for(const [interval,pan,level] of [[.036,-.68,.085],[.054,.73,.096]]){
    const bounce=ac.createDelay(.1),gain=ac.createGain(),panNode=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();
    bounce.delayTime.value=interval;gain.gain.value=level;
    if(panNode.pan)panNode.pan.value=pan;
    scene.connect(bounce);bounce.connect(gain);gain.connect(panNode);panNode.connect(room)
   }
   scene.connect(room);room.connect(insideFilter);insideFilter.connect(limiter);
   monitor=ac.createGain();monitor.gain.value=0;
   limiter.connect(monitor);monitor.connect(ac.destination);
   refresh();warmKitchen();ahead();nextSnooze=ac.currentTime+.44;
   document.addEventListener('visibilitychange',refresh)
  }
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
 }catch(_){/* Browsers without an output device can continue silently. */}
}
function stopSnooze(){
 if(!purr||!ac)return;
 purr.gain.setTargetAtTime(.0001,ac.currentTime,.035);purr=null
}
const clearSounds=new Set(['click','upgrade','sonar','win','lose','bank','warn','berry','flutter']);
const intervals={warn:.46,caught:.37,meow:.71,scoop:.046,fill:.118,win:.42,lose:.42};
function cue(name,amount=1,bearing=0,pitch=1){
 if(!ac||!monitor||silent||document.hidden||!Number.isFinite(amount)||amount<=0||active.size>=26)return;
 if(!Object.prototype.hasOwnProperty.call(widths,name))return;
 const now=ac.currentTime;
 if(now-(played.get(name)??-10)<(intervals[name]||.023))return;
 played.set(name,now);
 if(name==='meow'||name==='caught'||name==='lose'){
  stopSnooze();nextSnooze=now+1.85
 }
 const src=ac.createBufferSource(),level=ac.createGain();
 src.buffer=sound(name);
 const spread=name==='foot'?.115:name==='scoop'?.093:name==='breath'?.077:.037;
 src.playbackRate.value=pitch+spread*air();
 level.gain.value=clip(amount,0,1.72);
 if(name==='breath')purr=level;
 src.connect(level);
 const output=clearSounds.has(name)?limiter:scene;
 const channel=ac.createStereoPanner?ac.createStereoPanner():null;
 if(channel){
  channel.pan.value=clip(Number(bearing)||0,-1,1);
  level.connect(channel);channel.connect(output)
 }else level.connect(output);
 active.add(src);
 src.onended=()=>{
  active.delete(src);
  src.disconnect();level.disconnect();if(channel)channel.disconnect();
  if(level===purr)purr=null
 };
 src.start(ac.currentTime+.001)
}
window.fx=function(id,volume=1,pan=0,pitch=1){
 if(id==='unlock'){unlock();return}
 cue(id,volume,pan,pitch)
};
window.audioState=function(state){
 const nextMuted=!!state.muted;
 if(nextMuted!==silent){silent=nextMuted;refresh()}
 motion=take(state.moving);alert=take(state.awake);danger=take(state.warning);
 inside=!!state.inside;
 if(!ac||!monitor||ac.state!=='running'||document.hidden||silent)return;
 const now=ac.currentTime;
 if(now-lastBg>.088){
  lastBg=now;
  insideFilter.frequency.setTargetAtTime(inside?924:17200,now,.032);
  bgGain.gain.setTargetAtTime(.076-.029*danger,now,.173)
 }
 if(motion>.051){
  if(now>=nextPaw){
   footSide=-footSide;
   cue('foot',.344+.487*motion,footSide*.21);
   nextPaw=now+(.383-.205*motion)*(1+.048*air())
  }
 }else nextPaw=now+.037;
 if(alert>.18){
  stopSnooze();nextSnooze=now+.41
 }else if(now>=nextSnooze){
  cue('breath',.64-.22*alert,.096+.081*air());
  nextSnooze=now+3.89+.231*air()
 }
 if(now>=nextTick){
  cue('clock',.096+.21*danger,(nextTick%2>1?1:-1)*.501);
  nextTick=now+(danger>.18?.625-.358*danger:.995)
 }
 if(danger>.098){
  if(now>=nextPulse){
   cue('flutter',.153+danger*.713);nextPulse=now+.96-.542*danger
  }
 }else nextPulse=now
};
})();

;
(async function main(){
'use strict';
const get=id=>document.getElementById(id),fg=get('ui'),bg=get('field'),ctx=fg.getContext('2d');
const canvasW=1600,canvasH=900,TAU=2*Math.PI,PI=Math.PI, {abs,min,max,hypot,cos,sin,floor,ceil,sqrt,atan2,random}=Math;
function resize(){const n=Math.round(min(120,max(46,min(innerWidth/16,innerHeight/9)*devicePixelRatio)));bg.width=n*16;bg.height=n*9}
resize();addEventListener('resize',resize);
const data={};
if(!window.packed){
 const r=await fetch('pantry.bin?v=4');if(!r.ok)throw Error('게임 파일을 불러오지 못했습니다.');
 const all=Number(r.headers.get('content-length')),stream=r.body.getReader(),parts=[];let n=0;
 while(true){let b=await stream.read();if(b.done)break;parts.push(b.value);n+=b.value.length;get('loadbar').value=all ? .85*n/all : .65}
 const buf=new Uint8Array(await new Blob(parts).arrayBuffer()),dv=new DataView(buf.buffer);
 let pos=4+dv.getUint32(0,true),offset=pos;
 for(const [name,size] of JSON.parse(new TextDecoder().decode(buf.slice(4,pos)))){
  data[name]=new Uint8Array(await new Response(new Blob([buf.subarray(offset,offset+size)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  offset+=size;get('loadbar').value=.85+.14*offset/buf.length
 }
}
if(window.packed)
for(const [name,v] of Object.entries(window.packed)){
 const a=atob(v);let b=new Uint8Array(a.length);
 for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);
 data[name]=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
window.packed=null;

const fx=(...a)=>window.fx?.(...a);

const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const p3=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(v,k)=>[v[0]*k,v[1]*k,v[2]*k],sub=(a,b)=>add(a,mul(b,-1)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>mul(a,1/(hypot(...a)||1)),vec=(a,z=0)=>[a.x,a.y,z],smooth=n=>clamp(n)*clamp(n)*(3-2*clamp(n));
const heading=(yaw,pitch)=>[cos(yaw)*cos(pitch),sin(yaw)*cos(pitch),sin(pitch)];
function camera(pos,yaw,pitch,fov=81){
 return {pos,forward:heading(yaw,pitch),right:[-sin(yaw),cos(yaw),0],up:heading(yaw,pitch+PI/2),fov,t,watch:0}
}

const names=['버터','민트','자몽','모카'],accents=['#ffce63','#83e6bb','#ff8b85','#c6aaed'],dyes=[[.96,.52,.16],[.14,.74,.56],[.96,.19,.31],[.48,.27,.81]];
const draw=window.bakeView(bg,data),zero=[0,0,0],tin=[-12.72,1.72,1.08];
const chapters=['딸기 생크림','솔티드 초콜릿','말차 산딸기'],smells=['설탕','딸기','초코'];
const rest=()=>({x:-10.65,y:0,yaw:0,pitch:.02,h:0,move:0,duck:false,act:0,type:'',a:0,tool:0,swing:0});
let me=rest(),id=0,peers=new Map(),net=false,boss=!net,room='',token='',conn='',quit=false;
let held=new Set(),t=0,dt=0,paused=false,guide=false,mute=false,sens=.87,looked=false;
let px=0,py=0,left=false,right=false,moveS=0,vy=0,walk=0,shake=0,glare=0,flash=0,clock0=0;
let hint='',until=0,kick=0,inRoom=false,view,hover=false,oldGen=-1,lastEvt=0;
let parts=[],pops=[],btns=[],phaseAt=0,delay=0,arm=0,grip=0,gripMode=0,wet=0,scanAt=0,scan=0,dash=0,splash=0,scoreCard=0,cooldown={},lastDab={},cached=null,lookUnlock=0,shotTimer=0;
let completed=0,best=[0,0,0],vol=1;
try{completed=clamp(+localStorage.getItem('bite.progress.v1')||0,0,3);best=JSON.parse(localStorage.getItem('bite.high.1')||'[0,0,0]')}catch{}
function save(){
 try{localStorage.setItem('bite.progress.v1',completed);localStorage.setItem('bite.high.1',JSON.stringify(best))}catch{}
}
const tell=(s,d=1.85)=>{hint=s;until=t+d};
const game=()=>({score:0,combo:0,comboUntil:0,peak:0,bonus:0,mult:1,beats:[],scoops:0,patches:0,seq:0,n:0,scene:'lobby',time:0,night:0,saved:0,goal:2,berries:[],lives:3,alert:0,stage:'sleep',left:17,round:0,danger:[],seen:{},log:[],end:'',ops:[],crumbs:0,money:0,level:0,icing:0,checks:0,shut:0,shots:0,fills:0,repaired:0,hole:0,stats:[0,0,0,0]});
let g=game(),trace=[],trRev=-1,replay=0,ending=0;
const players=()=>[...peers].map(([i,p])=>({i,p})).sort((a,b)=>a.i-b.i);
const spawn=i=>{let a=[0,-.34,.34,.65][i]||0;return {x:-cos(a)*13.07,y:-sin(a)*13.07,yaw:a,pitch:.04}};
function respawn(){
 Object.assign(me,spawn(id),{h:0,move:0,duck:false,swing:0,tool:0});held.clear();vy=0;left=right=false;dash=delay=0;arm=0;shotTimer=0;scan=4.3;scanAt=0;wet=0;grip=gripMode=0
}
const ev=(type,who=-1,a=0,b=0,c=0)=>{g.log.push([++g.seq,type,who,a,b,c]);if(g.log.length>30)g.log.shift()};
let clientCmd=0;
let requests=[];
const act=(type,a=0)=>{
 me.act=++clientCmd;me.type=type;me.a=a;
 if(remote()){
  if(requests.length<10)requests.push({act:me.act,type,a,yaw:me.yaw,pitch:me.pitch});
  flushSoon()
 }else perform(id,me)
};
peers.set(id,me);
const scene=()=>!modal.open&&g.scene==='play'&&!guide&&!paused;
function releaseLook(){if(document.pointerLockElement)document.exitPointerLock();held.clear();left=right=false}
function look(){
 if(!scene()||document.pointerLockElement||touchDevice||modal.open)return;
 try{const r=fg.requestPointerLock();r?.catch(()=>{});}catch{}
}


function sync(){
 if(g.ops.length<replay){cake.reset();replay=0}while(replay<g.ops.length)cake.stamp(g.ops[replay++]);
 if(trRev!==cake.revision){trace=cake.inspect();trRev=cake.revision}
}
function onEnter(){
 rankingStatus='';clearTouch();
 oldGen=g.n;requests=[];cake.reset();replay=0;sync();respawn();guide=false;paused=false;phaseAt=t;lastEvt=g.time>2?g.seq:0;parts=[];pops=[];until=0;cooldown={};lastDab={};cached=null;looked=false;ending=0;left=right=pen=firstClick=false;tip=1;lockTurn=null;shiftEase=0;look()
}
function begin(n=g.night){
 if(!boss){tell('방장이 출발하면 같이 들어가요.');return}
 if(started()||connecting||watching)return;
 if(remote()){if(boss){if(net)command('start',n);else joinMatch('solo','',n)}return}
 if(location.protocol.startsWith('http')){joinMatch('solo','',n);return}
 initMatch(n);onEnter();fx('upgrade')
}
function initMatch(n){
 let prev=g;g=game();g.n=prev.n+1;g.scene='play';g.night=clamp(n,0,2);
 g.goal=2+g.night+(peers.size>2?1:0);g.left=23-g.night*2;g.lives=3;g.level=0;
 const rnd=()=>random()-.5;
 const layout=[[-4.53,0],n===0?[-1.84,1.73]:[-1.72+rnd(),(random()<.5?-1:1)*(2.1+rnd())],[1.4+rnd(),-2.4+rnd()],[3.3+rnd(),1.2+rnd()],[.2+rnd(),4.58+rnd()]];
 g.berries=layout.slice(0,g.goal).map(([x,y],i)=>({i,pos:[x,y,1.14],owner:-1,home:[x,y,1.14],vel:null,lock:0,seen:false}));
 for(let {i,p} of players())g.seen[i]=p.act;
 g.level=0
}
function finish(ok){
 if(!started())return;
 g.scene='result';g.end=ok?'win':'lose';g.final=g.time;
 g.bonus=ok?g.lives*200+max(0,150-ceil(g.time))*8:0;g.score+=g.bonus;
 ev(ok?'win':'lose')
}
function lobby(){
 if(remote()){if(net){command('lobby');return}leaveOnline();return}
 if(!boss)return;let n=g.n,night=g.night;g=game();g.n=n;g.night=night;cake.reset();replay=0;sync();guide=paused=false;releaseLook()
}
const started=()=>g.scene==='play',eye=p=>vec(p,(p.duck?.81:1.28)+p.h),forward=p=>heading(p.yaw,p.pitch);
const diff=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),carry=i=>g.berries.find(b=>b.owner===i);

// Signed distances on a 20 cm grid, triangulated with surface nets.
// Negative is cake. The same field answers the spoon, movement, camera, and inspection rays.
function pastry(){
 const N=86,L=N*N,Z=34,H=.2,X=-8.5,B=-.7,len=L*Z;
 let field=new Float32Array(len),kind=new Uint8Array(len),map=new Int32Array(len),gradient=new Float32Array(len*3);
 let dirty=true,revision=0;
 const rad=(x,y)=>sqrt(x*x+y*y);
 function reset(){
  for(let k=0;k<Z;k++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const z=k*H+B,x=i*H+X,y=j*H+X,r=rad(x,y),d=r-6.965;
   let q=i+j*N+k*L;field[q]=max(d+.014*sin(41*z)+.019*sin(2*x+3*y+z)*cos(6*z),-z-.08,z-5.566)
  }
  kind.fill(0);dirty=true;revision++
 }
 reset();
 function density(x,y,z){
  let i=(x-X)*5,j=(y-X)*5,k=(z-B)*5;
  if(i<0||i>=N-1||j<0||j>=N-1||k<0||k>=Z-1)return 1.75;
  let m=floor(i),n=floor(j),h=floor(k),q=m+n*N+h*L; i-=m;j-=n;k-=h;
  const s=lerp(lerp(field[q],field[q+1],i),lerp(field[q+N],field[q+N+1],i),j);q+=L;
  return lerp(s,lerp(lerp(field[q],field[q+1],i),lerp(field[q+N],field[q+N+1],i),j),k)
 }
 function ray(p,d,range=5){
  let t=.05;
  while(t<=range){let x=p[0]+d[0]*t,y=p[1]+d[1]*t,z=p[2]+d[2]*t;if(z<.025)break;
   let f=density(x,y,z);if(f<=.018)return [x,y,z];t+=max(.049,min(.23,f*.79))}
  return null
 }
 function stamp(cmd){
  let [mode,a,b,h,w]=cmd,x=a*.01,y=b*.01,z=h*.01,r=w*.01;
  const patch=mode===1&&w>80&&rad(x,y)>5.48;
  let cx=(x-X)*5,cy=(y-X)*5,cz=(z-B)*5,n=r*5+3,V=0;
  for(let k=max(1,floor(cz-n*1.25));k<=min(Z-2,ceil(cz+n*1.25));k++){
   let p=k*H+B;if(p>5.57||p<-.12)continue;
   for(let j=max(1,floor(cy-n));j<=min(N-2,ceil(cy+n));j++)for(let i=max(1,floor(cx-n));i<=min(N-2,ceil(cx+n));i++){
    let q=i+j*N+k*L,old=field[q],u=i*H+X,v=j*H+X;
    let dz=(p-z)*(mode?.97:.82),D=sqrt((u-x)**2+(v-y)**2+dz*dz)-r;
    if(D>.42)continue;
    if(mode){
     let t=max(.0,.14-abs(D-old));let d=max(min(D,old)-t*t/.56,-p-.08,p-5.565,rad(u,v)-(patch?7.006+.017*cos(p*15):8.02));
     if(d<old-.0001){if(old>=0&&d<0)V++;field[q]=d;if(d<.28)kind[q]=patch?0:mode}
    }else{
     let d=min(-D,4.76-p);
     if(d>old){if(d>=0&&old<0)V++;field[q]=d}
    }
   }
  }
  dirty=true;revision++;return V
 }
 const corner=[0,1,N,1+N,L,1+L,N+L,N+L+1],edges=[];
 for(let a=0;a<8;a++)for(let b=1;b<8;b*=2)if(!(a&b))edges.push([a,a+b,b]);
 const cut=Array.from({length:256},(_,m)=>edges.filter(([i,j])=>((m>>i)^(m>>j))&1));
 const vs=new Float32Array(17*95000),is=new Uint32Array(610000);
 let count=0,ic=0;
 function mesh(){
  if(!dirty)return null;dirty=false;count=ic=0;
  const OFF=[1,N,L];
  for(let k=0;k<Z-1;k++)for(let j=0;j<N-1;j++)for(let i=0,q=j*N+k*L;i<N-1;i++,q++){
   let bits=(field[q]<0?1:0)+(field[q+1]<0?2:0)+(field[q+N]<0?4:0)+(field[q+N+1]<0?8:0)+(field[q+L]<0?16:0)+(field[q+L+1]<0?32:0)+(field[q+L+N]<0?64:0)+(field[q+L+N+1]<0?128:0);
   if(!bits||bits===255)continue;
   let x=0,y=0,z=0,dye=0,high=0;
   let e=cut[bits];
   for(let j=0;j<e.length;j++){
    let a=e[j][0],b=e[j][1],axis=e[j][2],r=q+corner[a],s=q+corner[b],t=field[r]/(field[r]-field[s]);
    x+=axis===1?t:a&1;y+=axis===2?t:(a>>1)&1;z+=axis===4?t:a>>2;
    let c=kind[field[r]<0?r:s];if(c){high++;dye=c}
   }
   let A=field[q+N+1]-field[q],D=field[q+L+N+1]-field[q+L],C=field[q+1]-field[q+N],F=field[q+L+1]-field[q+L+N];
   let dx=A+D+C+F,dy=A+D-C-F,dz=field[q+L]+field[q+L+1]+field[q+L+N]+field[q+L+N+1]-field[q]-field[q+1]-field[q+N]-field[q+N+1];
   let w=1/(sqrt(dx*dx+dy*dy+dz*dz)||1);
   const a=count++,b=a*17;map[q]=a;
   vs[b]=(i+x/e.length)*H+X;vs[b+1]=(j+y/e.length)*H+X;vs[b+2]=(k+z/e.length)*H+B;
   vs[b+3]=w*dx;vs[b+4]=w*dy;vs[b+5]=w*dz;vs[b+6]=high*2>=e.length?dye:0;
   vs[b+8]=vs[b+9]=vs[b+10]=1;vs[b+11]=.76;
   for(let d=0;d<3;d++)if((bits&1)!==((bits>>(1<<d))&1)){
    let u=OFF[(d+1)%3],v=OFF[(d+2)%3];
    let b=map[q-u],c=map[q-u-v],f=map[q-v];
    is[ic++]=a;is[ic++]=b;is[ic++]=c;is[ic++]=a;is[ic++]=c;is[ic++]=f
   }
  }
  if(count>95000||ic>610000)throw Error('반죽 격자 용량 부족');
  return {vertices:vs.subarray(0,count*17),indices:is.subarray(0,ic)}
 }
 const trace=[];
 // Inspector samples an outer band, so cream actually has to cross a hole.
 function inspect(){
  trace.length=0;
  for(let j=0;j<84;j++){
   let a=TAU*j/84,x=cos(a),y=sin(a);
   for(let k=0;k<11;k++){
    let z=.21+k*.41;if(density(x*6.675,y*6.675,z)<.015)continue;
    if(min(density(x*6.93,y*6.93,z),density(x*7.25,y*7.25,z),density(x*7.55,y*7.55,z),density(x*7.85,y*7.85,z))>.055)
     trace.push([x*6.95,y*6.95,z])
   }
  }
  return trace
 }
 return {reset,density,stamp,ray,inspect,mesh,get revision(){return revision}}
}
const cake=pastry();


const G=(x,y,z)=>[x,y,z];
const favor=n=>n===1?18:14, limit=()=>[7,5,4][g.night], scuffed=()=>g.hole>limit();
const lamp=()=>{const u=clamp(1-g.left/4.25),a=PI-1.21+u*2.42+(g.round%2?.38:-.29);return [10*cos(a),10*sin(a),0]};
const isLit=p=>g.stage==='eyes'&&!p.duck&&hypot(p.x-lamp()[0],p.y-lamp()[1])<2.18;
function cleanSight(a,b){
 const u=sub(b,a),d=hypot(...u);
 if(d<.28)return true;
 return !cake.ray(a,mul(u,1/d),d-.22)
}
function nearest(p){
 let r=99,hit=null;
 for(let a of trace){
  const d=diff(a,eye(p));if(d<r){r=d;hit=a}
 }
 return hit
}
function icingAim(p,precision=false){
 const o=eye(p),v=forward(p);
 // Pull the icing to the missing rim, including an entrance with no far wall.
 if(!precision){
  let d=1e3,hit=null;
  for(let a of trace){
   const dir=sub(a,o),k=dot(dir,v);if(k<.58||k>8.18)continue;
   let h=hypot(...sub(dir,mul(v,k)));
   if(h>.49+.169*k)continue;
   let s=h+.032*k;if(s<d){d=s;hit=a}
  }
  if(hit)return [...hit];if(hypot(o[0],o[1])>6.9&&!scuffed())return null
 }
 const q=cake.ray(o,v,8.21);if(!q||diff(q,o)<.48||q[2]>4.69)return null;
 return add(q,mul(v,precision?-.029:.06))
}
function scoopAim(p){
 const o=eye(p),v=forward(p),hit=cake.ray(o,v,max(3.25,hypot(p.x,p.y)-4.65)+.36*g.level);
 if(hypot(p.x,p.y)<8.65&&abs(p.pitch)<.29){
  // A narrow sightline should not leave a shelf at the player's feet.
  for(let k=.29;k<1.56;k+=.19){
   if(hit&&diff(o,hit)<k+.14)break;
   const x=o[0]+v[0]*k,y=o[1]+v[1]*k;
   if(!free(x,y,p.h,p.duck))return [x+v[0]*.295,y+v[1]*.295,p.h+1.12]
  }
 }
 if(!hit||hit[2]>4.68)return null;
 let a=add(hit,mul(v,.38));if(a[2]>=.76&&a[2]<=1.65)a[2]=1.115;return a
}
function blockedByPlayer(a,r){
 return players().some(({p})=>hypot(p.x-a[0],p.y-a[1])<r+.39&&a[2]>p.h-r&&a[2]<p.h+(p.duck?.96:1.49)+r)
}
function beat(who,base,label){
 g.combo=g.time<=g.comboUntil?g.combo+1:1;g.comboUntil=g.time+4;
 g.peak=max(g.combo,g.peak);g.mult=1+min(8,floor((g.combo-1)/2))*.25;
 const pts=Math.round(base*g.mult);
 g.score+=pts;g.beats.push({at:g.time,pts,label,combo:g.combo,who});if(g.beats.length>6)g.beats.shift();
 ev('beat',who,pts,g.combo)
}
function saveBerry(i,b){
 b.owner=-2;b.vel=null;b.pos=[...tin];g.saved++;g.money+=8;g.stats[i]++;ev('bank',i,b.i);beat(i,b.velBonus?850:700,b.velBonus?'장거리 슛':'배달 성공');
 if(g.saved>=g.goal){
  if(!scuffed())finish(true);else ev('close')
 }
}
function toss(i,p,b){
 const o=eye(p),v=forward(p);
 let target=tin,best=cleanSight(o,tin)?max(.82,dot(norm(sub(tin,o)),v)):.82,to=-2;
 for(let {i:k,p:r} of players()){
  if(k===i||carry(k))continue;let h=dot(norm(sub(eye(r),o)),v);
  if(h>best&&cleanSight(o,eye(r))){best=h;target=eye(r);to=k}
 }
 if(to===-2&&(dot(norm(sub(tin,o)),v)<.72||!cleanSight(o,tin)))target=null;
 b.owner=-1;b.pos=[...o];b.lock=g.time+.48;b.last=i;b.long=diff(o,tin)>=6;
 const a=target?sub(target,o):null,flight=a?max(.25,hypot(...a)/14):0;
 b.vel=a?add(mul(a,1/flight),[0,0,6*flight]):add(mul(v,8),[0,0,2.1]);
 ev('toss',i,to)
}
function perform(i,p){
 if(!started()||p.act<=(g.seen[i]||0))return;
 g.seen[i]=p.act;
 const type=p.type;
 if(type==='toss'){const b=carry(i);if(b)toss(i,p,b);return}
 if(type==='buy'){
  let k=+p.a;if(![1,2].includes(k))return;
  const key=k===1?'level':'icing',price=favor(k)*(1+g[key]);
  if(g[key]>=2||g.money<price)return;
  g.money-=price;g[key]++;ev('up',i,k);return
 }
 if(type==='ping'){ev('ping',i,add(eye(p),mul(forward(p),3.5)));return}
 if(type==='lift'){if(carry(i))toss(i,p,carry(i));ev('rescue',i);return}
 if(!['dig','fill','pen'].includes(type)||cooldown[i]>g.time)return;
 const fill=type!=='dig',fine=type==='pen',shot=fill?icingAim(p,fine):scoopAim(p);
 if(!shot){if(!fill||fine||scuffed())ev('far',i,fill?1:0);return}
 const r=fine?.226:fill?1.235+g.icing*.145:1.144+g.level*.117;
 if(fill&&blockedByPlayer(shot,r)){ev('stuck',i);return}
 if(fill&&lastDab[i]&&diff(lastDab[i],shot)<(fine?.105:.195))return;
 const m=fill?clamp(floor(Number(p.a)||1),1,3):0;
 if(g.ops.length>4095){ev('limit',i);return}
 const stamp=[m,...shot.map(v=>Math.round(100*v)),Math.round(100*r)];
 let vol=cake.stamp(stamp);g.ops.push(stamp);replay++;
 const old=g.hole;sync();g.hole=trace.length;
 cooldown[i]=g.time+(fine?.058:fill?.117:.209);
 if(fill){
   lastDab[i]=shot;g.fills++;ev('fill',i,shot,m);if(old>g.hole&&g.patches<g.goal*3){g.patches++;beat(i,65,'크림 마감')}
   if(old>limit()&&!scuffed()){g.repaired++;g.money+=1;ev('closed',i)}
   if(g.saved>=g.goal&&!scuffed())finish(true)
 }else{
   lastDab[i]=null;g.shots++;if(vol>26&&g.scoops<g.goal*8){g.scoops++;beat(i,20+5*max(0,min(4,floor(vol/216))),'한입!')}
   if(g.stage==='sleep')g.left=max(.01,g.left-[.09,.72,.32][g.night]);
   let dollars=clamp(floor(vol/216),0,4);
   g.money+=dollars;g.crumbs+=dollars;
   ev('scoop',i,shot,dollars);
   for(let b of g.berries)if(!b.seen&&b.owner===-1&&cake.density(...b.pos)>.03){b.seen=true;ev('reveal',i,b.i);beat(i,120,'딸기 발견')}
 }
}
function berryMove(b){
 if(b.owner===-2)return;
 let p=peers.get(b.owner);
 if(b.owner>=0&&p){
  b.pos=add(eye(p),[0,0,.63]);if(diff(eye(p),tin)<2.28)saveBerry(b.owner,b);
  return
 }
 if(b.owner>=0){b.owner=-1;b.pos=[...b.home];b.vel=null;b.seen=cake.density(...b.home)>.02}
 if(b.vel){
  const n=ceil(dt/.022)||1,h=dt/n;
  for(let k=0;k<n;k++){
   b.vel[2]-=12*h;let dst=add(b.pos,mul(b.vel,h));
   if(diff(dst,tin)<1.49){b.velBonus=b.long;saveBerry(b.last,b);return}
   if(cake.density(...dst)<.22||hypot(dst[0],dst[1])>14.35||dst[2]<.56){
    if(dst[2]<.56)b.pos[2]=.57;
    b.vel=null;break
   }
   b.pos=dst;
   if(g.time>b.lock-.415)for(const {i,p} of players()){
    if(i!==b.last&&!carry(i)&&diff(eye(p),dst)<1.32&&cleanSight(eye(p),dst)){b.owner=i;b.vel=null;ev('pass',i,b.i);if(!b.relays){b.relays=1;beat(i,300,'찰떡 패스')}return}
   }
  }
 }
 if(g.time<b.lock||b.vel||cake.density(...b.pos)<.015)return;
 for(let {i,p} of players()){
  if(!carry(i)&&diff(eye(p),b.pos)<1.45&&cleanSight(eye(p),b.pos)){
   b.owner=i;b.seen=true;ev('berry',i,b.i);if(!b.picked){b.picked=1;beat(i,170,'딸기 확보')}return
  }
 }
}
function authority(){
 if(!boss||!started())return;
 g.time+=dt;if(g.time>g.comboUntil){g.combo=0;g.mult=1}g.left-=dt*(g.night===2&&g.stage==='sleep'&&g.berries.some(b=>b.owner>=0)?2.85:1);
 for(let {i,p} of players())if(i!==id&&p.act>(g.seen[i]||0)){
  if(Array.isArray(p.req)){for(const q of p.req.slice(0,8))if(q&&Number.isFinite(q.act)&&Number.isFinite(q.yaw)&&Number.isFinite(q.pitch))perform(i,{...p,act:q.act,type:q.type,a:q.a,pitch:q.pitch,yaw:q.yaw})}
  else perform(i,p)
 }
 if(!started())return;
 for(let b of g.berries)berryMove(b);
 if(!started())return;
 if(g.stage==='eyes'){
  for(let {i,p} of players())if(isLit(p)&&!g.danger.includes(i)){g.danger.push(i);ev('spotted',i)}
 }
 if(g.left>0)return;
 if(g.stage==='sleep'){g.stage='bell';g.left=5.5;ev('warn')}
 else if(g.stage==='bell'){g.stage='eyes';g.left=4.25;g.danger=[];ev('look')}
 else {
  if(scuffed()||g.danger.length){g.lives--;g.combo=0;g.comboUntil=0;g.mult=1;ev('caught',g.danger[0]??-1,scuffed()?1:0);if(!g.lives){finish(false);return}}
  else{g.checks++;g.money+=6;if(g.checks<=3)beat(-1,95,'들키지 않았다!');ev('relief')}
  g.stage='sleep';g.left=max(11,18-g.night*2-g.round*.65);g.round++;g.danger=[]
 }
}
function spray(pos,c,n=9){
 for(let i=0;i<n;i++){
  let a=random()*TAU,s=.7+random()*2;
  parts.push({p:[...pos],v:[s*cos(a),s*sin(a),random()*3+1.4],age:0,rad:.035+random()*.064,color:c})
 }
 if(parts.length>47)parts.splice(0,parts.length-47)
}
function events(){
 for(const [n,k,i,a,b] of g.log){
  if(n<=lastEvt)continue;lastEvt=n;
  const own=i===id;
  if(k==='beat'){fx('click',a>100?.66:.36,0,1.05+min(10,b)*.075);if(own&&a>=170)navigator.vibrate?.(18)}else if(k==='scoop'||k==='fill'){
   let fill=k==='fill';fx(k,own?.93:.52);
   spray(a,fill?[[1,1,1],[1,.88,.77],[1,.48,.58],[.55,.3,.23]][b]:[1,.65,.31],fill?4:11);
   if(own){
    shake=fill?.04:.136;arm=1;
    if(!fill&&b)pops.push({a,age:0,v:'+'+b})
   }
  }else if(k==='berry'||k==='pass'){fx('berry');tell(own?'딸기 확보! 과자 통으로 옮기세요.':names[i]+'가 딸기를 들었어요.',1.4);if(own)flash=.42}
  else if(k==='reveal'){fx('sonar');tell('딸기 발견! 가까이 다가가세요.',1.4)}
  else if(k==='bank'){fx('bank');spray(tin,[1,.44,.47],18);tell(names[i]+' 배달 성공!  설탕 +8',1.55)}
  else if(k==='close'){tell('배달 완료! 생크림으로 입구만 막으면 성공',3.2);scan=6}
  else if(k==='toss'){fx('dash',.65)}
  else if(k==='closed'){fx('relief',.6);tell('감쪽같이 덮었어요!',1.18)}
  else if(k==='far'&&own&&t>until)tell(a?'케이크 쪽을 보고 크림을 짜세요.':'케이크에 조금 더 가까이 가세요.',.92);
  else if(k==='limit')tell('이번 판의 작업 한도에 도달했어요.');
  else if(k==='stuck'&&own)tell('한 걸음 물러나서 막으세요.',.88);
  else if(k==='up'){fx('upgrade');tell((a===1?'큰 숟가락':'왕깍지')+' 강화! 팀 전원 적용')}
  else if(k==='ping'){fx('sonar');scan=5}
  else if(k==='warn'){fx('warn');scan=5.9}
  else if(k==='look')fx('meow');
  else if(k==='spotted'&&own){glare=.78;tell('불빛에 들켰어요!',1.2)}
  else if(k==='caught'){fx('caught');glare=.59;shake=.5;tell(a?'파낸 자국을 들켰어요!':'불빛에 걸렸어요!')}
  else if(k==='relief'){fx('relief');tell('무사 통과!  설탕 +6')}
  else if(k==='rescue'&&own){respawn();tell('접시로 돌아왔어요.')}
  else if(k==='win'||k==='lose'){
   phaseAt=t;releaseLook();paused=guide=false;clearTouch();fx(k);ending=1;
   if(k==='win'){completed=max(completed,g.night+1);best[g.night]=max(best[g.night],g.score);save()}
  }
 }
 for(let v of parts){
  v.age+=dt;v.v[2]-=10*dt;v.p=add(v.p,mul(v.v,dt));if(v.p[2]<.14){v.p[2]=.14;v.v[2]*=-.46}
 }
 parts=parts.filter(v=>v.age<.69);pops=pops.filter(p=>(p.age+=dt)<.7)
}


const axis=k=>held.has(k)?1:0;
const stepCamera=(x,y)=>{
 if(!scene())return;
 me.yaw+=clamp(x,-200,200)*.00253*sens;me.pitch=clamp(me.pitch-y*.00253*sens,-1.22,1.25);lockTurn=null
};
let lockTurn=null,pen=false,tip=1,queued='',shiftEase=0,firstClick=false,askReset=false;
function mouse(e){
 const r=fg.getBoundingClientRect();
 px=1600*(e.clientX-r.left)/r.width;py=900*(e.clientY-r.top)/r.height
}
function resume(){paused=guide=askReset=false;look()}
function turn(){
 let b=goalPoint();
 if(b){
  const [x,y,z]=sub(b,eye(me)),ya=atan2(y,x);
  lockTurn=[me.yaw+atan2(sin(ya-me.yaw),cos(ya-me.yaw)),atan2(z,hypot(x,y))];
  scan=max(scan,2.7)
 }
}
function goalPoint(){
 if(carry(id))return tin;
 if(g.saved>=g.goal)return nearest(me);
 let best=1e3,b=null;
 for(let v of g.berries)if(v.owner===-1){let d=diff(eye(me),v.pos);if(d<best){best=d;b=v.pos}}
 return b||nearest(me)||tin
}
function askTool(type){
 if(!scene()||shotTimer>.001)return;
 let fill=type!=='dig',fine=fill&&pen;
 me.tool=fill?1:0;gripMode=me.tool;me.swing=.32;
 act(fine?'pen':type,tip);
 shotTimer=fine?.084:fill?.155:.296;
 kick=1;
 if(fill)wet=.45
}
fg.addEventListener('pointerdown',e=>{
 if(modal.open)return;e.preventDefault();mouse(e);fx('unlock');if(e.pointerType==='touch'&&handleTouch(e))return;
 const btn=btns.find(b=>b.hot(px,py));
 if(btn){fx('click');btn.run();return}
 if(!scene())return;
 if(!document.pointerLockElement){look();if(!firstClick&&net&&!boss){firstClick=true;return}}
 if(e.button===0){left=true;askTool('dig')}
 if(e.button===2){right=true;askTool('fill')}
 if(e.button===1)turn()
});
addEventListener('pointerup',e=>{if(e.pointerType==='touch'){dropTouch(e);return}if(e.button===0)left=false;if(e.button===2)right=false});
addEventListener('mousemove',e=>{
 if(!document.pointerLockElement)mouse(e);
 if(document.pointerLockElement||scene()&&(e.buttons&7))stepCamera(e.movementX,e.movementY)
});
fg.addEventListener('wheel',e=>{
 if(!scene())return;
 e.preventDefault();tip=(tip+Math.sign(e.deltaY)+2)%3+1;pen=true;wet=1.5;gripMode=1;
 tell(smells[tip-1]+' 펜   ·   C로 굵은 크림',1.4)
},{passive:false});
fg.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerlockchange',()=>{
 if(!document.pointerLockElement){left=right=false;held.clear();if(looked&&scene())paused=true}
 else looked=true
});
addEventListener('keydown',e=>{
 if(modal.open)return;const k=e.code;
 if(e.metaKey||e.altKey||e.ctrlKey&&!k.startsWith('Control'))return;
 if(['Tab','Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','F1'].includes(k))e.preventDefault();
 if(e.repeat)return;
 fx('unlock');held.add(k);
 if(k==='KeyM'){mute=!mute;return}
 if(k==='KeyH'||k==='F1'){howLan=false;guide=!guide;paused=false;if(guide)releaseLook();else look();return}
 if(k==='Escape'||k==='KeyP'){
  if(guide||paused){resume();return}
  if(started()){paused=true;releaseLook()}return
 }
 if(guide||paused)return;
 if(!started()){
  if(k==='Enter')begin(g.scene==='result'&&g.end==='win'&&g.night<2?g.night+1:g.night);
  if(g.scene==='lobby'&&boss&&k.startsWith('Digit'))g.night=clamp(+k.slice(-1)-1,0,min(2,completed));
  return
 }
 if(k==='Tab')turn();
 if(k==='KeyQ'&&t>scanAt){act('ping');scan=5;scanAt=t+6.5}
 if(k==='KeyE'){if(carry(id)){act('toss');me.swing=.3;kick=1}else tell('딸기에 다가가면 자동으로 들어요.',1.15)}
 if(k==='KeyF')askTool('dig');
 if(k==='KeyG')askTool('fill');
 if(k==='KeyC'){pen=!pen;tip=1;gripMode=1;wet=1.4;tell(pen?'설탕 펜  ·  휠로 색 변경':'굵은 크림  ·  입구를 막아요.',1.15)}
 if(k==='KeyR'){if(carry(id))tell('딸기를 던진 다음 돌아가세요.',1.23);else act('lift')}
 if(k==='Digit1'||k==='Digit2'){
  let a=k==='Digit1'?1:2,c=a===1?g.level:g.icing;
  if(c>=2)tell('이미 최고 단계예요.',1);else if(g.money<=(1+c)*favor(a)-1)tell('설탕이 더 필요해요.',1);
  else act('buy',a)
 }
 if(k==='Space'&&me.h<.015&&!me.duck){vy=5.4;fx('jump',.72)}
});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('blur',()=>{held.clear();left=right=false;if(started()&&!net&&!guide){paused=true;releaseLook()}});
function free(x,y,z,c){
 if(hypot(x,y)>14.42||hypot(x-tin[0],y-tin[1])<1.33)return false;
 if(hypot(x,y)>8.38)return true;
 return cake.density(x,y,z+.47)>.131&&cake.density(x,y,z+.79)>.228&&cake.density(x,y,z+(c?.94:1.39))>.173
}
function drive(){
 let p=me,go=scene();
 p.swing=max(0,p.swing-dt);shotTimer=max(0,shotTimer-dt);wet=max(0,wet-dt);kick=max(0,kick-dt*3.52);arm=max(0,arm-dt*4.6);scan=max(0,scan-dt);
 if(go){
  const dx=axis('ArrowRight')-axis('ArrowLeft'),dy=axis('ArrowDown')-axis('ArrowUp');
  if(dx||dy)stepCamera(dx*dt*813,dy*dt*565);
  if(lockTurn){const n=1-expStep(13);p.yaw=lerp(p.yaw,lockTurn[0],n);p.pitch=lerp(p.pitch,lockTurn[1],n);if(abs(p.yaw-lockTurn[0])+abs(p.pitch-lockTurn[1])<.012)lockTurn=null}
 }
 let duck=go&&!!(axis('ShiftLeft')||axis('ShiftRight')||axis('ControlLeft')||joy.duck);
 if(!duck&&p.duck&&!free(p.x,p.y,p.h,false))duck=true;
 p.duck=duck;shiftEase=lerp(shiftEase,duck?1:0,clamp(dt*11));
 let x=go?axis('KeyW')-axis('KeyS')-joy.y:0,y=go?axis('KeyD')-axis('KeyA')+joy.x:0,s=hypot(x,y);
 p.move=s?(duck?.57:1):0;moveS=lerp(moveS,p.move,clamp(12*dt));walk+=dt*moveS*9;
 if(s){
  let m=(carry(id)?3.98:4.75)*(duck?.6:1)*(pen&&right?.51:1),step=ceil(dt*m/.097),d=m*dt/s/step;
  let u=d*(x*cos(p.yaw)-y*sin(p.yaw)),v=d*(x*sin(p.yaw)+y*cos(p.yaw));
  for(let q=0;q<step;q++){
   if(free(p.x+u,p.y,p.h,duck))p.x+=u;
   if(free(p.x,p.y+v,p.h,duck))p.y+=v
  }
 }
 vy-=15*dt;let z=max(0,p.h+vy*dt);
 if(vy<0||free(p.x,p.y,z,duck))p.h=z;else vy=0;if(!p.h)vy=0;
 if(go&&shotTimer<=0){
  if(right||held.has('KeyG'))askTool('fill');
  else if(left||held.has('KeyF'))askTool('dig')
 }
 if(!wet&&!right&&!held.has('KeyG')&&!pen)gripMode=0;
 grip=lerp(grip,gripMode,clamp(dt*15));
 if(p.tool&&!gripMode)p.tool=0
}
const expStep=n=>Math.exp(-dt*n);


const camVec=(f,r,h)=>add(mul(view.forward,f),add(mul(view.right,r),mul(view.up,h)));
function screen(p){
 const u=sub(p,view.pos),d=dot(u,view.forward);
 if(d<.075)return null;
 let k=800/Math.tan(view.fov*PI/360)/d;
 return {x:800+dot(u,view.right)*k,y:450-dot(u,view.up)*k,d}
}
function cameraNow(){
 if(!started()){
  return camera([-13.85,0,2.62],-.275+.017*sin(t*.31),.232,85)
 }
 const intro=smooth(1-g.time/1.54);
 const z=intro*3.75+1.28+me.h+.024*moveS*sin(walk)-.465*shiftEase;
 return camera(vec(me,z),me.yaw+.257*intro+shake*.023*sin(t*52),me.pitch+.071*intro+shake*.025*cos(t*77)+arm*.009,86+moveS*2-2.7*shiftEase)
}
function hands(items){
 const v=view,fill=grip>.49,slip=sin(PI*grip),press=sin(PI*kick),s=press*press;
 let A=-s*(fill?.204:.38),tilt=.06*s-.043*arm;
 const r=camVec(-sin(A),cos(A),0),f=camVec(cos(A),sin(A),0);
 const basis=[...add(mul(f,cos(tilt)),mul(v.up,sin(tilt))),...r,...add(mul(v.up,cos(tilt)),mul(f,-sin(tilt)))];
 const bob=.016*moveS*sin(walk*.5)+.004*sin(t*2),h=.017*moveS*cos(walk)+.004*sin(t*2)-.19*slip;
 let offset=camVec((fill?.031:.066)*s-.041*arm,bob+.047*arm,h+.009*arm-.045*s);
 let item={name:fill?'Icing':'Spoon',pos:add(v.pos,offset),basis,kind:4};
 let off=camVec(-.033+.012*moveS,-.05-bob,.027+h*.37+.023*arm);
 items.push({name:'Paw',basis:[...v.forward,...v.right,...v.up],kind:4,pos:add(v.pos,off)});
 if(carry(id))items.push({name:'Berry',pos:add(add(v.pos,off),camVec(.92,-.491,-.137+.012*sin(t*4))),yaw:me.yaw-.32+.09*sin(t*4),kind:4,scale:.322});
 items.push(item);
 if(!fill&&arm>.1){
  let O=item.pos,M=basis;
  const tip=[0,1,2].map(k=>O[k]+M[k]*1.074+M[k+3]*.454-M[k+6]*.02);
  items.push({name:'Flake',pos:tip,kind:4,scale:.088*smooth(arm*2),color:[1.15,.695,.347]})
 }
}
function render(){
 view=cameraNow();view.flavor=g.night;view.rebuild=cake.mesh();
 const cover=!started(),alert=g.stage==='eyes',warning=g.stage==='bell',win=g.end==='win';
 const L=lamp();view.spot=[L[0],L[1],0,alert?1:0];view.watch=alert?1:0;
 const items=[{name:'Sky',pos:zero,kind:3},{name:'Bakery',pos:zero},{name:'Cake',pos:zero,kind:1,scale:cover?.75:1},{name:'Crown',pos:zero,scale:cover?.75:1,color:[[1,1,1],[.94,.8,.71],[.86,1,.74]][g.night]}];
 // The chef leans over the counter and follows the mice around its rim.
 let catPos=cover?[4.4,4.95,3.05+.075*sin(t*2.15)]:[3.48+.22*sin(t*.67),14.86,.15+.109*sin(t*2.56)+(alert?.54:warning?.52*smooth(1-g.left/5.5):0)];
 let yaw=cover?.271:.837+.153*sin(t*.61);
 items.push({name:alert||cover&&!win||warning&&g.left<1.23?'Chef':'Nap',kind:5,pos:catPos,yaw,scale:cover?.74:1,noCast:true});
 if(cover){
  items.push({name:'Mouse',pos:[-10.35,-.22,1.29],yaw:-.21+.08*sin(t),kind:2,color:dyes[id],time:t,scale:1.52});
  items.push({name:'Berry',kind:7,pos:[-9.72,1.23+.061*sin(t*1.21),2.78+.084*sin(t*2.5)],yaw:.26+sin(t*1.48)*.16,scale:1.23})
 }else{
  items.push({name:'Tin',pos:[tin[0],tin[1],.045]});
  for(let {i,p} of players()){
   if(i===id)continue;
   items.push({name:'Mouse',pos:vec(p,.086+p.h),yaw:p.yaw+PI,kind:2,color:dyes[i],clip:p.duck?2:p.swing>0?3:p.move>0?1:0,time:p.swing>0&&!p.duck?.52-p.swing:t+i*.47});
  }
  for(let f of g.berries){
   if(f.owner===id)continue;
   if(f.owner===-2){
    let a=f.i*2.39;
    items.push({name:'Berry',kind:7,pos:add(tin,[cos(a)*.58,sin(a)*.58,.21+sin(t*2+f.i)*.051]),scale:.75,yaw:PI+a*.21});continue
   }
   if(f.owner<0&&!f.seen&&cake.density(...f.pos)<-.52)continue;
   let p=add(f.pos,[0,0,.077*sin(t*3+f.i)]);
   items.push({name:'Berry',kind:7,pos:p,scale:f.owner>=0?.86:1.07,yaw:atan2(p[1]-me.y,p[0]-me.x)+.15*sin(2.1*t+f.i)})
  }
  for(let a of parts)items.push({name:'Flake',pos:a.p,yaw:t*7+a.p[0],color:a.color,scale:a.rad*clamp((.69-a.age)*4),noCast:true});
  if(g.time>.44)hands(items)
 }
 draw(items,view)
}

const ink='#301b35',spruce='#42304c',pine='#3a233c',vellum='#fff3da',peach='#ffdc98',gold='#ffcc57',cran='#d62851',coral='#ff8f98',mint='#83f3cc',shade='rgba(43,23,49,.91)';
const within=(x,y,w,h,a,b)=>x<=a&&x+w>=a&&y<=b&&y+h>=b;
const pastryTouch=window.matchMedia('(pointer:coarse)');
const quietPastry=window.matchMedia('(prefers-reduced-motion:reduce)');
function box(x,y,w,h,c,r=0,line='',k=2){
 ctx.beginPath();ctx.roundRect(x,y,max(.01,w),max(.01,h),min(r,max(0,w*.5),max(0,h*.5)));
 ctx.fillStyle=c;ctx.fill();if(line){ctx.strokeStyle=line;ctx.lineWidth=k;ctx.stroke()}
}
function disk(x,y,r,c,line='',w=2){
 ctx.beginPath();ctx.arc(x,y,max(0,r),0,TAU);ctx.fillStyle=c;ctx.fill();
 if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke()}
}
function stroke(x,y,u,v,c,w=2){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle=c;ctx.stroke()
}
function text(s,x,y,size,c=vellum,align='left',w=1550,weight=800,edge=0,face='sans'){
 const font=face==='number'?'Arial Black, "Bite", "Arial", sans-serif':face==='roman'?'Georgia,serif':face==='sans'&&size<26?'"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif':'"Bite","Noto Sans KR","Malgun Gothic",sans-serif';
 ctx.font=weight+' '+size+'px '+font;
 ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';
 if(edge){ctx.lineWidth=edge;ctx.strokeStyle=ink;ctx.strokeText(s,x,y,w)}
 ctx.fillStyle=c;ctx.fillText(s,x,y,w)
}
function twinkle(x,y,r,c){
 ctx.beginPath();ctx.moveTo(x,y-r);
 ctx.quadraticCurveTo(x+r*.13,y-r*.1,x+r*.78,y);
 ctx.quadraticCurveTo(x+r*.16,y+r*.12,x,y+r);
 ctx.quadraticCurveTo(x-r*.12,y+r*.14,x-r*.78,y);
 ctx.quadraticCurveTo(x-r*.1,y-r*.16,x,y-r);ctx.fillStyle=c;ctx.fill()
}
const patPaths=new Map();
function deco(d,fill,line='',width=2){
 if(!patPaths.has(d))patPaths.set(d,new Path2D(d));
 const path=patPaths.get(d);
 if(fill){ctx.fillStyle=fill;ctx.fill(path)}
 if(line){ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke(path)}
}
function drench(y,h,hi,lo){let a=ctx.createLinearGradient(0,y,0,y+h);a.addColorStop(0,hi);a.addColorStop(1,lo);return a}
function fruit(x,y,r,active=true){
 ctx.save();ctx.translate(x,y);ctx.scale(r/20,r/20);ctx.rotate(.17);
 deco('M0 21C-6 21 -20 6 -18 -6 Q-17 -20 0 -16 Q17 -20 18 -6 C20 6 6 21 0 21Z',active?'#d32048':'#62425d',active?'#ffc2af':'#946577',2);
 if(active){
  deco('M0 14Q-21 0 -14 -11Q-9 -19 7 -13Q20 -10 12 4Q5 14 0 14Z','#ff4e5e');
  for(let [x,y] of [[-7,-1],[3,-3],[10,1],[-3,7],[4,9]])stroke(x,y,x-.6,y+1.4,'#ffefad',2.7);
  stroke(-11,-6,-9,-8,'#fff7df',3)
 }
 deco('M0 -14 Q-9 -24 -16 -18L-8 -14L-13 -8L-3 -11L0 -6L5 -12L14 -9L9 -15L15 -20Q8 -23 3 -16L4 -23 L1 -24Z',active?'#87e08e':'#937684',active?'#347159':'#794d68',1.2);
 ctx.restore()
}
function insignia(key,x,y,size=32,c=ink){
 ctx.save();ctx.translate(x,y);ctx.scale(size/40,size/40);
 const l=(d,w=3)=>deco(d,'',c,w);
 if(key==='cup'){
  l('M-10 -11L-17 -11Q-17 0 -9 0M10 -11H17Q17 0 9 0M0 6V13M-9 15H9',4);
  deco('M-12 -15H12V-6Q12 5 0 8Q-12 5 -12 -6Z',c);twinkle(0,-5,7,c===gold?ink:'#975638')
 }else if(key==='send'){
  deco('M-18 -2L17 -16L9 17L-1 8L-8 14L-7 4Z',c,c,2);
  deco('M-10 4L12 -11L-3 6L-7 14Z',c===ink?peach:ink);
 }else if(key==='book'){
  l('M0 -9Q-8 -15 -17 -12L-17 12Q-9 9 0 14Q11 9 17 12V-12Q8 -15 0 -9V14');
  l('M-12 -5L-6 -4M-12 2L-6 3M6 -4L12 -5M6 3L12 2',2.5)
 }else if(key==='lock'){
  l('M-9 0V-7A9 9 0 0 1 9 -7V0',4);
  box(-14,-3,28,20,c,5);disk(0,5,3,ink);stroke(0,4,0,10,ink,3)
 }else if(key==='play'){
  deco('M-9 -14L15 0L-9 14Z',c,c,5)
 }else if(key==='team'){
  disk(-6,-6,8,c);deco('M-19 14Q-18 3 -6 3Q6 3 7 14Z',c,c,2);
  deco('M2 -12Q16 -14 15 -5Q14 2 3 0Q7 -5 2 -12M5 3Q18 1 20 13H11Q10 7 5 3',c)
 }else if(key==='home'){
  l('M-16 0L0 -15L16 0M-11 -4V14H11V-4',4);box(-3,4,6,12,c,2)
 }else if(key==='back'){
  l('M-2 -11L-14 0L-2 11M-12 0H14',5)
 }else if(key==='spoon'){
  ctx.rotate(.6);ctx.beginPath();ctx.ellipse(0,-8,9,12,0,0,TAU);ctx.fillStyle=c;ctx.fill();stroke(0,0,0,18,c,5)
 }else if(key==='cream'){
  ctx.rotate(.47);deco('M-13 -12 Q0 -19 13 -12L3 11H-3Z M-3 13H3L2 19H-2Z',c);
  l('M-8 -20Q0 -15 8 -20')
 }else if(key==='heart'){
  deco('M0 16C-29 -6 -11 -22 0 -11C11 -22 29 -6 0 16Z',c,c,2);stroke(-10,-5,-8,-7,vellum,3)
 }else if(key==='sugar'){
  deco('M-15 -9L1 -16L15 -8L-1 -2Z','#fffef6');
  deco('M-15 -7L-2 0V16L-15 8Z','#f4d6a5');deco('M0 0L15 -6V9L0 16Z','#d79877')
 }else if(key==='cat'){
  deco('M-16 -3L-15 -17L-5 -10Q0 -12 5 -10L15 -17L16 -3C29 22 -29 22 -16 -3Z',c,c,1.6);
  if(g.stage==='sleep'){lCat(-8);lCat(8)}
  else {disk(-8,1,3,ink);disk(8,1,3,ink)}
  disk(0,5,2.3,ink);
  function lCat(a){stroke(a-3,2,a+2,1,ink,2.7)}
 }
 ctx.restore()
}
function addBtn(x,y,w,h,run,active=true){
 let hot=(u,v)=>within(x,y,w,h,u,v)&&!document.pointerLockElement;
 let focus=hot(px,py)&&active;
 if(active)btns.push({hot,run});
 if(focus)hover=true;return focus
}
function button(x,y,w,h,s,run,type=0,sz=24,active=true,key=''){
 const on=addBtn(x,y,w,h,run,active);
 if(on)y-=3;
 let fg=!active?'#d7beca':type===1?ink:vellum,hi=!active?'#655069':type===1?on?'#fffbe0':'#ffe49a':type===2?on?'#75445b':'#4b314a':on?'#ff6873':'#ff4c64';
 let lo=!active?'#553e58':type===1?on?'#ffdb6e':'#ffbf52':type===2?'#372038':'#e42751';
 let border=!active?'#916e7b':on?'white':type===1?'#fff5c5':type===2?'#bd8777':'#ffb092';
 const radius=min(26,h*.34);
 box(x,y+6,w,h,type===1?'#b96032':type===2?'#1f1227':'#901733',radius,ink,5);
 box(x,y,w,h,drench(y,h,hi,lo),radius,border,on?4:2.5);
 stroke(x+radius,y+5,x+w-radius,y+5,'#fff8d744',3);
 if(h>=80&&active){
  twinkle(x+36,y+h*.43,11,on?'white':type===1?'#fffde5':peach);
  twinkle(x+w-39,y+h*.58,12,on?'white':type===1?'#fffde5':peach)
 }
 let count=key?min(sz*1.17,42):0,span=min(w-(h>=80?98:26),s.length*sz*1.01+count+12);
 if(key)insignia(key,x+w/2-span/2+count*.48,y+h*.5,count,type===2?gold:fg);
 text(s,x+w*.5+(key?count*.6:0),y+h/2,sz,fg,'center',max(20,span-count-7),850,0,'impact')
}
function tag(s,x,y,w,c=vellum,sz=20){
 box(x-w/2,y-23,w,46,shade,14,'#ffe6b54d',1.4);text(s,x,y,sz,c,'center',w-19)
}
function rule(x,y,w,c){
 twinkle(x,y,6,c);stroke(x+9,y,x+w-9,y,c,1.2);twinkle(x+w,y,6,c)
}
function bar(x,y,w,h,k,c){
 box(x,y,w,h,'#1b1226cc',h/2);if(k>.001)box(x+1,y+1,(w-2)*clamp(k),h-2,c,h/2)
}
function veil(){
 let gr=ctx.createLinearGradient(0,0,803,0);
 gr.addColorStop(0,'#27142cf5');gr.addColorStop(.47,'#2c172fdd');gr.addColorStop(.76,'#3c1d35a3');gr.addColorStop(1,'#37192e00');box(0,0,1600,900,gr);
 box(0,655,1600,245,drench(655,245,'#21122600','#190a20a8'));
}
async function invite(){
 if(!room)return;try{await navigator.clipboard.writeText(room);tell('초대 주소를 복사했어요.',3)}catch{prompt('친구에게 이 초대 주소를 보내세요.',room)}
}

// Outlined like a piped biscuit. The glyphs stay the same on every platform.
const pastryGlyph=[
 'M31 2H46 M8 24H72 M38 46C5 46 5 85 38 85C71 85 71 46 38 46 M98 4V88 M99 42H120 M26 106V126H105',
 'M36 6C-3 6 -3 53 36 53C76 53 76 6 36 6 M96 3V53 M14 73V129H97V73 M15 98H96',
 'M8 4H67V76H8Z M98 4V88 M99 42H120 M26 103V126H105',
 'M12 6L9 82 M8 118V120'
];
function logo(){
 const beat=quietPastry.matches?0:sin(t*2.45);
 ctx.save();ctx.translate(75,145+beat*2.4);ctx.rotate(-.04);ctx.scale(1.08,1.01);
 for(let j=0;j<5;j++)for(let i=0;i<4;i++){
  ctx.save();ctx.translate([0,143,269,424][i],[6,-4,1,6][i]+[10,7,5,0,0][j]);ctx.rotate([-.042,.011,.042,.141][i]);
  deco(pastryGlyph[i],'',[ink,'#b73850','#e36a58',i===3?gold:'#fff2cf',i===3?'#ffe386':'#fff9e9'][j],[38,28,22,19,15][j]*(i===3?1.46:1));
  ctx.restore()
 }
 ctx.restore();
 ctx.save();ctx.translate(302,70);ctx.rotate(-.059);
 deco('M-140 -16L-185 -16L-171 3L-186 23L-136 23L-128 14H129L139 23H185L171 2L185 -16H134Z','#be2748',ink,4);
 box(-143,-26,286,53,'#f33752',9,ink,4);
 stroke(-136,-20,136,-20,'#ffbd88',1.8);stroke(-136,20,136,20,'#ffbd88',1.8);
 text('O N E   B I T E',0,0,26,vellum,'center',218,900,0,'roman');
 twinkle(-112,0,10,peach);twinkle(112,0,10,peach);
 ctx.restore();
 fruit(478,107+beat*3,30);twinkle(533,72,15-4*beat,gold);twinkle(553,97,7,peach);
 twinkle(76,102,20+4*beat,gold);twinkle(46,124,8,vellum);
}
function sliceIcon(x,y,i){
 ctx.save();ctx.translate(x,y);ctx.rotate(-.12);
 const [cream,filling,sponge]=[['#fff2d5','#e64456','#ffbd6b'],['#975340','#f2c28b','#62343a'],['#d3e991','#ff5c69','#659452']][i];
 deco('M-24 -4L3 -18Q23 -16 25 -4L25 17L-24 14Z',sponge,ink,3);
 deco('M-23 5L24 7V11L-23 9Z',filling);
 deco('M-24 -5L4 -19Q24 -18 25 -4V3Q20 11 17 2L-6 0Q-11 11 -15 0L-24 -1Z',cream,ink,2);
 if(i===1){box(0,-25,16,15,'#56313a',3,'#d79b6a',1);stroke(8,-24,8,-12,'#d79b6a',1)}
 else fruit(6,-17,11);
 ctx.restore()
}
function bottomNav(final=false){
 button(60,771,186,78,'세계 랭킹',()=>openBoard(),2,26,true,'cup');
 if(final)button(257,771,143,78,'수첩',()=>{guide=true;howLan=false},2,26,true,'book');
 else button(257,771,143,78,'공유',()=>shareGame(),2,26,true,'send');
 if(net&&final&&!boss)button(413,771,187,78,'방 나가기',()=>leaveOnline(),2,25,true,'back');
 else if(final)button(413,771,187,78,'첫 화면',lobby,2,26,boss,'home');
 else button(413,771,187,78,'조작법',()=>{guide=true;howLan=false},2,26,true,'book')
}
function lobbyUI(){
 veil();logo();
 text('고양이가 깨기 전에 딸기를 훔쳐라!',328,325,30,vellum,'center',551,900,5);
 let night=g.night;
 for(let i=0;i<3;i++){
  const x=60+184*i,cur=night===i,locked=i>completed&&boss;
  const enter=addBtn(x,369,172,100,()=>{g.night=i},!locked&&boss);
  let y=369-(enter?3:0);
  box(x,y+4,172,100,cur?'#b5633c':ink,20,ink,3);
  box(x,y,172,100,cur?drench(y,100,'#fff8dc','#ffdec3'):'#381f39db',20,cur||enter?gold:'#b4868f',cur?4:2);
  if(locked)insignia('lock',x+86,y+33,37,'#bc93a1');else sliceIcon(x+86,y+38,i);
  text(['첫째 밤','둘째 밤','셋째 밤'][i],x+86,y+73,25,cur?ink:locked?'#c19eac':vellum,'center',153,850,0,'impact');
  if(cur)twinkle(x+149,y+19,11,cran)
 }
 text(chapters[night],64,513,29,vellum,'left',241);
 text(best[night]?'최고 '+best[night].toLocaleString()+'점':['파고, 꺼내고, 덮기','파면 소리가 나요','딸기를 들면 조심!'][night],596,513,24,gold,'right',284);
 button(60,557,540,91,boss?(net?'함께 출발':'혼자 시작'):'방장이 준비 중이에요',()=>begin(g.night),0,37,boss,'play');
 if(net){
  button(60,666,540,80,'초대 주소 복사',invite,1,31,!!room,'send');
  const p=players(),h=91+49*p.length;
  box(653,29,336,h,shade,22,peach,2);
  text('오늘의 공범',682,72,26,vellum);text(p.length+' / 4',961,72,26,gold,'right');
  p.forEach(({i},k)=>text((i+1)+'P    '+names[i]+(i===id?'    ·    나':'')+(i===id&&boss?'    방장':''),684,124+k*49,25,accents[i],'left',286));
  button(1332,36,224,71,'방 나가기',()=>leaveOnline(),2,28,true,'back')
 }else button(60,666,540,80,'함께 하기',()=>openOnline(),1,32,true,'team');
 bottomNav();
 text('DDUKKIT',1548,852,27,vellum,'right',190,900,4,'number')
}
let howLan=false;
function booklet(){
 box(0,0,1600,900,'#1f0f27be');
 box(196,50,1208,803,vellum,34,ink,5);
 box(210,64,1180,775,'#0000',23,'#cc8f64',2);
 insignia('book',301,144,61,cran);
 text(howLan?'공범 초대장':'도둑 수첩',364,143,45,pine,'left',432);
 button(1020,100,294,76,howLan?'조작법':'친구와 하기',()=>howLan=!howLan,2,28);
 const list=howLan?[
 ['01    함께 하기','첫 화면에서 함께 하기를 누르고 방을 열어요.'],
 ['02    주소 복사','초대 주소를 복사해 함께할 친구에게 보내세요.'],
 ['03    입장','친구가 주소를 열고 입장하면 이름이 떠요.'],
 ['04    출발','다 모이면 방장이 함께 출발을 눌러요.'],
 ['05    역할 분담','한 명이 굴을 파고 친구가 뒤에서 딸기를 받아요.'],
 ['06    흔적 지우기','모두 나왔는지 보고 입구를 막아요. 갇히면 다시 파세요.'],
 ['07    주의','협동 중에는 메뉴를 열어도 시간이 계속 흘러요.']
 ]:touchDevice?[
 ['왼손  /  오른손','왼쪽 스틱으로 이동하고, 화면을 밀어 둘러봐요.'],
 ['파기  /  덮기','길게 눌러 굴을 파거나 크림으로 구멍을 덮어요.'],
 ['조준  /  탐색','목표를 바라보거나 숨겨진 딸기의 위치를 찾아요.'],
 ['던져','딸기는 다가가면 들어요. 과자 통을 보고 던지세요.'],
 ['웅크리기','고양이가 눈을 뜨면 엎드려서 빛을 피해요.'],
 ['도구 강화','설탕을 모아 왼쪽 위에서 숟가락과 깍지를 키워요.'],
 ['연속 득점','쉬지 않고 파고 옮기면 콤보가 이어져요.']
 ]:[
 ['W A S D   /   마우스','이동과 시점 조절. 방향키로도 둘러볼 수 있어요.'],
 ['좌클릭  /  우클릭','길게 눌러 굴 파기와 크림 짜기. 키보드는 F와 G예요.'],
 ['Q   /   Tab','냄새로 위치를 공유해요. Tab은 다음 목표를 봐요.'],
 ['E   /   R','딸기를 던져요. 빈손일 땐 R로 접시에 돌아와요.'],
 ['Shift   /   Space','빛이 다가오면 Shift로 엎드려요. Space는 점프예요.'],
 ['1   /   2   /   C','도구 강화, C로 크림 펜, 휠로 색을 바꿔요.'],
 ['P   /   M   /   H','메뉴와 감도  ·  음소거  ·  수첩']
 ];
 list.forEach(([k,s],j)=>{let h=248+j*66;stroke(271,h-33,1324,h-33,'#dbbb9f',1.5);text(k,278,h,26,'#a2313e','left',258,900);text(s,565,h,26,ink,'left',764,650)});
 button(603,723,394,76,touchDevice?'닫기':'닫기    H',()=>{howLan=false;resume()},0,29)
}
function results(){
 veil();let win=g.end==='win',age=max(0,t-phaseAt),e=quietPastry.matches?1:1-(1-clamp(age/.75))**3;
 ctx.save();ctx.translate(60,49);
 box(0,7,540,464,ink,27);box(0,0,540,459,vellum,24,ink,4);
 for(let j=0;j<20;j++)disk(15+j*26.8,452,12.8,vellum);
 text('ONE BITE   /   '+chapters[g.night],31,45,25,cran,'left',313,900);
 text((g.final||0).toFixed(1)+'초',509,46,25,pine,'right');
 rule(35,78,470,'#b97562');
 text(win?'완전 범죄!':'들켰다!',29,133,53,ink,'left',360,900);
 ctx.save();ctx.translate(457,152);ctx.rotate(-.21);
 disk(0,0,54,'#fffaf000',win?cran:'#875169',4);disk(0,0,46,'#fffaf000',win?cran:'#875169',1.8);
 text(win?'성공':'실패',0,1,33,win?cran:'#875169','center',88);ctx.restore();
 text(Math.round((g.score||0)*e).toLocaleString()+'점',27,218,77,cran,'left',407,900);
 ctx.setLineDash([8,6]);stroke(30,273,509,273,'#b68765',2);ctx.setLineDash([]);
 text('옮긴 딸기',33,315,25,pine);text(g.saved+' / '+g.goal,506,315,26,ink,'right');
 text('최대 콤보',33,361,25,pine);text((g.peak||0).toLocaleString()+'회',506,361,26,ink,'right');
 text('완주 보너스',33,407,25,pine);text('+'+(g.bonus||0).toLocaleString(),506,407,26,ink,'right');
 ctx.restore();
 if(win&&!quietPastry.matches&&age<2.9)for(let j=0;j<38;j++){
  let w=(j*91.3)%48,x=328+((j%2)?1:-1)*(266+sin(w)*188*min(1,age)),y=222+age*(399*age-620-w*4.5);
  if(x>45&&x<591&&y>40&&y<538)continue;
  twinkle(x,y,8+w*.16,[gold,coral,mint][j%3])
 }
 const status=typeof rankingStatus==='string'&&rankingStatus?rankingStatus:win?'흔적까지 말끔히 지웠어요!':'입구를 덮고 고양이의 불빛을 피해요.';
 text(status,330,533,23,win?gold:peach,'center',558,850,4);
 let next=win&&g.night<2;
 button(60,557,540,91,boss?(next?'다음 밤으로':'다시 도전'):'방장이 준비 중이에요',()=>begin(next?g.night+1:g.night),0,34,boss,'play');
 if(next&&boss){
  button(60,666,259,80,'다시 도전',()=>begin(g.night),1,28,true);
  button(340,666,260,80,'기록 공유',()=>shareGame(),1,28,true,'send')
 }else button(60,666,540,80,'기록 공유',()=>shareGame(),1,31,true,'send');
 bottomNav(true)
}
function pin(pos,s,col=peach,off=false,r=16){
 let u=sub(pos,view.pos),x=dot(u,view.right),d=dot(u,view.forward),l=screen(pos);
 let edge=!l||l.x<77||l.x>1523||l.y<152||l.y>707;
 if(edge){
  if(!off)return;
  let side=x>=0?1:-1,y=clamp(l?.y||437,225,652),a=800+side*692;
  tag((side<0?'‹  ':'')+s+(side>0?'  ›':''),a,y,196,col,19);return
 }
 const a=clamp(l.x,107,1493),b=l.y;
 ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=2.4;ctx.arc(a,b,r+2*sin(t*5),0,TAU);ctx.stroke();
 disk(a,b,4,col,ink,1.4);
 if(s){
  let w=clamp(s.length*15.8+26,103,282),dy=b-r-41;
  if(abs(a-800)<w*.58&&dy>380&&dy<508){dy=b<511?340:555}
  tag(s,a,dy,w,col,18)}
}
function worldHud(){
 if(glare||flash){
  let c=glare?'#ff422e':'#ffb848',gr=ctx.createRadialGradient(800,450,236,800,450,825);gr.addColorStop(0,c+'00');gr.addColorStop(1,c);
  ctx.globalAlpha=max(glare,flash);box(0,0,1600,900,gr);ctx.globalAlpha=1
 }
 const c=carry(id),p=goalPoint(),show=scan>0||g.shots<3||c||g.saved===g.goal;
 const close=g.saved>=g.goal,bell=g.stage!=='sleep';
 if(p&&show){
  const s=diff(eye(me),p),label=c?'과자 통':close?'열린 구멍':g.berries.some(b=>b.owner===-1)?'딸기':'입구';
  if(s>.94&&(c||close||cake.density(...p)<.01||!cleanSight(eye(me),p)))pin(p,label+'  '+s.toFixed(1)+'m',c?mint:close?gold:'#fff2cb',true,18)
 }
 if(scan>0&&g.shots>1&&!c)for(let b of g.berries)if(b.owner===-1&&p!==b.pos&&!b.seen)pin(b.pos,'',coral,false,10);
 if(scuffed()&&(bell||scan>0&&g.time>5.2||close||right)&&!c){
  let last=[];
  for(let q of trace){
   if(last.some(a=>diff(a,q)<.55)||!close&&diff(q,eye(me))>8.4)continue;
   last.push(q);
   let l=screen(q);if(!l||l.y>775||l.y<139||l.x<140||l.x>1460)continue;
   const r=clamp(21/l.d,3,11);
   disk(l.x,l.y,r,'#ffd857cd',ink,1.4);disk(l.x,l.y,r*.4,'#fffbdf')
  }
 }
 if(!c&&g.berries.some(b=>b.owner>=0)&&scan>0)pin(tin,'과자 통',mint);
 for(let {i,p} of players()){
  if(i===id)continue;let l=screen(vec(p,p.h+(p.duck?1.45:2.04)));
  if(l&&l.y>140&&l.y<700&&l.d>1.4)tag(names[i]+(carry(i)?'  ·  운반 중':''),l.x,l.y,carry(i)?148:92,accents[i],18)
 }
 for(let k of pops){
  let p=screen(k.a);if(p&&p.d>.46){ctx.globalAlpha=clamp((.7-k.age)*3);insignia('sugar',p.x-91,p.y-40-k.age*125,32);text(k.v,p.x-71,p.y-40-k.age*125,25,gold,'left',65,800,5);ctx.globalAlpha=1}
 }
 let gap=11+kick*8;
 let col=pen||right?mint:vellum;
 disk(800,450,4,col,ink,2);
 for(let j=0;j<4;j++){
  let a=j*PI/2,k=gap+5;for(let q=0;q<2;q++)stroke(800+gap*cos(a),450+gap*sin(a),800+k*cos(a),450+k*sin(a),q?col:ink,q?2.6:5)
 }
}


function sugarScore(){
 const b=g.beats||[],hit=b.at(-1),age=hit?g.time-hit.at:10,calm=quietPastry.matches,power=calm?0:max(0,1-age/.27);
 const n=(g.comboUntil||0)-g.time,mult=(g.mult||1),hot=mult>=2.0;
 const accent=hot?'#ffbd51':mint;
 // The counter punches on every paid action, with separate sparks for the feed and the wallet.
 ctx.save();ctx.translate(800,0);
 deco('M-193 -4L-173 64Q-169 91 -140 91H140Q169 91 173 64L193 -4',shade,'#db9b78',3);
 const s=power*(.05+.115*sin(power*PI));
 ctx.translate(0,44);ctx.scale(1+s,1+s);
 let points=(g.score||0).toLocaleString();
 text(points,0,8,60,'#994650','center',263,900,0,'number');
 text(points,0,3,60,drench(-21,54,'#fffde1',power>.26?'#ffe68a':'#ffca57'),'center',263,900,0,'number');
 ctx.restore();
 twinkle(662,46,13+8*power,gold);twinkle(939,45,11+8*power,gold);
 if(n>0&&g.combo>=2){
  const pulse=power*.1;
  ctx.save();ctx.translate(800,105);ctx.rotate(-.032);ctx.scale(1+pulse,1+pulse);
  deco('M-158 -19 L-115 -19V23H-158L-142 0ZM158 -19H115V23H158L142 0Z','#a62b49',ink,3);
  box(-126,-24,252,49,drench(-24,54,hot?'#ff8648':'#fa4969','#d32452'),11,'#ffc984',2);
  text(g.combo+' COMBO',-34,-1,26,'white','center',152,900,0,'number');
  text('×'+mult.toFixed(1),80,-1,26,'#fff09c','center',78,900,0,'number');
  bar(-113,32,226,9,n/4,accent);ctx.restore()
 }
 if(!hit||age>1.22)return;
 let shown=0;
 for(let j=b.length-1;j>=0&&shown<(calm?1:3);j--){
  const k=b[j],a=max(0,g.time-k.at);
  if(a>1.22||!(k.pts>0))continue;
  const hero=k.pts>=100,drift=calm?0:1-(1-clamp(a/.35))**3;
  const tr=calm?0:clamp(1-a/.25),grow=1+.2*sin(tr*PI)-tr*.22;
  ctx.save();ctx.globalAlpha=clamp((1.2-a)*3.4)*(1-.24*shown);
  ctx.translate(946+11*drift,421-36*drift-55*shown);
  ctx.rotate(calm?0:-.082+tr*.13);ctx.scale(grow,grow);
  const col=hero?'#ffe369':'#fff4cf',sz=shown?31:hero?51:43;
  if(hero&&!shown)twinkle(4,-24,12+12*tr,gold);
  text('+'+k.pts,0,3,sz,'#bb3252','left',140,900,8,'number');
  text('+'+k.pts,0,0,sz,col,'left',140,900,0,'number');
  if(!shown)text(k.label||'',6,sz*.55+15,24,hero?gold:vellum,'left',208,850,6);
  if(!calm&&!shown&&a<.57)for(let h=0;h<6;h++){
   let phi=h*1.047+.44,d=1-(1-a/.57)**3;
   twinkle(52+cos(phi)*(36+d*65),sin(phi)*(25+d*41),(1-d)*10+2,hero?gold:mint)
  }
  ctx.restore();shown++
 }
}
function upgradeStrip(){
 const mobile=touchDevice;
 for(let i=0;i<2;i++){
  const level=i?g.icing:g.level,cost=favor(i+1)*(1+level),maxed=level>=2,rich=!maxed&&g.money>=cost;
  const x=mobile?30+185*i:32,y=mobile?187:751+61*i,w=mobile?175:258,h=mobile?63:54;
  if(mobile)addBtn(x,y,w,h,()=>{
   if(rich)act('buy',i+1);
   else tell(maxed?'이미 최고 단계예요.':'설탕이 '+(cost-g.money)+'개 더 필요해요.',1.35)
  });
  box(x,y,w,h,rich?'#503b30ef':shade,17,rich?gold:'#cf96864f',rich?2.7:1.6);
  insignia(i?'cream':'spoon',x+31,y+h/2,35,rich?gold:peach);
  if(!mobile)text((i+1)+'  '+(i?'깍지':'숟가락')+(level?' +'+level:''),x+57,y+h/2,21,vellum,'left',120);
  if(mobile)text('+'+level,x+53,y+h/2,25,vellum,'left',44);
  text(maxed?'완성':cost+'개',x+w-14,y+h/2,mobile?25:22,rich?mint:peach,'right',70)
 }
}
function statusUI(){
 const c=carry(id),done=g.saved===g.goal,mobile=touchDevice;
 let bell=g.stage==='bell',watch=g.stage==='eyes',calm=!bell&&!watch;
 worldHud();
 box(29,28,361,136,shade,27,'#efb482',2.2);
 box(47,45,55,46,cran,13);text('0'+(g.night+1),74,69,24,vellum,'center',50,900,0,'number');
 text(chapters[g.night],116,69,25,vellum,'left',176);
 text(g.saved+'/'+g.goal,366,69,29,peach,'right',79,900,0,'number');
 for(let j=0;j<g.goal;j++)fruit(68+39*j,124,18,j<g.saved);
 insignia('sugar',292,125,34);text(g.money.toLocaleString(),371,124,28,gold,'right',60,900,0,'number');
 if(net)players().filter(q=>q.i!==id).forEach(({i},k)=>{tag(names[i]+(carry(i)?'  ·  운반 중':''),123,(mobile?291:207)+49*k,182,accents[i],22)});
 const color=calm?mint:bell?gold:coral;
 box(1210,28,361,136,shade,27,calm?'#efb482':color,2.2);
 insignia('cat',1255,67,47,color);
 text(calm?(g.night===2&&g.berries.some(b=>b.owner>=0)?'딸기 소란!':g.night===1?'살살 파세요':'제빵사 낮잠'):bell?'곧 일어나요!':'손전등 수색',1292,68,25,color,'left',154);
 text(ceil(g.left)+'초',1548,68,31,vellum,'right',87);
 for(let i=0;i<3;i++)insignia('heart',1255+42*i,119,35,i<g.lives?'#ff5672':'#82516a');
 text(!scuffed()?'흔적 없음':'구멍 노출',1547,121,25,scuffed()?coral:mint,'right');
 bar(1244,149,293,7,g.left/(calm?(g.round===0?23-g.night*2:max(11,18-g.night*2-(g.round-1)*.65)):bell?5.5:4.25),color);
 sugarScore();
 if(!calm||done&&scuffed()){
  let s=watch?(me.duck?'납작 엎드렸어요':mobile?'빛을 피해 웅크리세요!':'빛을 피해요!   Shift로 엎드리기'):scuffed()?(mobile?'금색 자국에 덮기를 누르세요':'우클릭으로 금빛 자국 덮기'):'조용히 기다려요…';
  if(done&&scuffed())s='마지막 흔적까지 크림으로 덮으세요';
  tag(s,800,183,484,color,25)
 }
 let task=c?(mobile?'던져  ·  과자 통으로!':'E  ·  과자 통에 던지기'):done?(mobile?'노란 자국에 덮기를 꾹':'노란 자국에 우클릭 꾹'):g.shots===0?(mobile?'파기를 길게 눌러 보세요':'좌클릭으로 케이크 파기'):(mobile?'파기를 누르며 전진':'좌클릭으로 파고 W로 전진');
 if(!mobile&&!document.pointerLockElement&&!looked&&net&&!boss)task='화면 클릭으로 시점 고정';
 else if(c&&!cleanSight(eye(me),tin))task=mobile?'파기를 눌러 길을 내세요':'앞이 막히면 좌클릭으로 파기';
 else if(c&&dot(norm(sub(tin,eye(me))),forward(me))<.72)task=mobile?'조준을 눌러 과자 통 보기':'Tab으로 과자 통 조준';
 else if(g.berries.some(b=>b.seen&&b.owner===-1&&diff(b.pos,eye(me))<10)&&!c)task=mobile?'딸기를 향해 전진!':'W로 다가가 딸기 줍기';
 if(t<until&&hint)text(hint,800,693,30,vellum,'center',mobile?620:910,900,7);
 if(pen){tag('장식용 '+smells[tip-1]+' 펜   ·   '+(mobile?'펜을 눌러 모드 전환':'C로 복구용 전환'),800,746,422,peach,21)}
 box(mobile?588:535,782,mobile?424:530,mobile?74:92,shade,23,'#efb482b0',1.8);
 text(task,800,mobile?820:810,29,c?gold:vellum,'center',mobile?399:497,850);
 if(!mobile)text('Tab  목표 보기    ·    Q  냄새 '+(scanAt>t?ceil(scanAt-t)+'초':'추적')+'    ·    H  조작법',800,850,20,peach,'center',490,650);
 upgradeStrip();
 if(!mobile){
  box(1295,782,272,92,shade,20);
  text('좌클릭    파기',1319,809,21,vellum);
  text('우클릭    '+(pen?'그리기':'덮기'),1319,845,21,vellum);
  text('C   펜',1544,845,20,pen?mint:peach,'right')
 }
}
function pauseUI(){
 box(0,0,1600,900,'#241326c9');
 box(508,98,584,701,pine,32,peach,2);
 fruit(800,171,36);text(net?'함께 플레이 중':'잠시 쉬는 중',800,259,47,vellum,'center',484,900);
 button(580,324,440,81,'계속하기',resume,0,32,true,'play');
 button(580,429,209,79,mute?'소리 켜기':'음소거',()=>mute=!mute,1,28);
 button(811,429,209,79,'조작법',()=>{guide=true;paused=false},1,28);
 button(580,541,102,78,'−',()=>sens=max(.375,sens-.125),2,33);button(918,541,102,78,'+',()=>sens=min(2.5,sens+.125),2,33);
 text('감도  '+Math.round(sens*100)+'%',800,580,26,vellum,'center',208);
 button(580,668,440,75,askReset?(boss?'현재 판을 끝내고 돌아가기':'방 나가기'):'처음으로',()=>{if(askReset){if(boss)lobby();else leaveOnline();askReset=false}else askReset=true},2,27)
}
function interfaceFrame(){
 ctx.clearRect(0,0,1600,900);btns=[];hover=false;
 if(g.scene==='lobby')lobbyUI();else if(started())statusUI();else results();
 if(guide){btns=[];booklet()}
 if(paused){btns=[];pauseUI()}
 if(!started()&&!guide&&t<until)tag(hint,950,841,614,peach,24);
 if(conn)tag(conn,800,325,620,coral,25);
 fg.style.cursor=hover?'pointer':'default'
}


// DDUKKIT room and high-score service. Guests have a device pseudonym, never a real name.
const modal=get('panel'),panelBody=get('panelBody'),remote=()=>!!token;
let practice=false,rankingStatus='',who='',connecting=false,roomVersion=0,flushing=false,nextPoll,cmd=null,lastSync=0,special=false;
let profile='';
try{profile=localStorage.getItem('onebite-guest')||''}catch{}
if(!/^[a-z0-9]{32}$/.test(profile)){
 profile=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
 try{localStorage.setItem('onebite-guest',profile)}catch{}
}
if(profile)try{who=localStorage.getItem('onebite-alias')||''}catch{}
const apiBase='/api/onebite/';
const siteUrl=()=>new URL(location.protocol.startsWith('http')?location.pathname:'https://ddukkit.com/onebite/',location.href);
async function api(action,body,timeout=5000){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
 try{
  const r=await fetch(apiBase+action,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json'},signal:ctrl.signal,cache:'no-store'});
  if(!r.ok)throw Error(r.status);const parsed=await r.json();if(!parsed||typeof parsed!=='object'||(action==='join'&&!parsed.token&&!parsed.error)||(action==='sync'&&!parsed.peers&&!parsed.error))throw Error('Bad response');return parsed
 }finally{clearTimeout(timer)}
}
function display(head,content){
 get('panelTitle').textContent=head;panelBody.innerHTML=content;
 if(!modal.open)modal.showModal()
}
function launchPortal(){
 get('shut').onclick=()=>modal.close();
 const invite=new URL(location.href).searchParams.get('room');
 if(invite&&/^[A-Z2-9]{6}$/.test(invite))openOnline(invite);
}
function detach(){
 if(token)fetch(apiBase+'leave',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token}),keepalive:true}).catch(()=>{});
 roomVersion++;token='';clearTimeout(nextPoll);cmd=null;flushing=false;requests=[];lastSync=0;connecting=false;
}
function leaveOnline(){
 detach();net=inRoom=practice=false;boss=true;id=0;room=conn=rankingStatus='';me=rest();peers=new Map([[0,me]]);
 g=game();replay=0;cake.reset();sync();clearTouch();guide=paused=false;releaseLook();phaseAt=t;until=0;
 if(location.search.includes('room='))history.replaceState({},'',location.pathname)
}
addEventListener('pagehide',detach);
addEventListener('pageshow',e=>{if(e.persisted)leaveOnline()});
function openOnline(invite=''){
 display('공범 모집', '<div class="bigline">친구와 생크림 한 판</div><p>방을 만들고 초대 주소를 보내세요. 4명까지 함께할 수 있어요.</p><div class="pair"><button id="create">친구 방 만들기</button><button class="sugar" id="quick">공개 방 찾기</button></div><form id="byCode"><input id="code" spellcheck="false" autocomplete="off" maxlength="6" placeholder="방 코드 6자리" aria-label="방 코드" required><button>입장</button></form><p id="why">공개 방이 비어 있으면 첫 방장이 돼요. 모두 모이면 방장이 시작하세요.</p>');
 get('code').value=typeof invite==='string'?invite:'';
 get('create').onclick=()=>joinMatch('private');
 get('quick').onclick=()=>joinMatch('quick');
 get('byCode').onsubmit=e=>{e.preventDefault();const c=get('code').value.toUpperCase().trim();if(/^[A-Z2-9]{6}$/.test(c))joinMatch('code',c);else get('why').textContent='방 코드 여섯 자리를 확인하세요.'}
}
const errors={missing:'닫힌 방이거나 코드가 달라요.',full:'이미 네 명이 모였어요.',busy:'지금은 방이 모두 찼어요.',playing:'이미 시작한 방이에요. 다음 판에 합류하세요.'};
async function joinMatch(kind,code='',night=0){
 if(connecting)return;
 detach();const gen=roomVersion;connecting=true;
 if(kind!=='solo')get('why').textContent='빈자리를 찾고 있어요…';
 else tell('기록 서버 연결 중…',2.5);
 try{
  if(!location.protocol.startsWith('http'))throw Error('local');
  const s=await api('join',{profile,kind,code,night},3600);
  if(gen!==roomVersion||kind!=='solo'&&(!modal.open||!get('byCode'))){
   if(s.token)api('leave',{token:s.token}).catch(()=>{});return
  }
  if(s.error)throw Error(s.error);
  modal.close();net=inRoom=!s.solo;id=s.id;who=s.tag;try{localStorage.setItem('onebite-alias',who)}catch{}token=s.token;boss=s.boss;practice=false;
  const url=siteUrl();url.searchParams.set('room',s.code);room=url.href;
  g=game();g.night=night;me=rest();respawn();applyUpdate(s);lastSync=performance.now();
  if(net)tell('방 코드  '+s.code+'    ·    '+who,5);flushSoon()
 }catch(e){
  if(gen!==roomVersion)return;
  if(kind==='solo'){practice=true;net=false;boss=true;initMatch(night);onEnter();fx('upgrade');tell('연습 모드 · 기기에만 기록됩니다.',3)}
  else if(get('why'))get('why').textContent=errors[e.message]||'공범 서버와 연결할 수 없어요. 웹판에서 다시 시도하세요.'
 }finally{if(gen===roomVersion)connecting=false}
}
function applyUpdate(s){
 boss=s.boss;
 const live=new Map([[id,me]]);
 for(const u of s.peers){
  if(u.id!==id)live.set(u.id,u.p||{...rest(),...spawn(u.id)});
  names[u.id]=u.tag
 }
 peers=live;
 if(!s.state)return;
 const next=s.state,prev=g;
 const enter=next.scene==='play'&&(prev.n!==next.n||prev.scene!=='play');
 if(next.scene==='lobby'&&prev.scene==='lobby'&&boss)next.night=prev.night;
 if(s.from)next.ops=prev.ops.slice(0,s.from).concat(next.ops);
 if(!enter&&prev.n===next.n&&next.scene!=='lobby')next.log=prev.log.concat(next.log.filter(a=>a[0]>prev.seq)).slice(-30);
 g=next;
 if(enter){
  if(modal.open)modal.close();onEnter();fx('upgrade')
 }else if(g.scene==='lobby'&&prev.scene!=='lobby'){cake.reset();replay=0;releaseLook();paused=guide=false;phaseAt=t}
 if(g.scene==='result'&&prev.scene!=='result'){
  rankingStatus=s.place?'최고 기록  세계 '+s.place+'위  ·  '+who:g.end==='win'?'완료한 판만 순위에 반영돼요.':'다시 도전해 보세요.';
  releaseLook();paused=guide=false
 }
 if(g.scene==='play'&&!enter){
  const serverMe=s.peers.find(q=>q.id===id)?.p;
  if(serverMe&&dist(serverMe,me)>1.65){me.x=serverMe.x;me.y=serverMe.y;me.h=serverMe.h}
 }
 requests=requests.filter(a=>a.act>(g.seen[id]||0));clientCmd=max(clientCmd,g.seen[id]||0)
}
function command(type,n=g.night){cmd={cmd:type,night:n};flushSoon()}
function flushSoon(){if(!flushing&&token){clearTimeout(nextPoll);nextPoll=setTimeout(flush,0)}}
async function flush(){
 if(!token||flushing)return;
 const gen=roomVersion,sent=cmd,start=performance.now();flushing=true;
 try{
  const s=await api('sync',{token,...me,req:requests,...sent,n:g.n,from:g.ops.length,event:g.scene==='play'?lastEvt:0,paused:paused||guide},3200);
  if(gen!==roomVersion)return;
  if(s.error){leaveOnline();tell('방이 종료됐어요. 새로 시작하세요.',3);return}
  if(sent===cmd)cmd=null;
  applyUpdate(s);conn='';lastSync=performance.now()
 }catch{
  if(gen!==roomVersion)return;conn='연결 복구 중…';
  if(performance.now()-lastSync>16000){leaveOnline();tell('연결을 복구하지 못해 로비로 돌아왔어요.',4);return}
 }finally{
  if(gen===roomVersion){flushing=false;if(token)nextPoll=setTimeout(flush,conn?650:cmd?0:max(6,(started()?62:580)-(performance.now()-start)))}
 }
}
let boardTicket=0;
function openBoard(){
 let mode=peers.size>1?'team':'solo',night=g.night;
 display('세계 랭킹','<div class="switch"><button id="one">개인</button><button id="many">협동</button><select id="stage" aria-label="케이크">'+chapters.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></div><div class="scores" id="scores"></div><p id="meta"></p>');
 get('stage').value=night;
 async function redraw(){
  const v=++boardTicket,ul=get('scores'),meta=get('meta');
  get('one').className=mode==='solo'?'':'quiet';get('many').className=mode==='team'?'':'quiet';
  const fill=s=>{const row=document.createElement('div');row.className='empty';row.textContent=s;ul.replaceChildren(row)};
  fill('기록을 가져오는 중…');meta.textContent='케이크별로 가장 높은 성공 기록 한 건을 남겨요.';
  try{
   if(!location.protocol.startsWith('http'))throw Error('file');
   const res=await api('board',{mode,night});if(v!==boardTicket)return;
   ul.replaceChildren();let place=0;
   if(!res.rows.length)fill('아직 성공한 도둑이 없어요. 첫 기록을 남겨 보세요!');
   res.rows.forEach(({tag,score,combo,ms},i)=>{
    const prev=res.rows[i-1];if(!prev||prev.score!==score||prev.ms!==ms)place=i+1;
    const row=document.createElement('div');row.className='line'+(who&&tag.split(' · ').includes(who)?' mine':'');
    for(let text of [place,tag,combo+'연속',score.toLocaleString('ko-KR')]){let el=document.createElement('span');el.textContent=text;row.append(el)}
    ul.append(row)
   });
   meta.textContent=(who?'내 별명  '+who+'   ·   ':'')+'현재 '+res.online+'명 접속   ·   최고 30팀   ·   동점은 빠른 순'
  }catch{fill('세계 순위에 연결하지 못했어요.');meta.textContent='이 기기의 개인 최고 점수   '+(best[night]||0).toLocaleString('ko-KR')}
 }
 get('one').onclick=()=>{mode='solo';redraw()};get('many').onclick=()=>{mode='team';redraw()};get('stage').onchange=e=>{night=Number(e.target.value);redraw()};redraw();
 const pulse=setInterval(()=>{if(!modal.open||!get('scores'))return clearInterval(pulse);redraw()},15000);
 modal.addEventListener('close',()=>clearInterval(pulse),{once:true})
}
async function shareGame(){
 const challenge=g.scene==='result'&&g.score>0;
 const url=siteUrl();url.searchParams.set('utm_source','share');
 const msg=challenge?chapters[g.night]+'에서 '+g.score.toLocaleString('ko-KR')+'점! 내 기록 깰 수 있어?':'고양이가 눈뜨기 전에 딸기를 훔쳐라. 오늘 밤 같이 털래?';
 if(challenge){url.searchParams.set('target',Math.round(g.score));url.searchParams.set('cake',g.night)}
 const text=msg+'\n'+url.href;
 display('한입만! 공유', '<div class="bigline" id="shareText"></div><p>휴대폰에서는 스토리 이미지를 저장하고, 인스타그램의 링크 스티커에 주소를 붙여 주세요.</p><div class="pair"><button id="native">친구에게 보내기</button><button class="sugar" id="copyLink">링크 복사</button></div><a id="story" download="OneBite-Story.png">스토리 이미지 저장 ↓</a><p id="response"></p>');
 get('shareText').textContent=msg;
 const fallback=async v=>{try{await navigator.clipboard.writeText(v);get('response').textContent='복사했어요!'}catch{prompt('주소를 복사하세요.',v)}};
 get('copyLink').onclick=()=>fallback(url.href);
 get('native').onclick=async()=>{if(!navigator.share)return fallback(text);try{await navigator.share({title:'한입만!',text:msg,url:url.href})}catch(e){if(e.name!=='AbortError')fallback(text)}};
 const poster=document.createElement('canvas');poster.width=1080;poster.height=1920;const c=poster.getContext('2d');
 const img=new Image();img.src=window.socialImage||'social.jpg';
 try{await img.decode()}catch{}
 if(!get('story'))return;
 c.fillStyle='#36152b';c.fillRect(0,0,1080,1920);
 c.fillStyle='#641c34';for(let x=-400;x<1080;x+=96){c.fillRect(x,0,38,1920)}
 c.fillStyle='#fff1d0';c.beginPath();c.roundRect(44,187,992,1520,86);c.fill();
 const center=(s,y,size,color)=>{c.font='900 '+size+'px Bite, sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(s,540,y,940)};
 center('DDUKKIT    /    자정의 제과점',310,38,'#8c5050');
 center('한입만!',493,157,'#de2345');
 if(img.naturalWidth)c.drawImage(img,44,563,992,521);
 center(challenge?chapters[g.night]+'   ·   최고 '+g.peak+'연속':'친구 한 명이면 완벽 범죄?',1190,51,'#492037');
 center(challenge?g.score.toLocaleString('ko-KR')+'점':'딸기를 훔쳐라',1330,98,'#de2345');
 center('ddukkit.com/onebite',1510,61,'#492037');
 center('설치 없이  1~4인 플레이',1600,39,'#8c5050');
 get('story').href=poster.toDataURL('image/png')
}

// The stick, look and tools have separate owners so a second thumb never cancels a scoop.
let touchDevice=pastryTouch.matches;
const joy={x:0,y:0,duck:false},fingers=new Map();
const touchPads=[
 ['pause',1519,232,48,''],['duck',396,807,61,'납작'],['scan',394,658,60,'탐색'],
 ['aim',1220,610,68,'조준'],['toss',1390,537,73,'던져'],
 ['dig',1448,738,104,'파기'],['fill',1220,784,86,'덮기'],
 ['jump',1525,419,47,'점프'],['pen',1073,842,45,'펜']
];
const onPad=k=>{for(const v of fingers.values())if(v.k===k)return true;return false};
function clearTouch(){
 if(fingers.size){left=right=false;fingers.clear()}
 joy.x=joy.y=0;joy.duck=false
}
function setStick(x,y){
 let dx=x-190,dy=y-706,d=hypot(dx,dy);
 joy.x=d<21?0:dx/max(93,d);joy.y=d<21?0:dy/max(93,d);
 if(abs(joy.x)<.10)joy.x=0;if(abs(joy.y)<.10)joy.y=0
}
function handleTouch(e){
 touchDevice=true;
 if(!scene()||modal.open||btns.some(b=>b.hot(px,py)))return false;
 let pad=touchPads.find(([k,x,y,r])=>hypot(x-px,y-py)<r+9);
 const k=pad?.[0]||(px<330&&py>491&&!onPad('stick')?'stick':'look');
 if(k==='pause'){fx('click');paused=true;releaseLook();clearTouch();return true}
 if(onPad(k))return true;
 try{fg.setPointerCapture(e.pointerId)}catch{}
 fingers.set(e.pointerId,{k,x:px,y:py});
 if(k==='stick')setStick(px,py);
 else if(k==='dig'){left=true;askTool('dig')}
 else if(k==='fill'){right=true;askTool('fill')}
 else if(k==='duck'){joy.duck=!joy.duck;fx('click')}
 else if(k==='aim'){turn();fx('click')}
 else if(k==='jump'&&me.h<.015&&!me.duck){vy=5.4;fx('jump',.72)}
 else if(k==='scan'){
  if(t>=scanAt){act('ping');scan=5;scanAt=t+6.5}
  else tell(ceil(scanAt-t)+'초 뒤에 다시 탐색할 수 있어요.',1)
 }else if(k==='toss'){
  if(carry(id)){act('toss');me.swing=.3;kick=1}
  else tell('딸기에 다가가면 자동으로 들어요.',1.15)
 }else if(k==='pen'){
  fx('click');
  if(!pen){pen=true;tip=1}
  else if(tip===3){pen=false;tip=1}
  else tip++;
  gripMode=1;wet=1.4;tell(pen?smells[tip-1]+' 펜  ·  펜을 눌러 색 바꾸기':'굵은 크림으로 전환했어요.',1.15)
 }
 return true
}
function dropTouch(e){
 const f=fingers.get(e.pointerId);if(!f)return;
 fingers.delete(e.pointerId);
 if(f.k==='stick')joy.x=joy.y=0;
 if(f.k==='dig')left=false;
 if(f.k==='fill')right=false
}
fg.addEventListener('pointermove',e=>{
 const f=fingers.get(e.pointerId);
 if(!f||!scene())return;
 const r=fg.getBoundingClientRect();
 const x=1600*(e.clientX-r.left)/r.width,y=900*(e.clientY-r.top)/r.height;
 if(f.k==='stick')setStick(x,y);
 else if(f.k==='look'||(f.k==='dig'||f.k==='fill')&&!onPad('look')){
  const dx=x-f.x,dy=y-f.y;
  if(abs(dx)+abs(dy)>.5)stepCamera(dx*1.36,dy*1.17)
 }
 f.x=x;f.y=y
});
fg.addEventListener('lostpointercapture',dropTouch);
addEventListener('pointercancel',dropTouch);
addEventListener('blur',clearTouch);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTouch()});
addEventListener('orientationchange',clearTouch);
function touchFrame(){
 if(!touchDevice)return;
 if(!scene()||modal.open){if(fingers.size)clearTouch();return}
 const moving=onPad('stick');
 disk(190,706,136,'#2413287d',moving?'#ffdfa8':'#fff4d796',4);
 disk(190,706,113,'#17122238','#fff2df82',2);
 for(let j=0;j<4;j++){
  ctx.save();ctx.translate(190,706);ctx.rotate(j*PI*.5);ctx.translate(0,-106);
  deco('M-14 3L0 -9L14 3','','#fff6d2e0',6);ctx.restore()
 }
 disk(190+joy.x*79,706+joy.y*79,56,moving?'#ffd675e8':'#fff3de99','#fffaf4',4);
 for(const [k,x,y,r,label] of touchPads){
  const a=onPad(k)||k==='duck'&&joy.duck||k==='pen'&&pen;
  let main=k==='dig'||k==='fill',lit=k==='toss'&&carry(id)||k==='aim'&&carry(id)||k==='duck'&&g.stage==='eyes';
  const color=k==='dig'?'#ed375aeb':k==='fill'?'#ffcd69ef':lit?'#008274e6':'#2e1d38c4';
  const fill=a?'#fffae4':color,font=a||k==='fill'?ink:vellum;
  let radius=r*(a?.94:1);
  disk(x,y+6,radius,'#200d26a3',ink,3);
  disk(x,y,radius,fill,lit?mint:main?peach:'#ffedd1ce',main||lit?5:3);
  if(k==='pause'){stroke(x-9,y-15,x-9,y+15,font,9);stroke(x+9,y-15,x+9,y+15,font,9);continue}
  if(main){
   disk(x,y,radius-10,'#0000',a?'#6c4b5488':'#fffbcd7a',2);
   insignia(k==='dig'?'spoon':'cream',x,y-r*.26,r*.57,font)
  }
  if(k==='toss')fruit(x,y-23,24,!!carry(id));
  if(k==='aim'||k==='scan'){
   disk(x,y-20,16,'#0000',font,3);disk(x,y-20,5,font);
   if(k==='aim'){for(let j=0;j<4;j++){let dx=cos(j*PI/2),dy=sin(j*PI/2);stroke(x+11*dx,y-20+11*dy,x+22*dx,y-20+22*dy,font,3)}}
   else if(scanAt>t)disk(x,y-20,21,ink)
  }
  if(k==='scan'&&scanAt>t)text(ceil(scanAt-t),x,y-20,26,gold,'center',34);
  if(k==='duck')insignia('cat',x,y-22,32,font);
  const l=k==='fill'&&pen?'그리기':k==='duck'&&joy.duck?'서기':k==='pen'&&pen?smells[tip-1]:label;
  text(l,x,y+(main?r*.30:k==='jump'||k==='pen'?0:22),main?36:28,font,'center',radius*1.6,850,0,'impact')
 }
}

// Opt-in only. Cosmetic reward never enters the match state or the score calculation.
let offered=false,glitter=false,watching=false,offer=null;
try{glitter=+localStorage.getItem('onebite.glimmer')>Date.now()}catch{}
function rewardFrame(){
 if(g.scene==='lobby'&&net&&!guide&&room)tag('방 코드   '+new URL(room).searchParams.get('room'),1440,158,230,gold,24);
 if(g.scene==='lobby'&&!net&&!guide&&t>=until&&challengeGoal>0)tag('친구의 도전   '+chapters[challengeNight]+'   '+challengeGoal.toLocaleString()+'점',1030,842,700,gold,26);
 if(g.scene==='result'&&!guide&&!net&&!glitter&&window.h5Ready&&!offered){
  offered=true;window.adBreak({type:'reward',name:'golden-crumbs',beforeReward:ready=>{offer=ready},
   beforeAd:()=>{watching=true},afterAd:()=>{watching=false},adDismissed:()=>{offer=null},
   adViewed:()=>{glitter=true;try{localStorage.setItem('onebite.glimmer',Date.now()+86400000)}catch{}tell('금빛 가루 효과를 하루 동안 쓸 수 있어요.',4)},
   adBreakDone:()=>{offer=null;watching=false}
  })
 }
 if(offer&&!watching&&!net&&!guide&&g.scene==='result')button(1112,785,432,78,'광고 보고 금빛 가루 받기 · 1일',()=>{const f=offer;offer=null;f?.()},2,24);
 if(glitter&&scene()&&kick>.01)for(let k=0;k<12;k++){
  const a=k*4.03+t,d=42+125*(1-kick);twinkle(800+cos(a)*d,450+sin(a)*d*.7,kick*9,gold)
 }
}
const query=new URL(location.href).searchParams,challengeGoal=clamp(parseInt(query.get('target'),10)||0,0,999999),challengeNight=clamp(parseInt(query.get('cake'),10)||0,0,2);
if(challengeGoal)g.night=min(completed,challengeNight);

let slow=0,slowN=0;
function loop(ms){
 const elapsed=clock0?(ms-clock0)*.001:.016;
 dt=clamp(elapsed,0,.112);clock0=ms;t+=dt;
 if(++slowN<40&&elapsed>.087&&slowN>2)slow++;
 if(slow===7&&bg.width>1024){bg.width=1024;bg.height=576;slow=9}
 shake=max(0,shake-dt*1.6);glare=max(0,glare-dt*1.18);flash=max(0,flash-dt*1.17);
 sync();
 if(started()&&(!(paused||guide)||net)){drive();if(!remote())authority()}
 events();
 window.audioState?.({moving:started()&&!paused?moveS:0,awake:g.stage==='eyes'?1:0,warning:g.stage==='bell'?1:0,muted:mute||paused&&!net,inside:started()&&hypot(me.x,me.y)<6.86});
 render();interfaceFrame();touchFrame();rewardFrame();get('boot').hidden=true;
 requestAnimationFrame(loop)
}
function start(){launchPortal();requestAnimationFrame(loop)}
start();
})().catch(e=>failure(e.stack||e));