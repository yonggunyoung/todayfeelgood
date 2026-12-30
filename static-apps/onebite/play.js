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
uniform mat3 swivel;
uniform vec3 gripPivot;
uniform vec4 gaze;
uniform int beaconStart;
uniform ivec2 toque;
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
   // The brim and the crown would otherwise appear long before the ears.
   if(gl_VertexID>=toque.x&&gl_VertexID<toque.y){gl_Position=vec4(2.,2.,2.,1.);return;}
   if(gl_VertexID>=beaconStart){
    p=gripPivot+swivel*(p-gripPivot);n=swivel*n;
   }else{
    // The head, hat and whiskers move as one above the scarf.
    float head=smoothstep(5.9,7.0,p.z);
    float breath=sin(clockT*2.13),rest=1.-gaze.z;
    mat2 tilt=rot((.031*breath+.018*sin(clockT*.71))*head*(.32+.68*rest));
    mat2 turn=rot((gaze.x+rest*(.072*sin(clockT*.94)+.024*sin(clockT*1.88)))*head);
    mat2 nod=rot((gaze.y+.008*breath*gaze.w)*head);
    p.z-=8.65;p.yz=tilt*p.yz;p.xz=nod*p.xz;p.xy=turn*p.xy;p.z+=8.65+.066*head*breath;
    n.yz=tilt*n.yz;n.xz=nod*n.xz;n.xy=turn*n.xy;
   }
 }
 if((kind==6||kind==7)&&bindingInfo.x>12.5){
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
uniform vec2 beamDir;
uniform vec3 beamSource;
uniform int bands;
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
 if(flavor>1.5&&flavor<2.5){crust=vec3(.791,.89,.52);berry=vec3(.915,.225,.341);cake=vec3(.725,.76,.365);}
 if(flavor>2.5&&flavor<3.5){crust=vec3(.75,.704,.995);berry=vec3(.38,.217,.641);cake=vec3(.796,.593,.834);}
 if(flavor>3.5&&flavor<4.5){crust=vec3(1.,.935,.572);berry=vec3(1.,.563,.068);cake=vec3(1.,.795,.309);}
 if(flavor>4.5){crust=vec3(.376,.348,.405);berry=vec3(.164,.138,.2);cake=vec3(.553,.482,.526);}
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
 vec3 sugar=vec3(1.,.914,.768);
 vec3 piping=flavor<.5?vec3(.999,.415,.502):flavor<1.5?vec3(1.,.76,.47):flavor<2.5?vec3(.988,.864,.672):
   flavor<3.5?vec3(.458,.332,.784):flavor<4.5?vec3(.948,.543,.117):vec3(1.,.784,.516);
 if(flavor>4.5){
  // Toasted sesame seeds, staggered on the dark outer frosting.
  vec2 row=vec2(a*23.87324,p.z*6.);
  row.x+=.5*mod(floor(row.y),2.);
  vec2 seed=fract(row)-.5;
  float speck=length(vec2(2.4*seed.x+.61*seed.y,seed.y));
  float key=hsh(vec3(floor(row),5.));
  frost=mix(frost,key>.86?sugar:berry,step(.68,key)*(1.-smoothstep(.14,.24,speck)));
 }
 // Scalloped piped buttercream ribbon, candied hearts and sugar pearls.
 float ribbon=min(abs(band-3.82)-.063,abs(band-3.64)-.022);
 frost=mix(frost,piping*(.86+.21*smoothstep(3.76,3.875,band)),1.-smoothstep(-.012,.009,ribbon));
 vec2 uvp=vec2(fract(a*3.18309886+.5)-.5,p.z-3.025);
 vec2 heart=uvp*vec2(2.12,1.12);
 heart.y-=.155*sqrt(abs(heart.x)*5.)-.058;
 float jam=length(heart);
 float seal=length(uvp*vec2(2.12,1.));
 frost=mix(frost,piping*.926,1.-smoothstep(.012,.029,abs(seal-.308)));
 frost=mix(frost,sugar,1.-smoothstep(.009,.023,abs(seal-.284)));
 if(flavor<2.5){
  frost=mix(frost,piping*(.87+.28*clamp(heart.y*3.+.5,0.,1.)),1.-smoothstep(.159,.174,jam));
  frost+=.25*(1.-smoothstep(.016,.042,length(heart-vec2(-.072,.071))));
 }else{
  vec2 m=uvp*vec2(2.12,1.);
  if(flavor<3.5){
   float fruit=min(length(m-vec2(0.,.089)),length(vec2(abs(m.x)-.09,m.y+.059)));
   frost=mix(frost,berry+vec3(.199,.225,.29)*(1.-smoothstep(.025,.092,fruit)),1.-smoothstep(.092,.112,fruit));
   frost+=.34*(1.-smoothstep(.01,.032,length(vec2(abs(m.x-.029)-.09,m.y+.019))));
  }else if(flavor<4.5){
   float pith=abs(sin(atan(m.y,m.x)*4.))*seal;
   vec3 pulp=mix(sugar,piping,smoothstep(.008,.024,pith)*(1.-smoothstep(.183,.199,seal)));
   frost=mix(frost,pulp,1.-smoothstep(.21,.228,seal));
  }else{
   float grain=length(vec2(2.1*(abs(m.x)-.102+.22*m.y),m.y));
   frost=mix(frost,sugar,1.-smoothstep(.117,.14,grain));
   frost=mix(frost,piping,1.-smoothstep(.038,.055,length(m-vec2(0.,.133))));
  }
 }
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
// Distance from the camera ray to the finite shaft between the lens and
// the actual spot. Clamp the ray to the visible surface to avoid x-ray light.
float shaft(vec3 ray,float depth){
 vec3 axis=vec3(lightSpot.xy,.03)-beamSource;
 vec3 toLens=beamSource-eye;
 float a=dot(ray,axis),b=dot(ray,toLens);
 float u=clamp((a*b-dot(toLens,axis))/max(.001,dot(axis,axis)-a*a),0.,1.);
 float d=clamp(b+u*a,0.,depth);
 u=clamp(dot(d*ray-toLens,axis)/max(.001,dot(axis,axis)),0.,1.);
 float radius=mix(.87,lightSpot.z,u);
 float radial=length(d*ray-toLens-u*axis)/radius;
 return (1.-smoothstep(.12,1.,radial))*(.21-.101*u)*smoothstep(.02,.71,d);
}
vec3 searchLight(vec3 o,vec3 p,vec3 ray,float depth){
 bool preview=lightSpot.w<0.;
 vec2 offset=p.xy-lightSpot.xy;
 float r=length(offset),radius=lightSpot.z;
 float aa=clamp(fwidth(r),.009,.099);
 float pulse=.5+.5*sin(clockT*7.);
 if(!preview)o+=vec3(1.,.79,.38)*shaft(ray,depth);
 if(p.z>3.5||r>radius+.53)return o;
 float ring=1.-smoothstep(.04,.07+aa,abs(r-radius));
 float floorMask=1.-smoothstep(.12,.42,p.z);
 float inside=1.-smoothstep(radius-aa,radius+aa,r);
 vec3 trim=preview?vec3(1.,.64,.185):vec3(1.,.29,.056);
 if(preview){
  ring*=smoothstep(-.29,.03,cos(20.*atan(offset.y,offset.x)-clockT*2.));
  o+=inside*floorMask*vec3(.098,.049,.003)*(.6+pulse);
 }else{
  o+=inside*(.56+.44*(1.-r/radius))*vec3(.512,.387,.131)*(1.-smoothstep(.08,3.45,p.z));
 }
 // Cream-coloured chevrons mark the leading edge, even on curved paths.
 float x=dot(offset,beamDir),y=abs(dot(offset,vec2(-beamDir.y,beamDir.x)));
 float tip=x+.79*y;
 float v=min(abs(tip-.48*radius),abs(tip-.68*radius));
 float arrows=(1.-smoothstep(.044,.067+aa,v))*(1.-smoothstep(.21,.29,y/radius))*step(.5,dot(beamDir,beamDir));
 float strength=abs(lightSpot.w)*floorMask;
 o=mix(o,trim,strength*ring);
 o+=strength*(vec3(.44,.371,.17)*ring+trim*.17*(1.-smoothstep(.0,.36,abs(r-radius))));
 return mix(o,vec3(1.45,1.19,.66),strength*arrows*(.82+.18*pulse));
}
void main(){
 if(pass==1){frag=vec4(1.);return;}
 vec3 p=worldPos;
 vec3 N=normalize(nrm+vec3(.00001));
 vec3 V=normalize(eye-p);
 vec3 c=base*tone.rgb;
 if(kind==2)c=abs(finish.y-.919)<.002?tone.rgb:base;
 if(kind==1)c=dessert(local,N);
 if(kind==6||kind==7){
   // Tint the fruit skin only. Keep the leaves, raised eyes, wings and
   // seed highlights readable when the destination colours change.
   float skin=step(.52,base.r)*(1.-step(.31,base.g))*step(.3,finish.x);
   c=mix(base,tone.rgb*(.27+.77*base.r),skin);
 }
 if(kind==8){
   float glaze=step(.6,base.r)*step(.18,base.g)*(1.-step(.55,base.g))*step(base.g,base.b);
   c=mix(base,tone.rgb*(.49+.52*base.r),glaze);
 }
 if(kind==9){
   // Keep the brass lip, ivory inlay and whipped cream untinted. Each
   // enamel body gets one to three rings as a second, non-colour cue.
   float enamel=step(.16,base.g-base.r);
   float line=abs(local.z-.26);
   if(bands>1)line=min(line,abs(local.z-.48));
   if(bands>2)line=min(line,abs(local.z-.70));
   vec3 paint=mix(tone.rgb*(.82+.41*base.r),vec3(1.,.941,.779),1.-smoothstep(.023,.038,line));
   c=mix(base,paint,enamel);
 }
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
 if(kind==2||kind==5||kind==7||kind==4||kind==6){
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
   o*=1.-vec3(.22,.19,.087)*viewfx.x;
   if(lightSpot.w!=0.)o=searchLight(o,p,-V,depth);
 }
 if(kind==5&&viewfx.w>0.){
   // Keep the peeking silhouette behind the counter. Preserve the two
   // vitreous highlights while narrowing the pupils against the amber iris.
   if(p.z<.008)discard;
   vec2 pupil=vec2(abs(local.y)-1.37,local.z-8.5);
   float socket=(1.-smoothstep(.84,1.06,length(pupil)))*(1.-smoothstep(-2.49,-2.14,local.x));
   float iris=smoothstep(.065,.109,finish.z)*(1.-smoothstep(.27,.338,finish.z));
   float glass=(1.-smoothstep(.14,.162,finish.x))*smoothstep(.09,.31,abs(pupil.x)+.23*pupil.y*pupil.y);
   float alarm=.78+.22*sin(8.*clockT);
   o*=mix(vec3(1.),vec3(.77,.78,.889),viewfx.w);
   vec3 amber=vec3(1.09,.474,.033)*(.76+.21*alarm);
   o=mix(o,amber,socket*glass*.87);
   o+=socket*iris*vec3(.43,.221,.014)*alarm;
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
      settings.near=program(MESH,PAINT,['rows','place','basis','animate','kind','lightSpot','beamDir','beamSource','gaze','beaconStart','toque','swivel','gripPivot','bands','tone','clockT','viewfx','shadowMap']);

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
      if(name==='Nap'||name==='Chef'){
        // Chef.cjs emits paw() directly before beacon(). The latter is the
        // contiguous final group on the positive Y side in both poses.
        const xyz=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.byteLength/4);
        const step=compact?6:17;
        m.beaconStart=nv;
        while(m.beaconStart>0&&xyz[(m.beaconStart-1)*step+1]>2.8)m.beaconStart--;
        // The toque is a separate group between muzzle() and baker().
        // Detect it by its high crown, not a hard-coded vertex count.
        let crown=0;
        while(crown<nv&&xyz[crown*step+2]<14)crown++;
        m.hatStart=m.hatEnd=crown;
        if(crown<nv){
          while(m.hatStart>0&&xyz[(m.hatStart-1)*step+2]>9.8)m.hatStart--;
          while(m.hatEnd<nv&&xyz[m.hatEnd*step+2]>9.8)m.hatEnd++;
        }
      }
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
     gl.uniform4f(u.viewfx,view.watch||0,0,view.flavor||0,view.bareHead?.01+.99*view.peek:0);gl.uniform1f(u.clockT,view.t);
     gl.uniform1i(u.shadowMap,1);gl.uniform4fv(u.lightSpot,view.spot||[0,0,0,0]);
     gl.uniform2fv(u.beamDir,view.beamDir);
     if(view.source){
       gl.uniform3fv(u.beamSource,view.source);
       gl.uniform4fv(u.gaze,view.gaze);
       gl.uniform3fv(u.gripPivot,view.grip);
       gl.uniformMatrix3fv(u.swivel,false,view.swivel);
     }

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
       if(o.kind===5){
         gl.uniform1i(u.beaconStart,m.beaconStart);
         gl.uniform2i(u.toque,view.bareHead?m.hatStart:0,view.bareHead?m.hatEnd:0);
       }
       if(o.kind===9)gl.uniform1i(u.bands,o.bands);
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
  // Two damped chest sounds. The upper transients survive small phone speakers.
  ring(.004,.259,151,69,.058,.023,.004);
  ring(.006,.097,288,143,.029,.021,.003);
  ring(.118,.199,119,51,.034,.013,.009);
  ring(.121,.092,246,162,.025,.014,.005);
  rub(.004,.139,.073,84,331,.369,.088);
  rub(.119,.097,.043,116,388,.256,.081);break;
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

let ac,scene,room,insideFilter,limiter,monitor,bgGain,purr,heart,sweep,airLoop;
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
 const todo=['breath','scoop','fill','meow','caught','foot','warn','berry','lose','win','sonar','bank','flutter'];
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
// A continuous, crossfaded wash follows the beam. Its apparent width and
// brightness depend on the listener's distance, independent of frame rate.
function beamNoise(){
 const rate=16000,size=rate*2,overlap=1536;
 const buffer=ac.createBuffer(1,size,rate),samples=buffer.getChannelData(0);
 let fast=0,slow=0;
 for(let i=0;i<size+overlap;i++){
  const r=air();fast+=.71*(r-fast);slow+=.081*(r-slow);
  const v=fast-slow;
  if(i<size)samples[i]=v;else samples[i-size]=mix(v,samples[i-size],ease((i-size)/overlap))
 }
 return buffer
}
function moveBeam(now,proximity,bearing,duck){
 if(!sweep){
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  const pan=ac.createStereoPanner?ac.createStereoPanner():null;
  src.buffer=airLoop||(airLoop=beamNoise());src.loop=true;
  filter.type='lowpass';filter.Q.value=.62;gain.gain.value=0;
  src.connect(filter);filter.connect(gain);
  if(pan){gain.connect(pan);pan.connect(scene)}else gain.connect(scene);
  src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect();pan?.disconnect()};
  src.start();sweep={src,filter,gain,pan,at:-1}
 }
 if(now-sweep.at<.025)return;
 sweep.at=now;
 const near=ease(proximity);
 sweep.gain.gain.setTargetAtTime((.028+.116*near)*(duck?.58:1),now,.047);
 sweep.filter.frequency.setTargetAtTime((476+1880*near)*(duck?.66:1),now,.042);
 sweep.pan?.pan.setTargetAtTime(clip(bearing,-1,1)*.88,now,.033)
}
function stopBeam(){
 if(!sweep)return;
 sweep.gain.gain.setTargetAtTime(0,ac.currentTime,.019);
 sweep.src.stop(ac.currentTime+.114);sweep=null
}
function settle(){
 stopBeam();
 if(heart){heart.gain.setTargetAtTime(0,ac.currentTime,.022);heart=null}
 nextPulse=0
}
function refresh(){
 if(!monitor)return;
 const off=silent||document.hidden;
 if(off)settle();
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
 if(name==='flutter')heart=level;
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
  if(level===purr)purr=null;
  if(level===heart)heart=null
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
  bgGain.gain.setTargetAtTime(.076-.036*max(danger,alert),now,.173)
 }
 if(motion>.051){
  if(now>=nextPaw){
   footSide=-footSide;
   cue('foot',.344+.487*motion,footSide*.21);
   nextPaw=now+(.383-.205*motion)*(1+.048*air())
  }
 }else nextPaw=now+.037;
 if(alert||danger){
  stopSnooze();nextSnooze=now+.41
 }else if(now>=nextSnooze){
  cue('breath',.64-.22*alert,.096+.081*air());
  nextSnooze=now+3.89+.231*air()
 }
 if(now>=nextTick){
  cue('clock',.096+.21*danger,(nextTick%2>1?1:-1)*.501);
  nextTick=now+(danger>.18?.625-.358*danger:.995)
 }
 if(!alert&&!danger){settle();return}
 const near=take(state.near);
 if(alert)moveBeam(now,near,Number(state.bearing)||0,state.duck);else stopBeam();
 if(now>=nextPulse){
  const urgency=alert?(state.duck?.29:.56+.44*near):danger;
  cue('flutter',(.24+.76*urgency)*(state.spotted?.54:1),0,.972+.085*urgency);
  nextPulse=now+mix(.842,.381,urgency)
 }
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
const draw=window.bakeView(bg,data),zero=[0,0,0];
const smells=['설탕','딸기','초코'];
// One source for local play, the renderer and the room simulation.
const tins=[
 {name:'딸기',ink:'#ff8694',tint:[1,.26,.38]},
 {name:'민트',ink:'#77f4d4',tint:[.18,.92,.76]},
 {name:'레몬',ink:'#ffda64',tint:[1,.76,.15]}
];
const counter=(i,x,y)=>({...tins[i],pos:[x,y,1.08]});
// Each layout includes an extra berry for a party of three or four.
// Interior tunnels never break the rim. They are replayed as ordinary cuts.
const nights=[
 {title:'딸기 생크림',brief:'파고, 배달하고, 덮기',goal:2,
  bins:[counter(0,-12.72,1.72)],
  layout:[[-4.53,0,0],[-1.84,1.73,0],[.68,-2.85,0]],
  first:25,nap:19,noise:.08,carryRate:1,bell:6,eyes:4.8,radius:2.12,limit:7},
 {title:'솔티드 초콜릿',brief:'팔수록 빨리 깨요',goal:3,
  bins:[counter(0,-10.4,6.8),counter(1,-9.6,-8.2)],
  layout:[[-4.71,.52,0],[-3,-3.37,1],[-.8,3.66,0],[1.54,-2.67,1]],
  first:24,nap:19,noise:.66,carryRate:1,bell:5.8,eyes:5.1,radius:2.2,limit:6},
 {title:'말차 산딸기',brief:'들고 있으면 더 빨리 깨요',goal:4,
  bins:[counter(0,-11.3,-5.1),counter(1,10.6,6.5)],
  layout:[[-4.56,-.7,0],[3.85,2.68,1],[-1.75,-2.3,0],[2.92,-1.66,1],[.36,4.63,1]],
  first:25,nap:20,noise:.18,carryRate:2.25,bell:5.6,eyes:5.4,radius:2.32,limit:5},
 {title:'블루베리',brief:'세 갈래 굴과 왕복 수색',goal:4,
  bins:[counter(0,-12.1,3.3),counter(1,5.6,-11.4),counter(2,6.5,10.8)],
  layout:[[-4.62,0,0],[2.4,-4.11,1],[2.52,4.12,2],[-2.41,2.68,2],[2.84,.27,1]],
  tunnels:[[[-3.65,0],[0,0],[1.9,-3.28]],[[0,0],[1.9,3.28]]],
  first:23,nap:18,noise:.27,carryRate:1,bell:5.4,eyes:6.4,radius:2.46,limit:5},
 {title:'레몬 타르트',brief:'고리 모양 굴과 한 바퀴 수색',goal:5,
  bins:[counter(0,-6.4,-10.6),counter(1,12.26,-2.15),counter(2,-3.12,12.13)],
  layout:[[-4.3,-.58,0],[.2,-4.42,0],[4.18,-1.5,1],[3.56,2.57,1],[-1.54,4.2,2],[-3.55,2.44,2]],
  tunnels:[Array.from({length:17},(_,j)=>[3.55*cos(j*PI/8),3.55*sin(j*PI/8)])],
  first:23,nap:18,noise:.28,carryRate:1.4,bell:5.2,eyes:7.4,radius:2.68,limit:4},
 {title:'흑임자 무스',brief:'소리 난 곳을 추적해요',goal:5,
  bins:[counter(0,-9.32,8.54),counter(1,11.7,4.14),counter(2,-2.26,-12.38)],
  layout:[[-4.34,1.02,0],[-1.28,-4.48,2],[3.96,2.2,1],[-1.21,4.34,0],[3.31,-2.66,2],[1.45,1.81,1]],
  tunnels:[[[-3.38,1.01],[2.4,1.01],[2.4,-2.38]],[[-1.28,-3.6],[-1.28,3.6]]],
  first:22,nap:17,noise:.55,carryRate:1.65,bell:5,eyes:6.2,radius:2.72,limit:4}
];
const chapters=nights.map(v=>v.title);
const route=(n=g.night)=>nights[n]||nights[0];
const bins=()=>route().bins,binFor=b=>bins()[b?.bin]||bins()[0];
const sleepTime=(round=g.round)=>round?max(12,route().nap-(round-1)*.65):route().first;
function tunnelCuts(lines=[]){
 const ops=[];
 for(const line of lines){
  for(let j=1;j<line.length;j++){
   const [x,y]=line[j-1],[u,v]=line[j],n=ceil(hypot(u-x,v-y)/.79);
   for(let i=j===1?0:1;i<=n;i++){
    ops.push([0,Math.round(100*lerp(x,u,i/n)),Math.round(100*lerp(y,v,i/n)),113,116])
   }
  }
 }
 return ops
}
// Target is frozen when the alarm starts. The preview and the exposure check
// follow exactly the same path, including a change of direction mid-search.
function lamp(ahead=0){
 const u=clamp(((g.stage==='eyes'?route().eyes-g.left:0)+ahead)/route().eyes);
 const dir=g.round%2?-1:1;
 let angle=PI,rad=10.55;
 switch(g.night){
  case 0:angle+=dir*(u-.5)*2.22;break;
  case 1:angle+=dir*(u-.5)*2.94;rad-=1.25*sin(PI*u);break;
  case 2:angle+=g.round%2?-.13:PI+.27;angle+=dir*(u-.5)*3.16;break;
  case 3:angle+=(g.round%3)*TAU/3-dir*1.22*cos(PI*2*u);rad+=1.05*cos(PI*u);break;
  case 4:angle+=dir*TAU*u+g.round*.8;rad+=1.18*sin(3*TAU*u);break;
  case 5:angle=g.focus+dir*(u<.6?-1.64+2.65*u/.6:1.01-1.6*(u-.6)/.4);rad=9.2+2.3*cos(PI*u)**2;break;
 }
 return [rad*cos(angle),rad*sin(angle),0]
}

const rest=()=>({x:-10.65,y:0,yaw:0,pitch:.02,h:0,move:0,duck:false,act:0,type:'',a:0,tool:0,swing:0});
let me=rest(),id=0,peers=new Map(),net=false,boss=!net,room='',token='',conn='',quit=false;
let held=new Set(),t=0,dt=0,paused=false,guide=false,mute=false,sens=.87,looked=false;
let px=0,py=0,left=false,right=false,moveS=0,vy=0,walk=0,shake=0,glare=0,flash=0,clock0=0;
let hint='',until=0,kick=0,inRoom=false,view,hover=false,oldGen=-1,lastEvt=0;
let parts=[],pops=[],btns=[],phaseAt=0,delay=0,arm=0,grip=0,gripMode=0,wet=0,scanAt=0,scan=0,dash=0,splash=0,scoreCard=0,cooldown={},lastDab={},cached=null,lookUnlock=0,shotTimer=0;
let completed=0,best=chapters.map(()=>0),vol=1;
try{
 completed=clamp(Math.trunc(+localStorage.getItem('bite.progress.v1'))||0,0,chapters.length);
 const saved=JSON.parse(localStorage.getItem('bite.high.1')||'[]');
 best=chapters.map((_,i)=>Number.isSafeInteger(saved?.[i])&&saved[i]>0?saved[i]:0)
}catch{}
function save(){
 try{localStorage.setItem('bite.progress.v1',completed);localStorage.setItem('bite.high.1',JSON.stringify(best))}catch{}
}
const tell=(s,d=1.85)=>{hint=s;until=t+d};
const game=()=>({score:0,combo:0,comboUntil:0,peak:0,bonus:0,mult:1,beats:[],scoops:0,patches:0,seq:0,n:0,scene:'lobby',time:0,night:0,saved:0,goal:2,berries:[],lives:3,alert:0,stage:'sleep',left:17,round:0,danger:[],exposure:[0,0,0,0],focus:PI,noiseAt:PI,seen:{},log:[],end:'',ops:[],crumbs:0,money:0,level:0,icing:0,checks:0,shut:0,shots:0,fills:0,repaired:0,hole:0,stats:[0,0,0,0]});
let g=game(),trace=[],trRev=-1,replay=0,ending=0;
const players=()=>[...peers].map(([i,p])=>({i,p})).sort((a,b)=>a.i-b.i);
// Guests start in the clear lane between the 7 m cake and the delivery tins.
const spawn=i=>{const a=[0,-.34,.34,.65][i]||0,r=i?9.85:13.07;return {x:-cos(a)*r,y:-sin(a)*r,yaw:a,pitch:.04}};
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
 rankingStatus='';clearTouch();aimChoice=null;
 if(remote()){cake.reset();replay=0;sync()}
 oldGen=g.n;requests=[];respawn();guide=false;paused=false;phaseAt=t;lastEvt=g.time>2?g.seq:0;parts=[];pops=[];until=0;cooldown={};lastDab={};cached=null;looked=false;ending=0;left=right=pen=firstClick=false;tip=1;lockTurn=null;shiftEase=0;look()
}
function begin(n=g.night){
 if(!boss){tell('방장이 출발하면 같이 들어가요.');return}
 if(started()||connecting||watching)return;
 if(remote()){if(boss){if(net)command('start',n);else joinMatch('solo','',n)}return}
 if(location.protocol.startsWith('http')){joinMatch('solo','',n);return}
 initMatch(n);onEnter();fx('upgrade')
}
function initMatch(n){
 let prev=g;g=game();g.n=prev.n+1;g.scene='play';g.night=Number.isInteger(n)?clamp(n,0,chapters.length-1):0;
 const r=route();
 g.goal=r.goal+(peers.size>2?1:0);g.left=sleepTime();
 g.ops=tunnelCuts(r.tunnels);
 g.berries=r.layout.slice(0,g.goal).map(([x,y,bin],i)=>({i,bin,pos:[x,y,1.14],owner:-1,home:[x,y,1.14],vel:null,lock:0,seen:false}));
 for(let {i,p} of players())g.seen[i]=p.act;
 cake.reset();replay=0;sync();g.hole=trace.length;
 for(const b of g.berries)b.seen=cake.density(...b.home)>.03
}
function finish(ok){
 if(!started())return;
 g.scene='result';g.end=ok?'win':'lose';g.final=g.time;
 g.bonus=ok?g.lives*200+max(0,150-ceil(g.time))*8:0;g.score+=g.bonus;
 ev(ok?'win':'lose')
}
function lobby(){
 if(remote()){if(net){command('lobby');return}leaveOnline();return}
 if(!boss)return;trial=false;let n=g.n,night=min(completed,g.night);g=game();g.n=n;g.night=night;cake.reset();replay=0;sync();guide=paused=false;releaseLook()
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
const favor=n=>n===1?18:14, limit=()=>route().limit, scuffed=()=>g.hole>limit();
const isLit=p=>{
 if(g.stage!=='eyes'||p.duck)return false;
 const [x,y]=lamp();
 return hypot(p.x-x,p.y-y)<route().radius
};
const victoryReady=()=>g.saved>=g.goal&&!scuffed()&&!g.danger.length;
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
function saveBerry(i,b,index){
 const match=bins().length>1&&index===b.bin;
 b.owner=-2;b.vel=null;b.delivered=index;b.pos=[...bins()[index].pos];
 g.saved++;g.money+=8;g.stats[i]++;ev('bank',i,b.i);
 const label=b.velBonus?'장거리 슛':'배달 성공';
 beat(i,(b.velBonus?850:700)+(match?100:0),match?'색 맞춤!':label);
 if(g.saved>=g.goal){
  if(victoryReady())finish(true);else if(scuffed())ev('close')
 }
}
function toss(i,p,b){
 const o=eye(p),v=forward(p);
 let target=null,best=.72,to=-2;
 for(const {pos} of bins()){
  const h=dot(norm(sub(pos,o)),v);
  if(h>best&&cleanSight(o,pos)){best=h;target=pos}
 }
 for(let {i:k,p:r} of players()){
  if(k===i||carry(k))continue;let h=dot(norm(sub(eye(r),o)),v);
  if(h>max(.82,best)&&cleanSight(o,eye(r))){best=h;target=eye(r);to=k}
 }
 b.owner=-1;b.pos=[...o];b.lock=g.time+.48;b.last=i;b.from=[...o];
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
   if(victoryReady())finish(true)
 }else{
   lastDab[i]=null;g.shots++;if(vol>26&&g.scoops<g.goal*8){g.scoops++;beat(i,20+5*max(0,min(4,floor(vol/216))),'한입!')}
   if(g.stage==='sleep'){
    g.noiseAt=atan2(p.y,p.x);
    g.left=max(.01,g.left-route().noise)
   }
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
  b.pos=add(eye(p),[0,0,.63]);
  const index=bins().findIndex(box=>diff(eye(p),box.pos)<2.28);
  if(index!==-1)saveBerry(b.owner,b,index);
  return
 }
 if(b.owner>=0){b.owner=-1;b.pos=[...b.home];b.vel=null;b.seen=cake.density(...b.home)>.02}
 if(b.vel){
  const n=ceil(dt/.022)||1,h=dt/n;
  for(let k=0;k<n;k++){
   b.vel[2]-=12*h;let dst=add(b.pos,mul(b.vel,h));
   const index=bins().findIndex(box=>diff(dst,box.pos)<1.49);
   if(index!==-1){b.velBonus=diff(b.from,bins()[index].pos)>=6;saveBerry(b.last,b,index);return}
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
 g.time+=dt;if(g.time>=600){finish(false);return}
 if(g.time>g.comboUntil){g.combo=0;g.mult=1}
 g.left-=dt*(g.stage==='sleep'&&g.berries.some(b=>b.owner>=0)?route().carryRate:1);
 for(let {i,p} of players())if(i!==id&&p.act>(g.seen[i]||0)){
  if(Array.isArray(p.req)){for(const q of p.req.slice(0,8))if(q&&Number.isFinite(q.act)&&Number.isFinite(q.yaw)&&Number.isFinite(q.pitch))perform(i,{...p,act:q.act,type:q.type,a:q.a,pitch:q.pitch,yaw:q.yaw})}
  else perform(i,p)
 }
 if(!started())return;
 for(let b of g.berries)berryMove(b);
 if(!started())return;
 if(g.stage==='eyes'){
  for(let {i,p} of players()){
   g.exposure[i]=isLit(p)?g.exposure[i]+dt:0;
   if(g.exposure[i]+1e-8>=.35&&!g.danger.includes(i)){
    g.danger.push(i);ev('spotted',i)
   }
  }
 }
 if(g.left>0)return;
 if(g.stage==='sleep'){g.focus=g.noiseAt;g.stage='bell';g.left=route().bell;ev('warn')}
 else if(g.stage==='bell'){g.stage='eyes';g.left=route().eyes;g.danger=[];g.exposure.fill(0);ev('look')}
 else {
  if(scuffed()||g.danger.length){g.lives--;g.combo=0;g.comboUntil=0;g.mult=1;ev('caught',g.danger[0]??-1,scuffed()?1:0);if(!g.lives){finish(false);return}}
  else{g.checks++;g.money+=6;if(g.checks<=3)beat(-1,95,'들키지 않았다!');ev('relief')}
  g.stage='sleep';g.round++;g.left=sleepTime();g.danger=[];g.exposure.fill(0);
  if(victoryReady())finish(true)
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
  if(k==='beat'){fx('click',a>100?.66:.36,0,1.05+min(10,b)*.075);if(own&&a>=170&&touchDevice&&!mute&&!paused&&!guide&&!document.hidden&&!quietPastry.matches)navigator.vibrate?.(18)}else if(k==='scoop'||k==='fill'){
   let fill=k==='fill';fx(k,own?.93:.52);
   spray(a,fill?[[1,1,1],[1,.88,.77],[1,.48,.58],[.55,.3,.23]][b]:[1,.65,.31],fill?4:11);
   if(own){
    shake=fill?.04:.136;arm=1;
    if(!fill&&b)pops.push({a,age:0,v:'+'+b})
   }
  }else if(k==='berry'||k==='pass'){
   fx('berry');const option=bins().length>1?'아무 통에 넣어도 돼요!  '+binFor(g.berries[a]).name+' 통은 +100점':'딸기 확보! 딸기 통으로 옮기세요.';
   tell(own?option:names[i]+'가 딸기를 들었어요.',2.15);
   if(own){aimChoice=null;flash=quietPastry.matches?.12:.42;scan=4}
  }
  else if(k==='reveal'){fx('sonar');tell('딸기 발견!',1.1)}
  else if(k==='bank'){const box=bins()[g.berries[a].delivered]||binFor(g.berries[a]);fx('bank');spray(box.pos,box.tint,18);tell(box.name+' 통 배달 성공!  설탕 +8',1.55);scan=4}
  else if(k==='close'){tell('배달 완료! 생크림으로 입구만 막으면 성공',3.2);scan=6}
  else if(k==='toss'){fx('dash',.65)}
  else if(k==='closed'){fx('relief',.6);tell('감쪽같이 덮었어요!',1.18)}
  else if(k==='far'&&own&&t>until)tell(a?'케이크 쪽을 보고 크림을 짜세요.':'케이크에 조금 더 가까이 가세요.',.92);
  else if(k==='limit')tell('이번 판의 작업 한도에 도달했어요.');
  else if(k==='stuck'&&own)tell('한 걸음 물러나서 막으세요.',.88);
  else if(k==='up'){fx('upgrade');tell((a===1?'큰 숟가락':'왕깍지')+' 강화! 팀 전원 적용')}
  else if(k==='ping'){fx('sonar');scan=5}
  else if(k==='warn'){fx('warn');scan=route().bell+.35}
  else if(k==='look')fx('meow');
  else if(k==='spotted'&&own){glare=quietPastry.matches?.2:.7;tell('불빛에 들켰어요!',1.2)}
  else if(k==='caught'){fx('caught');glare=quietPastry.matches?.17:.59;shake=quietPastry.matches?0:.5;tell(a?'파낸 자국을 들켰어요!':'불빛에 걸렸어요!')}
  else if(k==='relief'){fx('relief');tell('무사 통과!  설탕 +6')}
  else if(k==='rescue'&&own){respawn();tell('접시로 돌아왔어요.')}
  else if(k==='win'||k==='lose'){
   phaseAt=t;releaseLook();paused=guide=false;clearTouch();fx(k);ending=1;
   if(k==='win'&&!trial){completed=max(completed,g.night+1);best[g.night]=max(best[g.night],g.score);save()}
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
let aimChoice=null;
const aimedBin=b=>aimChoice&&aimChoice.berry===b?.i?bins()[aimChoice.index]:binFor(b);
function turn(){
 const fruit=carry(id);
 if(fruit){
  const repeat=aimChoice?.berry===fruit.i&&t-aimChoice.time<1.55;
  aimChoice={berry:fruit.i,index:repeat?(aimChoice.index+1)%bins().length:fruit.bin,time:t}
 }
 let b=goalPoint();
 if(b){
  const [x,y,z]=sub(b,eye(me)),ya=atan2(y,x);
  lockTurn=[me.yaw+atan2(sin(ya-me.yaw),cos(ya-me.yaw)),atan2(z,hypot(x,y))];
  scan=max(scan,2.7)
 }
}
function goalPoint(){
 if(carry(id))return aimedBin(carry(id)).pos;
 if(g.saved>=g.goal||(scuffed()&&g.stage!=='sleep'))return nearest(me);
 let best=1e3,b=null;
 for(let v of g.berries)if(v.owner===-1){let d=diff(eye(me),v.pos);if(d<best){best=d;b=v.pos}}
 return b||nearest(me)||binFor(g.berries.find(v=>v.owner>=0)).pos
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
  if(k==='Enter')begin(g.scene==='result'&&g.end==='win'&&g.night<chapters.length-1?g.night+1:g.night);
  if(g.scene==='lobby'&&boss&&/^Digit[1-6]$/.test(k)&&+k.slice(-1)-1<=completed)g.night=+k.slice(-1)-1;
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
 if(hypot(x,y)>14.42||bins().some(({pos})=>hypot(x-pos[0],y-pos[1])<1.33))return false;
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
 const heldFruit=carry(id);
 if(heldFruit)items.push({name:'Berry',pos:add(add(v.pos,off),camVec(.92,-.491,-.137+.012*sin(t*4))),yaw:me.yaw-.32+.09*sin(t*4),kind:6,color:binFor(heldFruit).tint,scale:.322});
 items.push(item);
 if(!fill&&arm>.1){
  let O=item.pos,M=basis;
  const tip=[0,1,2].map(k=>O[k]+M[k]*1.074+M[k+3]*.454-M[k+6]*.02);
  items.push({name:'Flake',pos:tip,kind:4,scale:.088*smooth(arm*2),color:[1.15,.695,.347]})
 }
}
// The original beacon is modelled in Chef.cjs along this axis, with the
// hand 3.135 units behind the lens. Turn it about the grip, not the origin.
const beamAxis=norm([-.949,-.185,-.255]),beamGrip=add([-4.85,4.8,5.95],mul(beamAxis,-3.135));
function beamBasis(axis){
 const yaw=atan2(axis[1],axis[0]),pitch=atan2(axis[2],hypot(axis[0],axis[1]));
 return [axis,heading(yaw+PI/2,0),heading(yaw,pitch+PI/2)]
}
const beamRest=beamBasis(beamAxis);
const turnXY=([x,y,z],a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z];
const glazes=[[1,.32,.45],[.45,.19,.15],[.58,.74,.26],[.39,.34,.81],[1,.7,.126],[.28,.245,.32]];
const shortestTurn=(from,to)=>atan2(sin(to-from),cos(to-from));
// Keep clear of the mixer, scales, jars and stacked macarons at the rim.
const rimProps=[[-16.19,7.62,3.15],[15.51,8.4,3.2],
 ...[-.026,-.209,.774,2.428,3.37,3.564,5.355,-.712,3.059,4.451,5.019,4.008,5.827]
  .map(a=>[17.8*cos(a),17.8*sin(a),1.64])];
function choosePeek(side){
 // Pick a line past the cake, near a screen edge. Re-evaluate only while
 // hidden, so looking away won't drag the cat around the counter.
 const [x,y]=view.pos,tan=Math.tan(view.fov*PI/360);
 let best=Infinity,angle=0;
 for(let i=0;i<128;i++){
  const a=TAU*i/128,px=19.4*cos(a),py=19.4*sin(a),u=px-x,v=py-y;
  const depth=u*cos(me.yaw)+v*sin(me.yaw);
  if(depth<=.01)continue;
  const sx=(v*cos(me.yaw)-u*sin(me.yaw))/(depth*tan);
  const q=clamp(-(x*u+y*v)/(u*u+v*v));
  const clearance=hypot(x+u*q,y+v*q);
  const block=max(0,min(7.85,hypot(x,y))-clearance);
  let cost=abs(abs(sx)-.62)+.87*(sx*side<0)+17*max(0,abs(sx)-.83)
   +1.85*block+.52*max(0,11-depth);
  for(const [hx,hy,r] of rimProps){
   const s=clamp(((hx-x)*u+(hy-y)*v)/(u*u+v*v));
   const gap=hypot(x+s*u-hx,y+s*v-hy);
   cost+=.66*max(0,r+1.4-gap)
  }
  if(cost<best){best=cost;angle=a}
 }
 return angle
}
let chefPose;
function chef(items,cover){
 const searching=!cover&&g.stage==='eyes',warning=!cover&&g.stage==='bell';
 const rule=route(),L=lamp(),next=lamp(.12);
 const q=warning?clamp(1-g.left/rule.bell):0;
 const first=smooth((q-.04)/.12)*(1-smooth((q-.275)/.095));
 const second=smooth((q-.5)/.147);
 const crouch=smooth((q-.835)/.055)*(1-smooth((q-.89)/.11));
 const elapsed=searching?max(0,rule.eyes-g.left):0;
 const jump=smooth(elapsed/.27),bounce=jump*(1-smooth((elapsed-.27)/.28));
 if(!chefPose||cover||chefPose.match!==g.n){
  chefPose={match:g.n,beat:-1,angle:PI/2,yaw:0,focus:L,dir:[0,0],sink:1}
 }
 const k=chefPose;
 if(warning||searching){
  const beat=2*g.round+Number(searching||q>=.445);
  if(k.beat!==beat){
   k.beat=beat;
   k.angle=choosePeek((beat+g.round+g.night)%2?1:-1);
   k.yaw=atan2(19.4*sin(k.angle)-me.y,19.4*cos(k.angle)-me.x)
  }
  k.focus=L;
  const d=norm(sub(next,L));
  if(hypot(d[0],d[1])>.01)k.dir=d.slice(0,2);
  k.sink=searching?0:1
 }else k.sink=clamp(k.sink+dt/.59);
 // The ears crest the rim first. A shorter first peek, a full retreat,
 // then a second stare and a little dip before the sudden upward spring.
 const returning=!cover&&!warning&&!searching&&k.sink<1;
 const up=searching?jump:returning?1-smooth(k.sink):0;
 const breath=.07*sin(t*2.13);
 const z=warning?-13.35+6.03*first+7.69*second-.92*crouch:
  searching?lerp(-5.66,-.65,jump)+.71*bounce:lerp(-.65,-13.35,smooth(k.sink));
 const radius=19.4-.85*up;
 const pos=cover?[4.4,4.95,3.05+.075*sin(t*2.15)]:[radius*cos(k.angle),radius*sin(k.angle),z+breath];
 view.catPos=pos;
 view.peek=cover?0:smooth((pos[2]+9.12)/2.15);
 view.beamDir=k.dir;
 view.spot=[L[0],L[1],rule.radius,searching?1:warning?-.65-.35*second:0];
 view.watch=searching?1:warning?.18+.22*view.peek+.13*second:.18*up;
 if(!cover&&!searching&&!returning&&(!warning||z<-12.98))return;
 const target=sub(k.focus,pos),range=hypot(target[0],target[1]);
 const bearing=atan2(-target[1],-target[0]);
 const player=atan2(pos[1]-me.y,pos[0]-me.x);
 const aimWeight=searching||returning?1:smooth((q-.865)/.135);
 const headYaw=player+shortestTurn(player,bearing)*aimWeight;
 const body=headYaw+clamp(5.3/range-.16,.03,.47)*aimWeight;
 k.yaw+=shortestTurn(k.yaw,body)*(1-Math.exp(-dt*7.3));
 const yaw=cover?.271:k.yaw;
 const lookDown=atan2(8.95+pos[2]-view.pos[2],hypot(pos[0]-me.x,pos[1]-me.y));
 const pitch=clamp(lerp(lookDown,atan2(8.95+pos[2],range),aimWeight)-.189,-.25,.49);
 view.gaze=cover?[0,0,0,0]:[clamp(shortestTurn(yaw,headYaw),-.69,.69),pitch,1,+searching];
 view.bareHead=!cover;
 const aim=norm(sub(turnXY(target,-yaw),beamGrip));
 const axis=norm(add(mul(beamAxis,1-aimWeight),mul(aim,aimWeight)));
 const swivel=beamBasis(axis);
 // Column-major product of the new frame and transpose of the rest frame.
 view.swivel=[0,1,2].flatMap(i=>[0,1,2].map(j=>swivel.reduce((s,b,n)=>s+b[j]*beamRest[n][i],0)));
 view.grip=beamGrip;
 view.source=add(pos,turnXY(add(beamGrip,mul(axis,3.135)),yaw));
 items.push({name:cover&&g.end==='win'?'Nap':'Chef',kind:5,pos,yaw,scale:cover?.74:1,noCast:true})
}
function render(){
 view=cameraNow();view.flavor=g.night;view.rebuild=cake.mesh();
 const cover=!started();
 const items=[{name:'Sky',pos:zero,kind:3},{name:'Bakery',pos:zero},{name:'Cake',pos:zero,kind:1,scale:cover?.75:1},{name:'Crown',pos:zero,kind:8,scale:cover?.75:1,color:glazes[g.night]}];
 chef(items,cover);
 if(cover){
  items.push({name:'Mouse',pos:[-10.35,-.22,1.29],yaw:-.21+.08*sin(t),kind:2,color:dyes[id],time:t,scale:1.52});
  items.push({name:'Berry',kind:7,color:[1,.154,.31],pos:[-9.72,1.23+.061*sin(t*1.21),2.78+.084*sin(t*2.5)],yaw:.26+sin(t*1.48)*.16,scale:1.23})
 }else{
  const stops=bins(),loads=stops.map(()=>0);
  stops.forEach(({pos,tint},i)=>items.push({name:'Tin',kind:9,pos:[pos[0],pos[1],.045],color:tint,bands:i+1}));
  for(let {i,p} of players()){
   if(i===id)continue;
   items.push({name:'Mouse',pos:vec(p,.086+p.h),yaw:p.yaw+PI,kind:2,color:dyes[i],clip:p.duck?2:p.swing>0?3:p.move>0?1:0,time:p.swing>0&&!p.duck?.52-p.swing:t+i*.47});
  }
  for(let f of g.berries){
   if(f.owner===id)continue;
   const bin=binFor(f),color=bin.tint;
   if(f.owner===-2){
    // Slot order is local to a tin, independent of the berry's global id.
    const stop=stops[f.delivered]?f.delivered:f.bin||0;
    const placed=stops[stop].pos;
    const slot=loads[stop]++,a=atan2(placed[1],placed[0])+(slot-2)*TAU/5;
    const r=slot<5?.64:0,z=slot<5?.21:.69;
    const p=add(placed,[cos(a)*r,sin(a)*r,z+.041*sin(t*2+f.i)]);
    items.push({name:'Berry',kind:7,color,pos:p,scale:.73,yaw:atan2(p[1],p[0])});continue
   }
   if(f.owner<0&&!f.seen&&cake.density(...f.pos)<-.52)continue;
   let p=add(f.pos,[0,0,.077*sin(t*3+f.i)]);
   items.push({name:'Berry',kind:7,color,pos:p,scale:f.owner>=0?.86:1.07,yaw:atan2(p[1]-me.y,p[0]-me.x)+.15*sin(2.1*t+f.i)})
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
 const [cream,filling,sponge]=[
  ['#fff2d5','#e64456','#ffbd6b'],['#975340','#f2c28b','#62343a'],['#d3e991','#ff5c69','#659452'],
  ['#c9bdff','#6852ae','#9574bf'],['#fff7a9','#fffccd','#f1a632'],['#c6bec1','#faf3df','#5f5568']
 ][i];
 deco('M-24 -4L3 -18Q23 -16 25 -4L25 17L-24 14Z',sponge,ink,3);
 deco('M-23 5L24 7V11L-23 9Z',filling);
 deco('M-24 -5L4 -19Q24 -18 25 -4V3Q20 11 17 2L-6 0Q-11 11 -15 0L-24 -1Z',cream,ink,2);
 if(i===1){box(0,-25,16,15,'#56313a',3,'#d79b6a',1);stroke(8,-24,8,-12,'#d79b6a',1)}
 else if(i===3){for(const [u,v] of [[2,-18],[11,-14]]){disk(u,v,7,'#5e5294',ink,1.5);disk(u-2,v-3,1.8,'#eac7ff')}}
 else if(i===4){disk(5,-16,10,'#ffda46',vellum,2);for(let a=0;a<TAU;a+=PI/3)stroke(5,-16,5+9*cos(a),-16+9*sin(a),vellum,1.4)}
 else if(i===5){for(const [u,v] of [[-10,-6],[-3,-10],[2,-6],[7,-11],[13,-8]])stroke(u,v,u+2,v-2,ink,2.8)}
 else fruit(6,-17,11);
 ctx.restore()
}
function shareOrPractice(x,y,w,h,size,final){
 button(x,y,w,h,offlineFile?'밤 연습':final?'기록 공유':'공유',()=>shareGame(),final?1:2,size,true,offlineFile?'play':'send')
}
function bottomNav(final=false){
 button(60,771,186,78,offlineFile?'내 기록':leaderboardName,()=>openBoard(),2,26,true,'cup');
 if(final)button(257,771,143,78,'수첩',()=>{guide=true;howLan=false},2,26,true,'book');
 else shareOrPractice(257,771,143,78,25,false);
 if(net&&final&&!boss)button(413,771,187,78,'방 나가기',()=>leaveOnline(),2,25,true,'back');
 else if(final)button(413,771,187,78,'첫 화면',lobby,2,26,boss,'home');
 else button(413,771,187,78,'조작법',()=>{guide=true;howLan=false},2,26,true,'book')
}
function lobbyUI(){
 veil();logo();
 text('딸기를 모두 배달하고 입구를 덮어라!',328,320,29,vellum,'center',550,900,5);
 let night=g.night;
 for(let i=0;i<chapters.length;i++){
  const x=60+92*i,cur=night===i,locked=i>completed&&boss;
  const enter=addBtn(x,357,80,97,()=>{
   if(locked)tell(chapters[i]+'  ·  '+i+'번째 밤을 깨면 열려요.',2.3);
   else g.night=i
  },boss);
  let y=357-(enter?3:0);
  box(x,y+4,80,97,cur?'#b5633c':ink,17,ink,3);
  box(x,y,80,97,cur?drench(y,97,'#fff8dc','#ffdec3'):'#381f39db',17,cur||enter?gold:'#b4868f',cur?4:2);
  ctx.save();if(locked)ctx.globalAlpha=.58;sliceIcon(x+40,y+36,i);ctx.restore();
  text('0'+(i+1),x+(locked?28:40),y+74,25,cur?ink:locked?'#dcc1cc':vellum,'center',41,900,0,'number');
  if(locked)insignia('lock',x+57,y+73,23,'#efc6c9');
  else if(i<completed)twinkle(x+67,y+14,9,cur?cran:gold)
 }
 const plan=route(night);
 text(chapters[night],64,489,29,vellum,'left',241);
 text(plan.brief,596,489,24,gold,'right',284);
 text('딸기 '+(plan.goal+(peers.size>2?1:0))+'개   ·   과자 통 '+plan.bins.length+'곳',64,525,21,peach,'left',256);
 text(best[night]?'최고 '+best[night].toLocaleString()+'점':night===chapters.length-1?'마지막 밤':'한 판에 기회 3번',596,525,21,peach,'right',258);
 button(60,557,540,91,boss?(net?'함께 출발':'혼자 시작'):'방장이 준비 중이에요',()=>begin(g.night),0,37,boss,'play');
 if(net){
  button(60,666,540,80,'초대 주소 복사',invite,1,31,!!room,'send');
  const p=players(),h=91+49*p.length;
  box(653,29,336,h,shade,22,peach,2);
  text('오늘의 공범',682,72,26,vellum);text(p.length+' / 4',961,72,26,gold,'right');
  p.forEach(({i},k)=>text((i+1)+'P    '+names[i]+(i===id?'    ·    나':'')+(i===id&&boss?'    방장':''),684,124+k*49,25,accents[i],'left',286));
  button(1332,36,224,71,'방 나가기',()=>leaveOnline(),2,28,true,'back')
 }else button(60,666,540,80,offlineFile?'협동 안내':'함께 하기',()=>openOnline(),1,32,true,'team');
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
 ['01    함께 하기',offlineFile?'협동판의 Start.cmd를 실행한 뒤 함께 하기를 누르세요.':'첫 화면에서 함께 하기를 누르고 방을 열어요.'],
 ['02    주소 복사','초대 주소를 복사해 함께할 친구에게 보내세요.'],
 ['03    입장','친구가 주소를 열고 입장하면 이름이 떠요.'],
 ['04    출발','다 모이면 방장이 함께 출발을 눌러요.'],
 ['05    역할 분담','한 명이 굴을 파고 친구가 뒤에서 딸기를 받아요.'],
 ['06    흔적 지우기','모두 나왔는지 보고 입구를 막아요. 갇히면 다시 파세요.'],
 ['07    주의','협동 중에는 메뉴를 열어도 시간이 계속 흘러요.']
 ]:touchDevice?[
 ['왼손  /  오른손','왼쪽 스틱으로 이동하고, 화면을 밀어 둘러봐요.'],
 ['파기  /  덮기','길게 눌러 굴을 파거나 크림으로 구멍을 덮어요.'],
 ['조준  /  탐색','조준은 목표 보기, 탐색은 숨은 딸기 찾기예요.'],
 ['던져','조준을 연달아 누르면 통이 바뀌어요. 골라서 던지세요.'],
 ['납작','빛이 닿기 전에 눌러 엎드려요. 다시 누르면 일어나요.'],
 ['도구 강화','설탕을 모아 왼쪽 위에서 숟가락과 깍지를 키워요.'],
 ['배달 보너스','통을 바꾸면 흰 테두리가 따라가요. 별 표시는 보너스 통이에요.']
 ]:[
 ['W A S D   /   마우스','이동과 시점 조절. 방향키로도 둘러볼 수 있어요.'],
 ['좌클릭  /  우클릭','길게 눌러 굴 파기와 크림 짜기. 키보드는 F와 G예요.'],
 ['Q   /   Tab','Q로 위치 공유. Tab으로 조준하고 연달아 누르면 통이 바뀌어요.'],
 ['E   /   R','E로 원하는 통이나 친구에게 던져요. 빈손일 때 R로 복귀해요.'],
 ['Shift   /   Space','빛이 다가오면 Shift로 엎드려요. Space는 점프예요.'],
 ['1   /   2   /   C','도구 강화, C로 크림 펜, 휠로 색을 바꿔요.'],
 ['P   /   M   /   H','메뉴와 감도  ·  음소거  ·  수첩']
 ];
 box(266,192,1068,92,'#f9dec1',15);
 text('10분 안에 전부 배달하고 입구를 덮으면 성공! 둘째 밤부터 같은 색 통에 넣으면 +100점',800,219,25,pine,'center',1031);
 text('빛에 들키거나 수색이 끝날 때 입구가 열려 있으면 기회가 하나 줄어요. 세 번이면 실패!',800,258,23,'#992545','center',1031);
 list.forEach(([k,s],j)=>{let h=320+j*57;if(j)stroke(271,h-28,1324,h-28,'#dbbb9f',1.5);text(k,278,h,26,'#a2313e','left',258,900);text(s,565,h,26,ink,'left',764,650)});
 button(603,723,394,76,touchDevice?'닫기':'닫기    H',()=>{howLan=false;resume()},0,29)
}
function results(){
 veil();let win=g.end==='win',age=max(0,t-phaseAt),e=quietPastry.matches?1:1-(1-clamp(age/.75))**3;
 ctx.save();ctx.translate(60,49);
 box(0,7,540,464,ink,27);box(0,0,540,459,vellum,24,ink,4);
 for(let j=0;j<20;j++)disk(15+j*26.8,452,12.8,vellum);
 text((trial?'연습   /   ':'ONE BITE   /   ')+chapters[g.night],31,45,25,cran,'left',313,900);
 text((g.final||0).toFixed(1)+'초',509,46,25,pine,'right');
 rule(35,78,470,'#b97562');
 const finale=win&&g.night===chapters.length-1,timedOut=!win&&g.time>=600;
 text(win?(trial?'연습 성공!':finale?'여섯 밤 성공!':'완전 범죄!'):timedOut?'시간 초과!':'들켰다!',29,133,53,ink,'left',360,900);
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
 const status=trial?'연습 점수와 진행 상황은 저장되지 않아요.':win?(rankingStatus||(finale?'모든 케이크를 털었어요!':'흔적까지 말끔히 지웠어요!')):
  timedOut?'10분 안에 배달과 입구 마감을 끝내세요.':scuffed()?'수색이 끝나기 전에 금빛 자국을 덮으세요.':'불빛이 다가오면 미리 엎드리세요.';
 text(status,330,533,23,win?gold:peach,'center',558,850,4);
 let next=win&&g.night<chapters.length-1;
 const retry=trial?'다시 연습':'다시 도전',advance=trial?'다음 밤 연습':'다음 밤으로';
 button(60,557,540,91,boss?(next?advance:retry):'방장이 준비 중이에요',()=>begin(next?g.night+1:g.night),0,34,boss,'play');
 if(next&&boss){
  button(60,666,259,80,retry,()=>begin(g.night),1,28,true);
  shareOrPractice(340,666,260,80,28,true)
 }else shareOrPractice(60,666,540,80,31,true);
 bottomNav(true)
}
// Keep the objective clear of the search dial, team names and thumb controls.
function clearForPin(x,y){
 if(y<233||y>645||x<115||x>1485)return false;
 if(g.stage!=='sleep'&&x<410&&y>400&&y<575)return false;
 if(y<417&&(x>1120||x<(net?317:touchDevice?493:115)))return false;
 if(touchDevice&&y>485&&(x<535||x>1050))return false;
 return true
}
function pin(pos,s,col=peach,off=false,r=16){
 let x=dot(sub(pos,view.pos),view.right),l=screen(pos);
 let edge=!l||!clearForPin(l.x,l.y);
 if(edge){
  if(!off)return;
  let side=x>=0?1:-1,a=side<0&&g.stage!=='sleep'?419:800+side*(touchDevice?550:665);
  if(l&&l.x>622&&l.x<978){
   const above=l.y<450;
   tag((above?'↑  ':'↓  ')+s,800,above?261:623,220,col,23)
  }else tag((side<0?'‹  ':'')+s+(side>0?'  ›':''),a,443,225,col,23);
  return
 }
 const a=clamp(l.x,107,1493),b=l.y;
 ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=2.4;ctx.arc(a,b,r+2*sin(t*5),0,TAU);ctx.stroke();
 disk(a,b,4,col,ink,1.4);
 if(s){
  let w=clamp(s.length*18+26,129,220),dy=b-r-41;
  if(!clearForPin(a,dy))dy=clearForPin(a,b+r+41)?b+r+41:b;
  if(abs(a-800)<w*.58&&dy>380&&dy<508){dy=b<511?340:555}
  tag(s,a,dy,w,col,22)}
}
function worldHud(){
 if(glare||flash){
  let c=glare?'#ff422e':'#ffb848',gr=ctx.createRadialGradient(800,450,236,800,450,825);gr.addColorStop(0,c+'00');gr.addColorStop(1,c);
  ctx.globalAlpha=max(glare,flash);box(0,0,1600,900,gr);ctx.globalAlpha=1
 }
 const c=carry(id),target=c&&aimedBin(c),close=g.saved>=g.goal,bell=g.stage!=='sleep';
 const patching=!c&&scuffed()&&(close||bell);
 const p=target?target.pos:patching?nearest(me):goalPoint(),show=c||patching||!bell&&(scan>0||g.shots<3);
 if(p&&show){
  const match=c&&bins().length>1&&target===binFor(c);
  const s=diff(eye(me),p),label=c?target.name+' 통'+(match?' +100':''):patching?'열린 입구':g.berries.some(b=>b.owner===-1)?'딸기':'입구';
  if(s>.94&&(c||patching||cake.density(...p)<.01||!cleanSight(eye(me),p)))pin(p,label+'  '+s.toFixed(1)+'m',c?target.ink:patching?gold:'#fff2cb',true,18)
 }
 if(!bell&&scan>0&&g.shots>1&&!c)for(let b of g.berries)if(b.owner===-1&&p!==b.pos&&!b.seen)pin(b.pos,'',coral,false,10);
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
 for(let {i,p} of players()){
  if(i===id)continue;let l=screen(vec(p,p.h+(p.duck?1.45:2.04)));
  if(l&&clearForPin(l.x,l.y)&&l.d>1.4&&(!show||abs(l.x-800)>250&&abs(l.y-443)>55))tag(names[i],l.x,l.y,158,accents[i],18)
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
// A heading-up plate. Only the light's swept circle is hazardous.
function searchDial(berry){
 const warning=g.stage==='bell',watch=g.stage==='eyes',search=warning||watch;
 if(!search&&!berry)return;
 const side=search&&!net&&!touchDevice&&(chefOnScreen()?.x||0)>1100;
 const x=side?222:1338,y=278,k=4.95,s=sin(me.yaw),c=cos(me.yaw);
 const point=([a,b])=>[x+k*(b*c-a*s),y-k*(a*c+b*s)];
 const destination=berry&&aimedBin(berry),bonus=berry&&bins().length>1&&binFor(berry);
 const tone=search?(warning?gold:coral):destination.ink;
 disk(x,y,99,shade,tone,2.5);
 disk(x,y,73,'#f5c89318','#ebcb934d',2);
 disk(x,y,35,'#90505cbd','#ffde9db0',2);
 if(search){
  const [u,v]=point(lamp()),r=k*route().radius;
  const [a,b]=point(view.catPos||[3.48,14.86,0]);
  const scale=min(1,82/(hypot(a-x,b-y)||1));
  const catX=x+(a-x)*scale,catY=y+(b-y)*scale;
  stroke(catX,catY,u,v,'#ffe69958',2);
  const future=warning?route().eyes:min(1.5,g.left),steps=warning?30:12;
  for(let i=1;i<=steps;i++){
   const [dx,dy]=point(lamp(future*i/steps));
   disk(dx,dy,2,warning?'#ffdb83a0':'#ffe797b3')
  }
  const [nx,ny]=point(lamp(min(.37,future)));
  if(hypot(nx-u,ny-v)>2){
   ctx.save();ctx.translate(u,v);ctx.rotate(atan2(ny-v,nx-u));
   ctx.translate(r+6,0);deco('M-4 -5L4 0L-4 5Z',gold,ink,1.2);ctx.restore()
  }
  disk(u,v,r,warning?'#ffcb5a47':'#ff5639be',warning?gold:'#ffb283',2.5);
  disk(u,v,3,'#fff5c6');insignia('cat',catX,catY,29,tone)
 }
 // The white ring follows the choice, the star stays on the matching tin.
 for(const dest of bins()){
  const [a,b]=point(dest.pos),matched=dest===bonus,selected=dest===destination;
  disk(a,b,matched||selected?9:5,dest.ink,ink,2);
  if(selected)disk(a,b,12,'#0000',vellum,2);
  if(matched)twinkle(a,b,8,ink)
 }
 for(const {p,i} of players()){
  const [a,b]=point([p.x,p.y]);
  if(i!==id)disk(a,b,4.7,accents[i],ink,1.7)
 }
 const [a,b]=point([me.x,me.y]);
 ctx.save();ctx.translate(a,b);
 deco('M0 -11L8 7L0 4L-8 7Z',me.duck?mint:'white',ink,2.5);
 ctx.restore();
 const label=search?(warning?'수색 예고':me.duck?'엎드림':'수색 중'):bonus?bonus.name+' 통 +100':destination.name+' 통';
 box(x-91,y+96,182,37,shade,17,tone,1.5);
 if(!search&&bonus)twinkle(x-68,y+115,10,bonus.ink);
 text(label,x+(!search&&bonus?10:0),y+115,21,search?(me.duck?mint:tone):(bonus||destination).ink,'center',143)
}
function statusUI(){
 const c=carry(id),done=g.saved===g.goal,mobile=touchDevice;
 const plan=route(),target=c&&aimedBin(c),open=scuffed();
 const bell=g.stage==='bell',watch=g.stage==='eyes',calm=!bell&&!watch;
 const spotted=watch&&g.danger.length>0,lit=watch&&isLit(me);
 const rate=calm&&g.berries.some(b=>b.owner>=0)?plan.carryRate:1;
 worldHud();
 box(29,28,361,136,shade,27,'#efb482',2.2);
 box(47,45,55,46,cran,13);text('0'+(g.night+1),74,69,24,vellum,'center',50,900,0,'number');
 text(chapters[g.night],116,69,25,vellum,'left',176);
 text(g.saved+'/'+g.goal,366,69,29,peach,'right',79,900,0,'number');
 for(let j=0;j<g.goal;j++)fruit(68+min(39,190/(g.goal-1))*j,124,18,j<g.saved);
 insignia('sugar',292,125,34);text(g.money.toLocaleString(),371,124,28,gold,'right',60,900,0,'number');
 if(net)players().filter(q=>q.i!==id).forEach(({i},k)=>{
  tag(names[i]+(carry(i)?'  ·  운반 중':''),159,(mobile?291:207)+49*k,256,accents[i],20)
 });
 const color=calm?mint:bell?gold:coral;
 box(1210,28,361,136,shade,27,calm?'#efb482':color,2.2);
 insignia('cat',1255,67,47,color);
 const state=calm?(rate>1?'빨리 깨요!':plan.noise>.5?'살살 파세요':'고양이 낮잠'):bell?'곧 일어나요!':'고양이 수색';
 text(state,1292,68,25,color,'left',154);
 text(ceil(max(0,g.left)/rate)+'초',1548,68,31,vellum,'right',87);
 for(let i=0;i<3;i++)insignia('heart',1255+42*i,119,35,i<g.lives?'#ff5672':'#82516a');
 text(open?'입구 열림':'입구 안전',1547,121,25,open?coral:mint,'right',153);
 bar(1244,149,293,7,g.left/(calm?sleepTime():bell?plan.bell:plan.eyes),color);
 if(g.time>=540)tag('남은 시간 '+ceil(max(0,600-g.time))+'초',498,69,180,g.time>=580?coral:gold,23);
 if(trial)tag('연습  ·  기록 미저장',1102,69,187,peach,20);
 sugarScore();
 searchDial(c);
 const duck=mobile?'납작':'Shift',patch=mobile?'덮기':'우클릭';
 if(!calm){
  const exposed=clamp((g.exposure?.[id]||0)/.35);
  let warning=bell?'고양이가 곧 일어나요!':me.duck?'엎드려서 불빛을 피하고 있어요':'고양이가 수색 중이에요!';
  if(open)warning='수색이 끝나기 전에 입구를 덮으세요!';
  if(lit)warning='빛이 닿았어요! 지금 엎드리세요!';
  if(spotted)warning=(g.danger.includes(id)?'들켰어요!':'친구가 들켰어요!')+'  ·  수색 후 기회가 하나 줄어요';
  tag(warning,800,185,598,spotted||lit?coral:watch&&me.duck&&!open?mint:gold,26);
  if(lit&&!spotted){
   ctx.beginPath();ctx.arc(800,450,40,-PI/2,TAU*max(.04,exposed)-PI/2);
   ctx.lineWidth=6;ctx.strokeStyle=coral;ctx.stroke()
  }
 }else if(c&&bins().length>1&&t>=until){
  tag('원하는 통에 배달하세요  ·  같은 색 통은 +100점',800,185,603,peach,25)
 }else if(done&&open){
  tag('배달 완료!  금빛 자국을 덮으면 성공',800,185,514,gold,26)
 }else if(g.time<5.5&&!c){
  tag('딸기 '+g.goal+'개 배달 후 입구 덮기  ·  세 번 들키면 실패',800,185,606,peach,25)
 }
 let task=g.shots===0?(mobile?'파기를 길게 눌러 보세요':'좌클릭으로 케이크 파기'):(mobile?'파기를 누르며 전진':'좌클릭으로 파고 W로 전진');
 const patchTask=pen?(mobile?'펜을 눌러 굵은 크림으로 전환':'C로 굵은 크림으로 전환'):'금빛 자국에 '+patch+' 꾹';
 if(!mobile&&!document.pointerLockElement&&!looked&&net&&!boss)task='화면 클릭으로 시점 고정';
 else if(!calm){
  if(watch&&!me.duck&&!spotted)task=duck+' 눌러 엎드리기';
  else if(open)task=patchTask;
  else if(!me.duck&&!spotted)task='빛이 오기 전에 '+duck+' 눌러 숨기';
  else task='수색이 끝날 때까지 기다리세요'
 }
 else if(c){
  const bin=target.name+' 통';
  if(!cleanSight(eye(me),target.pos))task=bin+'까지 길을 파거나 돌아가세요';
  else if(dot(norm(sub(target.pos,eye(me))),forward(me))<.72)task=mobile?'조준을 눌러 '+bin+' 보기':'Tab으로 '+bin+' 조준';
  else task=bin+'에 넣기  ·  '+(mobile?'던져':'E로 던지기')
 }else if(open&&(done||!g.berries.some(b=>b.owner===-1))){
  task=patchTask
 }else if(done)task='수색이 끝날 때까지 기다리세요';
 else if(!g.berries.some(b=>b.owner===-1))task='친구가 딸기를 옮기고 있어요';
 else{
  const goal=goalPoint(),berry=g.berries.find(b=>b.owner===-1&&b.pos===goal);
  if(berry?.seen&&diff(berry.pos,eye(me))<10){
   task=cleanSight(eye(me),berry.pos)&&cake.density(...berry.pos)>.015?
    (mobile?'딸기를 향해 전진!':'W로 다가가 딸기 줍기'):(mobile?'딸기 앞을 길게 눌러 파세요':'좌클릭으로 딸기 앞까지 파기')
  }
 }
 if(t<until&&hint&&(calm||!/(파기|전진|다가가|파세요|길을 내)/.test(hint)))text(hint,800,693,30,vellum,'center',mobile?620:910,900,7);
 const multi=calm&&c&&bins().length>1;
 if(pen)tag('장식용 '+smells[tip-1]+' 펜   ·   '+(mobile?'펜을 눌러 모드 전환':'C로 복구용 전환'),800,746,422,peach,21);
 else if(multi&&mobile)tag('조준을 연달아 눌러 통 바꾸기',800,746,399,peach,22);
 box(mobile?588:535,782,mobile?424:530,mobile?74:92,shade,23,'#efb482b0',1.8);
 text(task,800,mobile?820:810,29,calm&&c?target.ink:vellum,'center',mobile?399:497,850);
 if(!mobile)text(multi?'Tab  통 조준    ·    연달아 누르면 통 바꾸기':'Tab  목표 보기    ·    Q  냄새 '+(scanAt>t?ceil(scanAt-t)+'초':'추적')+'    ·    H  조작법',800,850,20,peach,'center',490,650);
 upgradeStrip();
 if(!mobile){
  box(1295,782,272,92,shade,20);
  text(calm?'좌클릭    파기':'Shift    엎드리기',1319,809,21,vellum);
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

// The warning must be legible even with the camera inside a dark tunnel.
// The whiskers and eyes appear only as a peripheral HUD signal while the
// chef is peeking. Use the same timing as the model, never turn the camera.
function chefOnScreen(){
 if(!view.catPos||!view.peek)return null;
 const eyes=add(view.catPos,[0,0,8.55]),p=screen(eyes);
 return p&&p.x>40&&p.x<1560&&p.y>32&&p.y<810&&cleanSight(view.pos,eyes)?p:null
}
function peekSignal(){
 if(!scene()||g.stage==='sleep')return;
 const warn=g.stage==='bell',plan=route(),calm=quietPastry.matches;
 const [a,b]=lamp(),range=hypot(a-me.x,b-me.y);
 const near=warn?1-g.left/plan.bell:clamp(1-(range-plan.radius)/7);
 const strength=warn?.11+.2*near:me.duck?.16:.26+.27*near;
 const edge=ctx.createRadialGradient(800,455,270,800,455,913);
 edge.addColorStop(0,'#210d2600');
 edge.addColorStop(.52,'#210d2626');
 edge.addColorStop(1,warn?'#250a38':'#720624');
 ctx.save();ctx.globalAlpha=strength;ctx.fillStyle=edge;ctx.fillRect(0,0,1600,900);ctx.restore();
 const show=warn?(view.peek||0):clamp(1-(plan.eyes-g.left)/.74);
 if(show<.015||chefOnScreen())return;
 ctx.save();
 ctx.beginPath();ctx.rect(0,421,300,127);ctx.clip();
 ctx.globalAlpha=calm?.84:clamp(3*show);
 ctx.translate(123,calm?502:502+104*(1-show));
 ctx.rotate(-.067);
 const dark='#201328',rim=warn?'#f5aa6d':'#ff8560';
 deco('M-113 68Q-126 30 -99 2L-96 -64Q-95 -70 -85 -63L-45 -37Q-13 -49 40 -37L81 -66Q90 -72 93 -60L99 -4Q120 14 115 68Z',drench(-61,115,'#483052','#160f24'),rim,4);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  deco('M58 -34L83 -52L85 -12Z','#ab515d');
  deco('M64 -32L80 -45L83 -22Z','#f79781');
  stroke(74,23,133,13,peach,2.3);stroke(77,31,134,35,peach,2.3);
  const glow=ctx.createRadialGradient(47,3,8,47,3,45);
  glow.addColorStop(0,'#ff9f40bc');glow.addColorStop(1,'#ff5d2200');
  disk(47,3,45,glow);
  ctx.translate(48,4);ctx.rotate(-.26);
  ctx.scale(1,calm?1:.4+.6*smooth((show-.3)/.7));
  deco('M-34 1Q-8 -23 31 -15Q26 22 0 21Q-20 21 -34 1Z',drench(-15,37,'#f16827','#fff487'),dark,3);
  const gaze=side*(calm?0:5*sin(g.left*2.9));
  ctx.translate(gaze,1);
  deco('M0 -15Q13 0 0 19Q-12 0 0 -15Z','#261128');
  disk(-6,-6,4,'#fffae0');ctx.restore()
 }
 deco('M-10 23Q0 19 10 23Q10 27 0 32Q-10 27 -10 23Z','#f08d88');
 ctx.restore();
 stroke(0,548,254,548,rim,3)
}


// DDUKKIT room and high-score service. Guests have a device pseudonym, never a real name.
const modal=get('panel'),panelBody=get('panelBody'),remote=()=>!!token;
const offlineFile=location.protocol==='file:'||location.protocol==='blob:';
const leaderboardName=location.hostname==='ddukkit.com'?'세계 랭킹':'서버 랭킹';
let trial=false;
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
 if(offlineFile){
  display('친구와 함께하기','<div class="bigline">협동판은 방장이 서버를 먼저 열어요.</div><p>이 파일에서는 혼자 여섯 밤을 모두 즐길 수 있어요.</p><p>친구와 하려면 협동판 압축을 풀고 Windows에서 Start.cmd를 실행하세요. 같은 네트워크에서 방장이 만든 초대 링크로 최대 4명까지 함께할 수 있어요.</p>');
  return
 }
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
  rankingStatus=s.place?leaderboardName+'  '+s.place+'위  ·  '+who:g.end==='win'?'완료한 판만 순위에 반영돼요.':'다시 도전해 보세요.';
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
 if(offlineFile){
  display('내 기록','<p>이 브라우저에서 성공한 밤의 최고 점수예요. 연습 기록은 포함되지 않아요.</p>'+
   chapters.map((v,i)=>'<div class="line"><span>0'+(i+1)+'</span><span>'+v+'</span><span>'+(i>completed?'잠김':'')+'</span><span>'+(best[i]?best[i].toLocaleString()+'점':'—')+'</span></div>').join(''));
  return
 }
 let mode=peers.size>1?'team':'solo',night=g.night;
 display(leaderboardName,'<div class="switch"><button id="one">개인</button><button id="many">협동</button><select id="stage" aria-label="케이크">'+chapters.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></div><div class="scores" id="scores"></div><p id="meta"></p>');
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
 if(offlineFile){
  display('밤 연습','<p>원하는 밤을 골라 먼저 해 보세요. 기록과 해금에는 영향을 주지 않아요.</p><div class="practice">'+chapters.map((v,i)=>'<button data-level="'+i+'">0'+(i+1)+'  '+v+'<small>'+route(i).brief+'</small></button>').join('')+'</div>');
  panelBody.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
   const night=Number(btn.dataset.level);modal.close();trial=true;begin(night)
  });
  return
 }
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
const query=new URL(location.href).searchParams,challengeGoal=clamp(parseInt(query.get('target'),10)||0,0,999999),challengeNight=clamp(parseInt(query.get('cake'),10)||0,0,chapters.length-1);
if(challengeGoal)g.night=min(completed,challengeNight);


let slow=0,slowN=0;
let lastAlarm='';
function listenForCat(){
 const play=started(),watch=play&&g.stage==='eyes',bell=play&&g.stage==='bell';
 const muted=mute||(!net&&(paused||guide)),spotted=watch&&g.danger.includes(id);
 let near=0,bearing=0;
 if(watch){
  const [x,y]=lamp(),dx=x-me.x,dy=y-me.y,d=hypot(dx,dy);
  near=clamp(1-(d-route().radius)/9);
  // Project onto the camera's right axis. Center a pass directly overhead.
  bearing=(dy*cos(me.yaw)-dx*sin(me.yaw))/max(d,1.05)
 }
 window.audioState?.({
  moving:play&&!paused&&!guide?moveS:0,awake:+watch,near,bearing,duck:me.duck,spotted,
  warning:bell?.15+.85*smooth(1-g.left/route().bell):0,
  muted,inside:play&&hypot(me.x,me.y)<6.86
 });
 // One tap at the warning and one on confirmed detection, never every heartbeat.
 const alarm=bell?'bell':spotted?'seen':'';
 if(alarm&&alarm!==lastAlarm&&touchDevice&&!muted&&!paused&&!guide&&!document.hidden&&!quietPastry.matches){
  try{navigator.vibrate?.(bell?15:34)}catch{}
 }
 lastAlarm=alarm
}
function loop(ms){
 const elapsed=clock0?(ms-clock0)*.001:.016;
 dt=clamp(elapsed,0,.112);clock0=ms;t+=dt;
 if(++slowN<40&&elapsed>.087&&slowN>2)slow++;
 if(slow===7&&bg.width>1024){bg.width=1024;bg.height=576;slow=9}
 shake=max(0,shake-dt*1.6);glare=max(0,glare-dt*1.18);flash=max(0,flash-dt*1.17);
 sync();
 if(started()&&(!(paused||guide)||net)){drive();if(!remote())authority()}
 events();
 listenForCat();
 render();interfaceFrame();peekSignal();touchFrame();rewardFrame();get('boot').hidden=true;
 requestAnimationFrame(loop)
}
function start(){launchPortal();requestAnimationFrame(loop)}
start();
})().catch(e=>failure(e.stack||e));
