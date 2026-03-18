const sortingCanvas = document.getElementById('sortingCanvas');
const sctx = sortingCanvas.getContext('2d');
const arrSizeInput = document.getElementById('arrSize');
// sorting speed control removed; use fixed animation delay
const sortAlgSelect = document.getElementById('sortAlg');
const shuffleBtn = document.getElementById('shuffleBtn');
const sortRunBtn = document.getElementById('sortRunBtn');

let arr = [];
let animDelay = 30;

function resizeSortingCanvas(){
  sortingCanvas.width = Math.min(window.innerWidth-40, 1000);
  sortingCanvas.height = 400;
}
resizeSortingCanvas(); window.addEventListener('resize', resizeSortingCanvas);

function initArray(n){
  arr = Array.from({length:n}, (_,i)=>i+1);
  shuffleArray(arr);
  drawArray();
}

function shuffleArray(a){
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
}

function drawArray(highlights={}){
  const w = sortingCanvas.width, h = sortingCanvas.height;
  // dark background for canvas
  sctx.fillStyle = 'rgba(6,18,28,1)';
  sctx.fillRect(0,0,w,h);
  const N = arr.length; const barW = w / N;
  for(let i=0;i<N;i++){
    const val = arr[i];
    const x = i*barW; const barH = (val / N) * (h-20);
    const y = h - barH;
    // color gradient based on value
    const hue = 200 - Math.floor((val / N) * 120); // 200 -> 80
    const base = `hsl(${hue}deg 78% 55%)`;
    const defaultColor = base;
    sctx.fillStyle = highlights[i] || defaultColor;
    sctx.fillRect(x + 1, y, Math.max(1, barW-2), barH);
    // subtle top highlight
    sctx.fillStyle = 'rgba(255,255,255,0.02)';
    sctx.fillRect(x+1, y, Math.max(1, barW-2), 4);
  }
}

async function bubbleSort(){
  const N = arr.length;
  for(let i=0;i<N-1;i++){
    for(let j=0;j<N-1-i;j++){
      drawArray({[j]:'purple',[j+1]:'purple'});
      await sleep(animDelay);
      if(arr[j]>arr[j+1]){ [arr[j],arr[j+1]]=[arr[j+1],arr[j]]; drawArray({[j]:'red',[j+1]:'red'}); await sleep(animDelay);}    
    }
  }
  drawArray();
}

async function insertionSort(){
  for(let j=1;j<arr.length;j++){
    let key=arr[j]; let i=j-1;
    while(i>=0 && arr[i]>key){ arr[i+1]=arr[i]; i--; drawArray({[i+1]:'yellow'}); await sleep(animDelay); }
    arr[i+1]=key; drawArray(); await sleep(animDelay);
  }
}

async function selectionSort(){
  for(let i=0;i<arr.length-1;i++){
    let min=i; for(let j=i+1;j<arr.length;j++){ if(arr[j]<arr[min]) min=j; drawArray({[min]:'yellow',[j]:'purple'}); await sleep(animDelay);} if(min!==i){ [arr[i],arr[min]]=[arr[min],arr[i]]; drawArray({[i]:'lime',[min]:'lime'}); await sleep(animDelay);} }
}

async function quickSortWrapper(){ await quickSort(0,arr.length-1); drawArray(); }
async function quickSort(lo,hi){ if(lo<hi){ const p = await partition(lo,hi); await quickSort(lo,p-1); await quickSort(p+1,hi);} }
async function partition(lo,hi){ let pivot=arr[lo]; let i=lo+1; let j=hi; while(true){ while(i<=hi && arr[i]<=pivot){ i++; drawArray({[i]:'purple'}); await sleep(animDelay);} while(arr[j]>pivot){ j--; } if(i<j){ [arr[i],arr[j]]=[arr[j],arr[i]]; drawArray({[i]:'red',[j]:'red'}); await sleep(animDelay);} else break; } [arr[lo],arr[j]]=[arr[j],arr[lo]]; return j; }

async function mergeSortWrapper(){ await mergeSort(0,arr.length-1); drawArray(); }
async function mergeSort(l,r){ if(l>=r) return; const m=Math.floor((l+r)/2); await mergeSort(l,m); await mergeSort(m+1,r); const temp=[]; let i=l,j=m+1; while(i<=m && j<=r){ if(arr[i]<=arr[j]) temp.push(arr[i++]); else temp.push(arr[j++]); }
  while(i<=m) temp.push(arr[i++]); while(j<=r) temp.push(arr[j++]); for(let k=0;k<temp.length;k++){ arr[l+k]=temp[k]; drawArray({[l+k]:'lime'}); await sleep(animDelay);} }

function sleep(ms){ return new Promise(res=>setTimeout(res,ms)); }

arrSizeInput.addEventListener('input', ()=>{ initArray(Number(arrSizeInput.value)); });
shuffleBtn.addEventListener('click', ()=>{ initArray(Number(arrSizeInput.value)); });
sortRunBtn.addEventListener('click', async ()=>{ const alg = sortAlgSelect.value; if(alg==='bubble') await bubbleSort(); else if(alg==='insertion') await insertionSort(); else if(alg==='selection') await selectionSort(); else if(alg==='merge') await mergeSortWrapper(); else if(alg==='quick') await quickSortWrapper(); });

// initialize
initArray(Number(arrSizeInput.value));
