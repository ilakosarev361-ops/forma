uniform float time;
uniform float morph;
varying vec3 normalView;
varying vec3 eye;
varying vec3 local;

vec3 surface(vec2 p){
  float u=p.x, v=p.y;
  float wave=sin(3.*u+time);
  float z=.41*sin(2.*u+.9+time*.6)+.14*cos(3.*u-.4*time);
  float radius=.91+.115*wave+.08*sin(2.*u-time);
  float twist=v+u*2.+time*.5;
  float tube=.455+.085*sin(3.*u-time*.8)+.052*cos(2.*twist)+.022*sin(3.*twist+u);
  vec2 dir=vec2(cos(u),sin(u));
  vec3 shape=vec3(dir*(radius+tube*cos(v)),z+tube*sin(v));
  shape.y*=1.13;
  // The inner half of the torus closes inside the drop.
  vec3 drop=vec3(dir*max(.001,cos(v)),sin(v));
  drop.y*=1.06+.07*drop.y;
  return mix(drop,shape,morph);
}
void main(){
  vec2 p=uv*6.2831853;
  local=surface(p);
  vec3 du=surface(p+vec2(.002,0))-surface(p-vec2(.002,0));
  vec3 dv=surface(p+vec2(0,.002))-surface(p-vec2(0,.002));
  normalView=normalMatrix*normalize(cross(du,dv));
  vec4 pos=modelViewMatrix*vec4(local,1.);
  eye=-pos.xyz;
  gl_Position=projectionMatrix*pos;
}
