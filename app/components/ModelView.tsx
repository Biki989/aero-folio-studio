"use client";
import { createElement, useEffect, useRef, useState } from "react";
import Script from "next/script";
import Image from "next/image";

export default function ModelView({ name, label }: {name:string;label:string}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const initialOrbit = "23deg 78deg auto";
  const poster = `/work/${name}.webp`;
  useEffect(() => {
    const model = ref.current?.querySelector("model-viewer");
    if (!model) return;
    const fail = () => setFailed(true);
    const ready = () => setLoaded(true);
    model.addEventListener("error",fail);
    model.addEventListener("load",ready);
    return () => {model.removeEventListener("error",fail);model.removeEventListener("load",ready);};
  },[]);
  function turn(degrees:number) {
    const model = ref.current?.querySelector("model-viewer") as (HTMLElement & { getCameraOrbit:()=>{theta:number;phi:number;radius:number};cameraOrbit:string }) | null;
    if (!model?.getCameraOrbit) return;
    const {theta,phi,radius}=model.getCameraOrbit();
    model.cameraOrbit = degrees===0 ? initialOrbit : (theta+degrees*Math.PI/180)+"rad "+phi+"rad "+radius+"m";
  }
  return <div ref={ref} className="model-inspector">
    <Script src="/viewer/model-viewer.min.js" type="module" strategy="afterInteractive" onError={()=>setFailed(true)}/>
    {failed ? <Image src={poster} alt={label} fill style={{objectFit:"contain"}}/> : createElement("model-viewer",{
      src:"/work/"+name+".glb",alt:label,loading:"eager","camera-controls":"","touch-action":"pan-y","camera-orbit":initialOrbit,
      "shadow-intensity":".65","interaction-prompt":"none",exposure:"1.05",poster:poster,
    })}
    {loaded && !failed && <div className="model-tools"><button aria-label="Rotate left" onClick={()=>turn(-25)}>↶</button><span>Drag to rotate</span><button aria-label="Rotate right" onClick={()=>turn(25)}>↷</button><button onClick={()=>turn(0)}>Reset</button></div>}
  </div>;
}
