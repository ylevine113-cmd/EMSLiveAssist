import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2';
env.allowLocalModels=false;
env.useBrowserCache=true;
env.backends.onnx.wasm.numThreads=1;
const model='onnx-community/whisper-tiny';
let engine;
async function load(last){
 let latest;
 try{
  const r=await fetch('https://huggingface.co/api/models/'+model,{cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(r.ok)latest=await r.json()
 }catch{}
 const valid=m=>m&&/^[a-f0-9]{40}$/.test(m.sha);
 const versions=[latest,last].filter(valid);
 if(!versions.length)versions.push({sha:'main'});
 for(const m of versions){
 try{
 engine=await pipeline('automatic-speech-recognition',model,{revision:m.sha,device:'wasm',dtype:'q8',progress_callback:e=>{if(e.status==='progress')postMessage({progress:(e.file||'model')+' '+Math.round(e.progress||0)+'%'})}});
 postMessage({ready:true,version:{sha:m.sha,lastModified:m.lastModified},current:m===latest});return
 }catch{}
 }
 throw Error('model')
}
self.onmessage=async({data})=>{
 try{
 if(data.init)return await load(data.last);
 const result=await engine(data.samples,{task:'transcribe'});
 postMessage({text:result.text||'',generation:data.generation})
 }catch(e){postMessage({error:engine?'transcription':'model download or initialization'})}
};
