"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Each surface shares the same polar cross-section, including the two cut faces.
const cut = 1.12;
function surface(angle: number, radius: number, depth: number) {
  const y = radius * Math.sin(angle);
  const x = radius * Math.cos(angle);
  return [x * (.88 + .12 * y) + .21 * y * y - .12 * y, y * 1.14, depth * .75];
}

function geometry(start: number, end: number, flesh = false) {
  const points: number[] = [], colors: number[] = [], indices: number[] = [];
  const rows = 76, cols = 128;
  const green = new THREE.Color("#88923b"), gold = new THREE.Color("#edaa28");
  const blush = new THREE.Color("#cf6c36"), pulp = new THREE.Color("#ffad13");
  for (let i=0; i<=rows; i++) {
    const t=i/rows, polar=start+(end-start)*t;
    const radius=flesh ? Math.sin(cut)*t : Math.sin(polar);
    const z=flesh ? Math.cos(cut) : Math.cos(polar);
    for (let j=0; j<=cols; j++) {
      const angle=j/cols*Math.PI*2;
      const [x,y,d]=surface(angle,radius,z);
      points.push(x,y,d);
      const grain=Math.abs(Math.sin(x*781.3+y*951.7+d*423.7)*32758.77)%1;
      const c=flesh ? pulp.clone() : gold.clone().lerp(green,THREE.MathUtils.clamp(.13+.38*y+.24*x+.12*Math.sin(angle*3),0,.85))
        .lerp(blush,THREE.MathUtils.clamp(.28*y-.38*x-.05,0,.6));
      c.multiplyScalar(flesh ? .96+.06*grain : .94+.11*grain-(grain>.987?.23:0));
      colors.push(c.r,c.g,c.b);
      if(i<rows && j<cols){
        const a=i*(cols+1)+j,b=a+cols+1;
        indices.push(a,b,a+1,b,b+1,a+1);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices); geo.computeVertexNormals();
  return geo;
}

function Fruit({progress,turn}:{progress:number;turn:number}) {
  const parts=useMemo(()=>[geometry(cut,Math.PI),geometry(0,cut),geometry(0,0,true)],[]);
  const invalidate=useThree(state=>state.invalidate);
  useEffect(()=>{invalidate()},[invalidate,progress,turn]);
  useEffect(()=>()=>parts.forEach(g=>g.dispose()),[parts]);
  const material=<meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={.66}/>;
  const open=THREE.MathUtils.smoothstep(progress,.33,.92);
  return <group scale={.94} rotation={[.04,-.52+turn+progress*.88,-.28]} position={[-open*.24,-.12,0]}>
    <mesh geometry={parts[0]}>{material}</mesh>
    <mesh geometry={parts[2]}><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={.48}/></mesh>
    <group position={[open*1.08,-open*.23,open*.45]} rotation={[open*.18,-open*1.85,open*.12]}>
      <mesh geometry={parts[1]}>{material}</mesh>
      <mesh geometry={parts[2]}><meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={.48}/></mesh>
    </group>
    <mesh position={[.08,1.18,-.02]} rotation={[0,0,-.26]}><cylinderGeometry args={[.025,.045,.22,12]}/><meshStandardMaterial color="#725733"/></mesh>
    <mesh position={[.35,1.15,0]} rotation={[.35,.25,-.36]} scale={[.34,.087,.036]}><sphereGeometry args={[1,32,12]}/><meshStandardMaterial color="#546c34" roughness={.55}/></mesh>
  </group>;
}

export default function MangoModel({progress,turn,onReady}:{progress:number;turn:number;onReady:()=>void}){
  return <Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[0,0,5],fov:37}} onCreated={onReady}>
    <hemisphereLight args={["#fff9e4","#a67b4b",1.7]}/>
    <directionalLight position={[-3,4,4]} intensity={2.5} color="#fff1d4"/>
    <directionalLight position={[2,1,-2]} intensity={2} color="#ffdd8e"/>
    <Fruit progress={progress} turn={turn}/>
  </Canvas>;
}
