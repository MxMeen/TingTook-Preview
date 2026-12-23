const V2=(()=>{ let meta,model;
function validThreshold(value){return Number.isFinite(value)&&value>=0&&value<=1}

function shrink(file,max){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const sc=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext("2d").drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(img.src);res(c)};img.onerror=()=>rej(new Error("เปิดรูปนี้ไม่ได้ ลองรูปอื่น หรือถ่ายใหม่"));img.src=URL.createObjectURL(file)})}

function predict(canvas){
  const size=meta.imageSize;
  return tf.tidy(()=>{
    const pixels=tf.browser.fromPixels(canvas,3).toFloat();
    const resized=tf.image.resizeBilinear(pixels,[size,size],false,true);
    const input=resized.div(127.5).sub(1).expandDims(0);
    return model.predict(input).dataSync();
  });
}
function classify(scores,config){
  if(scores.length!==config.classIds.length||!scores.every(validThreshold))throw new Error("โมเดลคืนคะแนนไม่ถูกต้อง");
  const indices=config.hazardousClassIds.map(id=>config.classIds.indexOf(id));
  const p=indices.reduce((sum,i)=>sum+scores[i],0);
  if(p<config.hazardThreshold)return {z:"safe",p,categoryId:null};
  const best=indices.reduce((a,b)=>scores[b]>scores[a]?b:a);
  const categoryId=config.classIds[best];
  const threshold=config.categoryThresholds[categoryId];
  return validThreshold(threshold)&&scores[best]>=threshold
    ?{z:"haz",p,categoryId}:{z:"unsure",p,categoryId:null};
}


return async file=>{if(!model){meta=await (await fetch("./metadata.json")).json();model=await tf.loadLayersModel("./model.json")} const canvas=await shrink(file,512);const scores=Array.from(predict(canvas));return {...classify(scores,meta),scores,cut:meta.hazardThreshold}}})();
