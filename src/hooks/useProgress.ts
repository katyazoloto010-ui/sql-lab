import {useEffect,useState} from 'react';
import type {Progress} from '../types';
export const initial:Progress={topics:[],solved:[],attempts:{},drafts:{},variant:1,dark:false};
export function load():Progress{try{const p=JSON.parse(localStorage.getItem('sql-lab-v1')||'null');if(!p||!Array.isArray(p.topics)||!Array.isArray(p.solved))return initial;return {...initial,...p,variant:p.variant>=1&&p.variant<=6?p.variant:1};}catch{return initial;}}
export function useProgress(){const [progress,setProgress]=useState<Progress>(load);const [storageError,setStorageError]=useState(false);useEffect(()=>{try{localStorage.setItem('sql-lab-v1',JSON.stringify(progress));setStorageError(false);}catch{setStorageError(true);}},[progress]);return {progress,setProgress,storageError};}
