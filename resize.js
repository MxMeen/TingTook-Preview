// Approximate TF resize_with_pad (bilinear, antialias=True) with separable triangle filters.
function prepareV3(canvas,size) {
  const w=canvas.width,h=canvas.height;
  const ratio=Math.max(w,h)/size;
  const dw=Math.max(1,Math.floor(w/ratio+1e-7)),dh=Math.max(1,Math.floor(h/ratio+1e-7));
  const dx=Math.floor((size-w/ratio)/2+1e-7),dy=Math.floor((size-h/ratio)/2+1e-7);
  const src=canvas.getContext("2d").getImageData(0,0,w,h).data;
  const tmp=new Float32Array(dw*h*3),dest=new Float32Array(size*size*3);
  function filter(n,m) {
    const scale=n/m, radius=Math.max(1,scale);
    return Array.from({length:m},(_,i)=>{
      const c=(i+.5)*scale-.5, taps=[];
      let sum=0;
      for(let j=Math.max(0,Math.ceil(c-radius));j<=Math.min(n-1,c+radius);j++){
        const k=1-Math.abs(j-c)/radius;
        taps.push([j,k]);sum+=k;
      }
      return taps.map(([j,k])=>[j,k/sum]);
    });
  }
  const fx=filter(w,dw),fy=filter(h,dh);
  for(let y=0;y<h;y++) for(let x=0;x<dw;x++){
    const pos=(y*dw+x)*3;
    for(const [i,k] of fx[x]) for(let j=0;j<3;j++)tmp[pos+j]+=src[(y*w+i)*4+j]*k;
  }
  for(let y=0;y<dh;y++)for(let x=0;x<dw;x++){
    const pos=((y+dy)*size+x+dx)*3;
    for(const [i,k] of fy[y])for(let j=0;j<3;j++)dest[pos+j]+=tmp[(i*dw+x)*3+j]*k;
  }
  return dest;
}
