varying vec3 normalView;
varying vec3 eye;
varying vec3 local;
uniform float time;
float band(float x,float width,float blur){
  return 1.-smoothstep(width,width+blur,abs(x));
}
// Directional studio softboxes with narrow strip lights at the edges.
vec3 studio(vec3 r){
  float a=r.y+.36*r.x-.18*r.z;
  float b=r.x-.46*r.z+.12*r.y;
  vec3 c=vec3(.014,.012,.042);
  c+=vec3(.47,.48,.62)*smoothstep(.15,.95,a);
  c+=vec3(.84,.84,.97)*band(a-.52,.075,.22);
  c+=vec3(.65,.48,1.)*band(a-.26,.006,.02);
  c+=vec3(.32,.19,.91)*band(a+.4,.05,.22);
  c+=vec3(.89,.68,1.)*band(a+.55,.012,.06);
  c+=vec3(.26,.76,1.)*band(b+.78,.025,.13);
  c+=vec3(.84,.65,1.)*band(b-.86,.03,.18);
  c+=vec3(.95,.97,1.)*band(b-.96,.012,.035);
  return c;
}
void main(){
  vec3 n=normalize(normalView), v=normalize(eye);
  n=faceforward(n,-v,n);
  float f=1.-clamp(dot(n,v),0.,1.);
  vec3 r=reflect(-v,n);
  vec3 t=refract(-v,n,.69);
  float phase=5.*f+2.4*local.y-1.6*local.x+.35*sin(time);
  vec3 film=.67+.33*cos(phase+vec3(.55,2.1,0.));
  film.b=1.;
  vec3 light=studio(r)*mix(film,vec3(1.),.29);
  light+=studio(t)*film*(.105+.25*f);
  light+=vec3(.15,.08,.42)*f*f;
  light+=vec3(.68,.81,1.)*pow(f,6.);
  gl_FragColor=vec4(light,1.);
}
