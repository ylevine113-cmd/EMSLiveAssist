import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2';
env.allowLocalModels=false;
env.backends.onnx.wasm.numThreads=1;
let engine;
self.onmessage=async({data})=>{
 try{
 if(data.init){
 engine=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{device:'wasm',dtype:'q8',progress_callback:e=>{if(e.status==='progress')postMessage({progress:(e.file||'model')+' '+Math.round(e.progress||0)+'%'})}});
 postMessage({ready:true});return
 }
 const result=await engine(data.samples,{task:'transcribe'});
 postMessage({text:result.text||'',generation:data.generation})
 }catch(e){postMessage({error:engine?'transcription':'model download or initialization'})}
};
