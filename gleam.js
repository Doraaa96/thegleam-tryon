/* The Gleam · shared 3D parts library
   Used by the design page (index.html) and the live try-on (tryon.html).
   Everything a product is made of lives here, so a charm or product added to
   catalog.json shows up on both pages. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
export {THREE};

/* ---------- catalog (defaults; catalog.json is merged on top) ---------- */
export const PALETTES={
  rainbow:{label:'Rainbow',colors:['#e8433a','#f39a1e','#f4cf2e','#3aa65a','#2f7fd8','#8b5cd6']},
  pastel:{label:'Pastel',colors:['#f4a3c2','#b9a2ea','#ffffff','#f7c8dc','#a8c8f0']},
  classic:{label:'Red & white',colors:['#d93a35','#ffffff']},
  ocean:{label:'Ocean',colors:['#2f6fd0','#ffffff','#1c3d7a','#7fb6f0']},
  berry:{label:'Berry',colors:['#c2336b','#7c3aa8','#f08bb0']}
};
/* the 1 cm gingham ribbons the beads are threaded on */
export const RIBBONS={
  yellow:{label:'Yellow',color:'#f2c21f'},red:{label:'Red',color:'#c21d2e'},rose:{label:'Rose',color:'#d7868f'},
  pink:{label:'Pink',color:'#ef659c'},purple:{label:'Purple',color:'#5f52b8'},mint:{label:'Mint',color:'#3db37c'},
  blue:{label:'Blue',color:'#2584d6'},navy:{label:'Navy',color:'#1c2852'},black:{label:'Black',color:'#151515'}
};
export const RIBBON_WIDTH=0.625; // 1 cm in charm units (1 unit ≈ 1.6 cm)
export const RIBBON_HOLE=0.15;   // bead holes are tiny (~2.5 mm): the ribbon is squeezed into a bunch inside
export const COLORS={yellow:'#f2c230',pink:'#f29bbd',lilac:'#b9a2ea',sky:'#7fc0ec',white:'#f4f4f4',green:'#3aa65a',red:'#d9363a',navy:'#20356e',black:'#222222',blue:'#3c6fd1'};
export const CHARMS={
  smiley:{label:'Smiley coin',shape:'smiley'},
  flower:{label:'Flower',shape:'flower'},
  heart:{label:'Heart',shape:'heart'},
  star:{label:'Star',shape:'star'},
  checker:{label:'Checker cube',shape:'checker'},
  pearl:{label:'Pearl',shape:'pearl'}
};
/* slots: where customers can add charms. hang products: above / below the name. bracelet: left / right dangles. */
export const PRODUCTS={
  bracelet:{label:'Name bracelet',mode:'wrist',price:15,slots:{left:{label:'Left dangle',max:1},right:{label:'Right dangle',max:1}}},
  bagcharm:{label:'Bag charm',mode:'hang',price:18,ring:true,ribbon:true,
    parts:['clipring','tag','ribbon','charms:top','letters','charms:bottom'],cord:'ribbon',spacers:true,
    slots:{top:{label:'Above the name',max:3},bottom:{label:'Below the name',max:3}}},
  keychain:{label:'Keychain',mode:'hang',price:14,ribbon:true,ring:true,ringLabel:'Clasp',spacers:true,
    parts:['clasp','tag','charms:top','letters','charms:bottom'],cord:'ribbon',
    slots:{top:{label:'Above the name',max:3},bottom:{label:'Below the name',max:3}}}
};
export const SPACERS={none:{label:'None'},pastel:{label:'Pastel discs'},silver:{label:'Silver'},pearl:{label:'Pearls'}};
export const PRICING={currency:'RM',letter:1.2,charm:3};
export const SHOP={name:'The Gleam',instagram:'thegleam_bitsbybeads',whatsapp:''};
export async function loadCatalog(url='catalog.json'){
  try{const r=await fetch(url,{cache:'no-store'});if(!r.ok)return false;const j=await r.json();
    Object.assign(CHARMS,j.charms||{});Object.assign(COLORS,j.colors||{});Object.assign(RIBBONS,j.ribbons||{});Object.assign(PRICING,j.pricing||{});Object.assign(SHOP,j.shop||{});
    for(const [k,v] of Object.entries(j.palettes||{}))PALETTES[k]=Array.isArray(v)?{label:k,colors:v}:v;
    for(const [k,v] of Object.entries(j.products||{}))PRODUCTS[k]=Object.assign({},PRODUCTS[k]||{},v);
    return true}catch(e){return false}}

/* ---------- a design, read from / written to a link ---------- */
const list=s=>(s||'').split(',').map(x=>x.trim()).filter(x=>x&&x!=='none');
export function readDesign(search=location.search){
  const q=new URLSearchParams(search);
  const has=k=>q.has(k);
  return {
    product:q.get('product')||'bracelet',
    name:(q.get('name')||'JASMINE').toUpperCase().replace(/[^A-Z]/g,'').slice(0,10)||'NAME',
    palette:q.get('palette')||'rainbow',
    top:has('top')?list(q.get('top')):['smiley'], bottom:has('bottom')?list(q.get('bottom')):['heart'],
    left:has('left')?list(q.get('left')):['smiley'], right:has('right')?list(q.get('right')):['heart'],
    ring:q.get('ring')||'yellow', ribbon:q.get('ribbon')||'pink', spacer:q.get('spacer')||'none'
  };
}
export function designQuery(d){
  const P=PRODUCTS[d.product]||{},q=new URLSearchParams({product:d.product,name:d.name,palette:d.palette});
  for(const s of Object.keys(P.slots||{}))q.set(s,(d[s]||[]).join(',')||'none');
  if(P.ring)q.set('ring',d.ring);if(P.ribbon)q.set('ribbon',d.ribbon);if(P.spacers&&d.spacer&&d.spacer!=='none')q.set('spacer',d.spacer);
  return '?'+q.toString();
}
export function priceOf(d){
  const P=PRODUCTS[d.product]||{},rows=[[P.label||d.product,P.price||0]];
  rows.push([`Letters × ${d.name.length}`,d.name.length*PRICING.letter]);
  for(const s of Object.keys(P.slots||{}))for(const id of d[s]||[]){const c=CHARMS[id];if(c)rows.push([c.label,c.price!=null?c.price:PRICING.charm])}
  return {rows,total:rows.reduce((a,r)=>a+r[1],0)};
}
export const palette=id=>(PALETTES[id]||PALETTES.rainbow).colors;
export const colorOf=v=>COLORS[v]||v;
export const ribbonColor=v=>(RIBBONS[v]&&RIBBONS[v].color)||COLORS[v]||v;

/* ---------- 3D parts ---------- */
const mat=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(c),roughness:0.35,metalness:0,envMapIntensity:0.8},o||{}));
const metal=()=>mat('#d9dce2',{metalness:0.9,roughness:0.2});
const plastic=c=>new THREE.MeshPhysicalMaterial({color:new THREE.Color(c),roughness:0.38,clearcoat:0.7,clearcoatRoughness:0.25,envMapIntensity:0.8});
const shade=(hex,f)=>'#'+new THREE.Color(hex).multiplyScalar(f).getHexString();
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}

const GLYPHS={"upm":1000,"g":{"A":{"w":711,"d":"M 690 118 Q 705 88 706 67 Q 707 46 693 30 Q 679 14 648 -2 Q 600 -25 574 -16 Q 548 -8 525 41 L 479 136 L 233 136 L 187 40 Q 163 -7 137 -16 Q 111 -24 64 -1 Q 33 14 18 30 Q 4 46 5 67 Q 6 88 21 118 L 272 638 Q 284 662 308 676 Q 331 691 356 691 Q 374 691 390 684 Q 405 678 418 666 Q 431 654 439 637 Z M 402 292 L 355 389 L 308 292 Z"},"B":{"w":609,"d":"M 121 -8 Q 76 -8 57 6 Q 38 19 34 40 Q 30 62 30 85 L 30 601 Q 30 623 34 644 Q 38 665 57 678 Q 76 692 122 692 L 356 692 Q 417 692 465 662 Q 513 633 541 584 Q 569 535 569 478 Q 569 459 566 440 Q 562 420 554 402 Q 547 383 536 366 Q 553 345 565 320 Q 577 296 583 270 Q 589 245 589 219 Q 588 171 570 130 Q 553 88 522 58 Q 491 27 451 10 Q 411 -8 366 -8 Z M 213 175 L 356 175 Q 363 175 375 178 Q 387 180 396 192 Q 406 203 406 230 Q 406 244 404 254 Q 401 263 396 268 Q 391 274 384 276 Q 378 279 370 280 Q 361 281 351 281 L 338 281 Q 298 281 281 298 Q 264 315 264 358 Q 264 399 282 416 Q 301 432 343 432 L 355 432 Q 363 432 369 433 Q 375 434 378 438 Q 382 442 384 450 Q 386 457 386 470 Q 386 493 376 501 Q 365 509 334 509 L 213 509 Z"},"C":{"w":631,"d":"M 376 -19 Q 337 -19 289 -6 Q 241 6 192 33 Q 144 60 104 103 Q 63 146 38 206 Q 14 266 14 345 Q 14 421 38 479 Q 63 537 103 579 Q 143 621 192 647 Q 240 673 289 686 Q 338 698 379 698 Q 430 698 469 686 Q 508 673 532 660 Q 557 646 563 642 Q 583 629 600 614 Q 618 598 618 572 Q 618 559 612 545 Q 607 531 596 516 Q 576 488 558 475 Q 541 462 524 462 Q 511 462 499 468 Q 487 474 470 485 Q 463 490 452 496 Q 441 503 422 508 Q 403 514 372 514 Q 346 514 316 504 Q 285 495 258 474 Q 231 454 214 420 Q 197 387 197 340 Q 197 292 214 259 Q 232 226 259 206 Q 286 185 316 176 Q 347 166 372 166 Q 398 166 416 170 Q 434 175 448 183 Q 463 191 475 199 Q 486 207 499 213 Q 512 219 525 219 Q 542 219 559 205 Q 576 191 595 162 Q 606 145 612 130 Q 617 116 617 104 Q 617 79 600 64 Q 582 49 562 37 Q 555 33 532 19 Q 509 5 470 -7 Q 431 -19 376 -19 Z"},"D":{"w":655,"d":"M 119 -8 Q 76 -8 57 5 Q 38 18 33 39 Q 28 60 28 84 L 28 601 Q 28 623 32 644 Q 36 665 55 678 Q 74 692 120 691 L 292 691 Q 363 691 426 664 Q 489 637 538 590 Q 586 542 614 479 Q 641 416 641 345 Q 641 272 614 208 Q 586 144 538 96 Q 489 47 426 20 Q 362 -8 289 -8 Z M 211 175 L 292 175 Q 337 175 375 198 Q 413 220 436 258 Q 458 295 458 341 Q 458 387 436 425 Q 413 463 375 486 Q 337 508 291 508 L 211 508 Z"},"E":{"w":603,"d":"M 129 -9 Q 84 -9 65 4 Q 46 18 42 40 Q 38 61 38 83 L 38 600 Q 38 652 58 672 Q 79 691 132 691 L 498 691 Q 521 691 542 687 Q 562 683 576 664 Q 589 645 589 599 Q 589 554 576 535 Q 562 516 541 512 Q 520 508 497 508 L 221 508 L 221 419 L 406 419 Q 429 419 447 416 Q 465 412 476 396 Q 487 380 487 340 Q 487 302 476 286 Q 465 269 446 266 Q 427 263 404 263 L 221 263 L 221 174 L 498 174 Q 521 174 542 170 Q 562 166 576 147 Q 589 128 589 82 Q 589 37 576 18 Q 562 -1 541 -5 Q 520 -9 497 -9 Z"},"F":{"w":613,"d":"M 129 -9 Q 84 -9 65 4 Q 46 18 42 40 Q 38 61 38 83 L 38 600 Q 38 652 58 672 Q 79 691 132 691 L 498 691 Q 521 691 542 687 Q 562 683 575 664 Q 588 645 588 599 Q 588 554 574 535 Q 561 516 540 512 Q 519 508 496 508 L 221 508 L 221 419 L 405 419 Q 428 419 446 416 Q 465 412 476 396 Q 486 379 486 339 Q 486 301 475 285 Q 464 269 446 266 Q 427 263 404 263 L 221 263 L 221 82 Q 221 60 217 39 Q 213 18 194 4 Q 175 -9 129 -9 Z"},"G":{"w":719,"d":"M 387 -19 Q 315 -19 252 10 Q 188 39 139 90 Q 90 141 62 208 Q 35 275 35 351 Q 35 424 63 488 Q 91 551 140 600 Q 190 648 255 676 Q 320 703 394 703 Q 426 703 463 697 Q 500 691 536 678 Q 571 666 597 648 Q 618 634 636 618 Q 653 602 653 578 Q 653 566 647 552 Q 641 538 630 522 Q 611 494 592 482 Q 573 469 556 469 Q 545 469 534 474 Q 522 480 502 492 Q 496 496 479 502 Q 462 509 438 514 Q 415 520 389 520 Q 342 520 303 498 Q 264 475 241 436 Q 218 397 218 349 Q 218 300 242 258 Q 266 217 306 192 Q 345 166 391 166 Q 409 166 426 167 Q 444 168 461 171 Q 478 174 491 179 L 491 265 L 417 265 Q 399 265 383 268 Q 367 272 357 288 Q 347 304 347 343 Q 347 382 358 398 Q 369 414 386 417 Q 403 420 420 420 L 595 420 Q 635 419 651 406 Q 667 392 670 373 Q 674 354 674 333 L 674 128 Q 674 100 650 70 Q 626 41 585 20 Q 560 7 529 -2 Q 498 -10 462 -14 Q 427 -19 387 -19 Z"},"H":{"w":650,"d":"M 530 -8 Q 485 -8 466 6 Q 447 19 443 40 Q 439 62 439 84 L 439 263 L 211 263 L 211 83 Q 211 61 207 40 Q 203 19 184 6 Q 165 -8 119 -8 Q 74 -8 55 6 Q 36 19 32 40 Q 28 62 28 84 L 28 600 Q 28 622 32 643 Q 36 664 55 678 Q 74 691 120 691 Q 166 691 184 678 Q 203 664 207 643 Q 211 622 211 599 L 211 419 L 439 419 L 439 600 Q 439 622 443 643 Q 447 664 466 678 Q 485 691 531 691 Q 577 691 596 678 Q 614 664 618 643 Q 622 622 622 599 L 622 83 Q 622 61 618 40 Q 614 19 595 6 Q 576 -8 530 -8 Z"},"I":{"w":239,"d":"M 119 -9 Q 74 -9 55 4 Q 36 18 32 40 Q 28 61 28 83 L 28 600 Q 28 622 32 643 Q 36 664 55 678 Q 74 691 120 691 Q 166 691 184 678 Q 203 664 207 643 Q 211 622 211 599 L 211 82 Q 211 60 207 39 Q 203 18 184 4 Q 165 -9 119 -9 Z"},"J":{"w":531,"d":"M 232 -19 Q 190 -19 156 -7 Q 122 5 98 21 Q 75 37 63 49 L 50 61 Q 37 75 26 90 Q 15 104 15 123 Q 15 139 24 156 Q 32 172 50 191 Q 67 209 83 218 Q 99 227 115 227 Q 135 227 152 215 Q 168 203 181 189 Q 185 186 192 180 Q 199 175 210 170 Q 221 166 237 166 Q 253 166 266 172 Q 280 177 290 188 Q 299 198 304 212 Q 309 227 309 245 L 309 592 Q 309 615 314 638 Q 318 661 338 676 Q 357 691 403 691 Q 447 691 466 677 Q 484 663 488 642 Q 493 620 493 598 L 493 238 Q 493 185 473 138 Q 453 92 417 56 Q 381 21 334 1 Q 286 -19 232 -19 Z"},"K":{"w":597,"d":"M 131 -9 Q 86 -9 67 4 Q 48 18 44 40 Q 40 61 40 83 L 40 600 Q 40 622 44 643 Q 48 664 67 678 Q 86 691 132 691 Q 178 691 196 678 Q 215 664 219 643 Q 223 622 223 599 L 223 461 L 397 660 Q 420 685 440 695 Q 460 705 481 699 Q 502 693 527 669 Q 568 632 569 604 Q 570 576 536 540 L 340 340 L 537 143 Q 574 106 572 76 Q 569 47 528 13 Q 498 -11 477 -17 Q 456 -23 438 -12 Q 420 -2 398 24 L 223 223 L 223 82 Q 223 60 219 39 Q 215 18 196 4 Q 177 -9 131 -9 Z"},"L":{"w":569,"d":"M 141 -9 Q 96 -9 77 4 Q 58 18 54 40 Q 50 61 50 83 L 50 600 Q 50 622 54 643 Q 58 664 77 678 Q 96 691 142 691 Q 188 691 206 678 Q 225 664 229 643 Q 233 622 233 599 L 233 147 L 477 147 Q 496 147 514 144 Q 531 141 542 124 Q 554 108 554 69 Q 554 31 542 14 Q 530 -2 512 -6 Q 495 -9 476 -9 Z"},"M":{"w":809,"d":"M 118 -8 Q 74 -8 55 5 Q 36 18 32 39 Q 28 60 28 84 L 28 600 Q 28 622 32 642 Q 36 663 55 676 Q 74 690 120 690 Q 151 690 166 686 Q 180 682 186 676 Q 193 670 200 662 L 404 400 L 607 661 Q 617 672 626 678 Q 634 684 648 687 Q 663 690 690 690 Q 735 690 754 676 Q 773 663 777 642 Q 781 621 781 598 L 781 82 Q 781 60 777 39 Q 773 18 754 5 Q 735 -8 689 -8 Q 644 -8 625 6 Q 606 19 602 40 Q 598 62 598 84 L 598 368 L 481 209 L 469 194 Q 461 184 446 176 Q 431 168 404 168 Q 377 168 362 176 Q 346 184 338 194 Q 330 203 326 209 L 210 367 L 210 82 Q 210 60 206 39 Q 202 18 183 5 Q 164 -8 118 -8 Z"},"N":{"w":670,"d":"M 118 -9 Q 74 -9 55 4 Q 36 18 32 39 Q 28 60 28 83 L 28 602 Q 28 624 32 644 Q 36 664 56 677 Q 75 690 120 690 Q 164 690 180 679 Q 196 668 209 651 L 459 315 L 459 602 Q 459 624 464 644 Q 468 664 487 677 Q 506 690 551 690 Q 597 690 616 676 Q 634 663 638 642 Q 642 621 642 598 L 642 82 Q 642 60 638 39 Q 634 18 615 4 Q 596 -9 550 -9 Q 516 -9 498 -4 Q 481 2 469 18 L 210 360 L 210 82 Q 210 60 206 39 Q 202 18 183 4 Q 164 -9 118 -9 Z"},"O":{"w":721,"d":"M 365 -20 Q 292 -20 228 8 Q 165 35 117 84 Q 69 133 42 198 Q 14 262 14 335 Q 14 411 40 477 Q 67 543 114 593 Q 161 643 224 671 Q 286 699 357 699 Q 430 699 494 672 Q 557 644 605 595 Q 653 546 680 480 Q 707 415 707 339 Q 707 265 680 200 Q 654 135 606 86 Q 559 36 498 8 Q 436 -20 365 -20 Z M 360 163 Q 394 163 424 176 Q 454 190 476 214 Q 499 237 512 270 Q 524 302 524 339 Q 524 376 511 408 Q 498 440 476 464 Q 453 489 424 502 Q 394 516 361 516 Q 327 516 298 502 Q 268 489 246 464 Q 223 440 210 408 Q 197 376 197 339 Q 197 303 210 271 Q 223 239 246 214 Q 268 190 298 176 Q 327 163 360 163 Z"},"P":{"w":595,"d":"M 126 -8 Q 81 -8 62 6 Q 43 19 39 40 Q 35 62 35 84 L 35 600 Q 35 622 39 643 Q 43 664 62 678 Q 81 691 127 691 L 326 691 Q 364 691 408 676 Q 452 660 492 628 Q 531 596 556 548 Q 581 500 581 434 Q 581 369 556 321 Q 531 273 492 242 Q 452 210 408 194 Q 364 179 325 179 L 218 179 L 218 83 Q 218 61 214 40 Q 210 19 191 6 Q 172 -8 126 -8 Z M 218 362 L 326 362 Q 339 362 356 368 Q 373 375 386 391 Q 399 407 399 435 Q 399 456 389 472 Q 379 489 362 498 Q 346 508 325 508 L 218 508 Z"},"Q":{"w":782,"d":"M 719 158 Q 762 130 767 102 Q 772 75 741 31 Q 719 0 701 -11 Q 683 -22 662 -16 Q 642 -10 614 8 L 558 44 Q 517 14 468 -3 Q 419 -20 365 -20 Q 292 -20 228 8 Q 165 35 117 84 Q 69 133 42 198 Q 14 262 14 335 Q 14 411 40 477 Q 67 543 114 593 Q 161 643 224 671 Q 286 699 357 699 Q 430 699 494 672 Q 557 644 605 595 Q 653 546 680 480 Q 707 415 707 339 Q 707 299 698 261 Q 690 223 674 188 Z M 360 163 Q 394 163 424 176 Q 454 190 476 214 Q 499 237 512 270 Q 524 302 524 339 Q 524 376 511 408 Q 498 440 476 464 Q 453 489 424 502 Q 394 516 361 516 Q 327 516 297 502 Q 267 489 244 464 Q 222 440 210 408 Q 197 376 197 339 Q 197 302 210 270 Q 223 238 246 214 Q 268 190 298 176 Q 327 163 360 163 Z"},"R":{"w":604,"d":"M 126 -8 Q 81 -8 62 6 Q 43 19 39 40 Q 35 62 35 84 L 35 600 Q 35 622 39 643 Q 43 664 62 678 Q 81 691 127 691 L 328 691 Q 366 691 410 676 Q 454 660 493 628 Q 532 596 557 548 Q 582 500 582 434 Q 582 388 568 348 Q 555 308 529 276 Q 513 257 494 241 L 566 144 Q 586 115 592 95 Q 597 75 586 57 Q 575 39 545 16 Q 500 -18 474 -12 Q 448 -5 418 35 L 311 180 L 218 180 L 218 83 Q 218 61 214 40 Q 210 19 191 6 Q 172 -8 126 -8 Z M 218 362 L 328 362 Q 337 362 350 366 Q 362 369 373 378 Q 384 386 392 400 Q 399 414 399 435 Q 399 456 389 472 Q 379 489 362 498 Q 346 508 326 508 L 218 508 Z"},"S":{"w":542,"d":"M 271 -19 Q 210 -19 168 -4 Q 125 11 98 32 Q 71 52 57 69 Q 43 86 40 90 Q 20 115 16 135 Q 11 155 22 175 Q 32 195 57 219 Q 80 241 102 244 Q 124 246 146 234 Q 167 222 187 199 Q 211 172 228 162 Q 245 153 267 153 Q 294 153 311 160 Q 328 166 336 180 Q 344 193 344 214 Q 344 231 327 240 Q 310 250 282 257 Q 255 264 221 272 Q 187 281 154 295 Q 134 303 115 315 Q 96 327 80 342 Q 63 358 51 380 Q 39 401 32 428 Q 26 455 26 489 Q 26 550 56 598 Q 87 646 140 674 Q 194 702 262 702 Q 311 702 346 694 Q 381 686 404 675 Q 426 664 438 654 Q 450 645 453 642 Q 486 612 489 590 Q 492 569 465 529 Q 435 486 406 480 Q 377 475 339 499 Q 331 505 323 512 Q 315 520 302 526 Q 288 531 261 531 Q 251 531 241 528 Q 231 524 224 518 Q 217 513 212 505 Q 208 497 208 488 Q 208 467 224 456 Q 240 444 266 438 Q 293 432 325 426 Q 357 420 390 410 Q 417 401 442 387 Q 467 373 486 351 Q 505 329 516 296 Q 528 264 528 217 Q 528 152 503 106 Q 478 61 438 34 Q 399 6 354 -6 Q 310 -19 271 -19 Z"},"T":{"w":640,"d":"M 549 692 Q 568 692 585 689 Q 602 686 614 670 Q 625 654 625 615 Q 625 577 614 560 Q 602 544 584 541 Q 567 538 548 538 L 410 538 L 410 80 Q 410 58 406 38 Q 402 17 384 4 Q 365 -9 319 -9 Q 275 -9 256 4 Q 237 18 234 38 Q 230 59 230 81 L 230 538 L 91 538 Q 73 538 56 542 Q 38 545 26 561 Q 15 577 15 616 Q 15 654 26 670 Q 38 686 56 689 Q 74 692 92 692 Z"},"U":{"w":675,"d":"M 336 -20 Q 260 -20 202 10 Q 145 41 106 91 Q 67 141 48 201 Q 28 261 28 320 L 28 600 Q 28 623 32 644 Q 36 665 55 678 Q 74 692 120 692 Q 166 692 185 678 Q 204 665 208 644 Q 212 623 212 599 L 212 320 Q 212 287 223 251 Q 234 215 262 190 Q 289 164 339 164 Q 377 164 405 184 Q 433 203 448 238 Q 464 274 464 321 L 464 605 Q 464 627 468 646 Q 473 666 492 679 Q 511 692 556 692 Q 602 692 620 678 Q 639 664 643 643 Q 647 622 647 599 L 647 318 Q 647 258 627 198 Q 607 139 568 90 Q 528 40 470 10 Q 412 -20 336 -20 Z"},"V":{"w":728,"d":"M 366 -8 Q 333 -8 310 4 Q 287 17 276 42 L 39 563 Q 20 607 30 632 Q 39 658 85 680 Q 117 698 140 698 Q 162 699 178 684 Q 194 669 206 638 L 364 249 L 522 638 Q 535 669 551 684 Q 567 699 590 698 Q 613 697 643 680 Q 693 656 701 632 Q 709 607 689 563 L 452 42 Q 442 20 418 6 Q 395 -8 366 -8 Z"},"W":{"w":947,"d":"M 290 -8 Q 258 -8 240 5 Q 222 18 214 34 Q 206 49 204 54 L 24 570 Q 9 620 20 644 Q 30 669 82 686 Q 116 697 137 696 Q 158 695 172 679 Q 186 663 197 629 L 301 325 L 383 624 Q 386 634 394 650 Q 401 666 419 678 Q 437 691 471 691 Q 509 691 528 677 Q 546 663 553 647 Q 560 631 563 623 L 645 323 L 749 629 Q 760 662 774 678 Q 787 695 809 697 Q 831 699 865 687 Q 901 674 916 660 Q 931 645 932 624 Q 932 603 922 570 L 743 54 Q 741 48 734 33 Q 726 18 708 5 Q 690 -8 656 -8 Q 622 -8 603 8 Q 584 23 576 40 Q 568 56 567 59 L 473 367 L 379 60 Q 378 55 370 38 Q 362 22 344 7 Q 325 -8 290 -8 Z"},"X":{"w":689,"d":"M 641 16 Q 614 -8 594 -16 Q 573 -23 554 -14 Q 535 -4 512 22 L 345 206 L 177 22 Q 155 -4 136 -14 Q 116 -23 96 -16 Q 75 -8 48 16 Q 8 52 8 80 Q 9 107 43 144 L 222 341 L 42 538 Q 9 573 8 602 Q 8 631 47 667 Q 74 692 94 700 Q 115 707 134 698 Q 154 688 176 661 L 345 476 L 513 661 Q 536 688 555 698 Q 574 707 594 700 Q 615 692 642 667 Q 682 631 681 602 Q 680 573 647 538 L 467 341 L 646 144 Q 680 107 681 80 Q 682 52 641 16 Z"},"Y":{"w":638,"d":"M 584 676 Q 628 646 632 618 Q 636 591 610 553 L 411 255 L 411 80 Q 411 58 407 37 Q 403 16 384 2 Q 365 -11 319 -11 Q 273 -11 254 2 Q 235 16 231 38 Q 227 59 227 82 L 227 255 L 28 553 Q 0 592 6 620 Q 12 648 55 676 Q 86 697 108 700 Q 130 704 148 692 Q 166 679 183 651 L 316 437 L 455 651 Q 474 680 492 692 Q 509 704 531 700 Q 553 696 584 676 Z"},"Z":{"w":598,"d":"M 105 -11 Q 67 -11 40 16 Q 14 42 14 82 Q 14 96 17 108 Q 20 119 27 127 L 305 512 L 109 512 Q 87 512 65 516 Q 43 519 28 538 Q 14 556 14 600 Q 14 646 28 665 Q 41 684 62 688 Q 84 692 106 692 L 480 692 Q 518 692 544 665 Q 571 638 571 598 Q 571 584 568 572 Q 565 561 558 553 L 280 168 L 494 168 Q 516 168 536 164 Q 557 160 570 142 Q 584 123 584 80 Q 584 35 570 16 Q 557 -3 536 -7 Q 515 -11 492 -11 Z"}}};
const letterGeoCache={};
function letterGeo(ch){
  if(letterGeoCache[ch])return letterGeoCache[ch];
  const g=GLYPHS.g[ch],t=g.d.split(' '),sp=new THREE.ShapePath();let i=0;const n=()=>parseFloat(t[i++]);
  while(i<t.length){const c=t[i++];
    if(c==='M')sp.moveTo(n(),n());else if(c==='L')sp.lineTo(n(),n());
    else if(c==='Q'){const a=n(),b=n(),x=n(),y=n();sp.quadraticCurveTo(a,b,x,y)}
    else if(c==='C'){const a=n(),b=n(),c2=n(),d=n(),x=n(),y=n();sp.bezierCurveTo(a,b,c2,d,x,y)}}
  const geo=new THREE.ExtrudeGeometry(sp.toShapes(),{depth:260,bevelEnabled:true,bevelThickness:70,bevelSize:38,bevelSegments:5,curveSegments:8});
  geo.computeBoundingBox();const bb=geo.boundingBox,k=0.78/(bb.max.y-bb.min.y);
  geo.center();geo.scale(k,k,k);geo.computeVertexNormals();
  return letterGeoCache[ch]=geo;
}
function letterBead(ch,color){const g=new THREE.Group();g.add(new THREE.Mesh(letterGeo(ch),plastic(color)));g.userData.h=0.8;return g}
function extruded(shape,color,depth){const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.05,bevelSegments:5,curveSegments:24});g.center();return new THREE.Mesh(g,mat(color))}
function builtinCharm(shape){
  const grp=new THREE.Group();
  if(shape==='smiley'){const col='#f2c230',r=0.36,d=0.2;
    grp.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,48).rotateX(Math.PI/2),mat(col)));
    const tex=canvasTex(256,256,(g,w)=>{g.fillStyle=col;g.fillRect(0,0,w,w);g.strokeStyle=g.fillStyle=shade(col,0.72);g.lineWidth=14;g.lineCap='round';
      g.beginPath();g.arc(128,128,108,0,Math.PI*2);g.stroke();
      g.beginPath();g.ellipse(95,100,11,22,0,0,Math.PI*2);g.fill();g.beginPath();g.ellipse(161,100,11,22,0,0,Math.PI*2);g.fill();
      g.beginPath();g.arc(128,128,62,0.2*Math.PI,0.8*Math.PI);g.stroke()});
    [1,-1].forEach(sd=>{const f=new THREE.Mesh(new THREE.CircleGeometry(r,48),mat('#fff',{map:tex}));f.position.z=sd*(d/2+0.002);if(sd<0)f.rotation.y=Math.PI;grp.add(f)});
  }else if(shape==='flower'){const s=new THREE.Shape(),N=200;
    for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,rr=0.27+0.11*Math.pow(Math.abs(Math.cos(2.5*a)),0.6);i?s.lineTo(rr*Math.sin(a),rr*Math.cos(a)):s.moveTo(rr*Math.sin(a),rr*Math.cos(a))}
    grp.add(extruded(s,'#b9a2ea',0.16));
  }else if(shape==='heart'){const s=new THREE.Shape();s.moveTo(0,-0.32);
    s.bezierCurveTo(-0.08,-0.24,-0.4,-0.06,-0.4,0.12);s.bezierCurveTo(-0.4,0.3,-0.2,0.38,0,0.2);
    s.bezierCurveTo(0.2,0.38,0.4,0.3,0.4,0.12);s.bezierCurveTo(0.4,-0.06,0.08,-0.24,0,-0.32);
    grp.add(extruded(s,'#e9507f',0.2));
  }else if(shape==='star'){const s=new THREE.Shape();
    for(let i=0;i<=10;i++){const a=i/10*Math.PI*2,rr=i%2?0.17:0.4;i?s.lineTo(rr*Math.sin(a),rr*Math.cos(a)):s.moveTo(rr*Math.sin(a),rr*Math.cos(a))}
    grp.add(extruded(s,'#8fc7f2',0.18));
  }else if(shape==='checker'){const tex=canvasTex(128,128,g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#fff':'#2f8a4c';g.fillRect(x*32,y*32,32,32)}});
    grp.add(new THREE.Mesh(new RoundedBoxGeometry(0.46,0.46,0.46,4,0.07),mat('#fff',{map:tex,roughness:0.2})));
  }else{grp.add(new THREE.Mesh(new THREE.SphereGeometry(0.22,40,28),mat('#fbf6f2',{roughness:0.12,metalness:0.15})))}
  return grp;
}
/* scanned charms: a .glb is scaled to the catalog height and swapped in when it arrives */
const gltf=new GLTFLoader(),glbCache={};
function charm(id){
  const c=CHARMS[id];if(!c)return null;
  const grp=new THREE.Group();
  if(c.glb){
    const h=c.h||0.7;grp.userData.h=h;grp.userData.w=c.w||h;
    const ph=new THREE.Mesh(new THREE.SphereGeometry(h*0.35,16,12),mat('#ddd',{transparent:true,opacity:0.5}));grp.add(ph);
    (glbCache[c.glb]||(glbCache[c.glb]=new Promise((res,rej)=>gltf.load(c.glb,g=>res(g.scene),undefined,rej)))).then(src=>{
      const m=src.clone(true),box=new THREE.Box3().setFromObject(m),sz=box.getSize(new THREE.Vector3()),ctr=box.getCenter(new THREE.Vector3());
      const k=h/Math.max(sz.y,1e-6);m.position.copy(ctr).multiplyScalar(-k);m.scale.setScalar(k);
      grp.remove(ph);grp.add(m);
    }).catch(()=>{});
    grp.userData.ready=glbCache[c.glb].then(()=>grp,()=>grp);
    return grp;
  }
  grp.add(builtinCharm(c.shape));
  const sz=new THREE.Box3().setFromObject(grp).getSize(new THREE.Vector3());
  grp.userData.h=sz.y;grp.userData.w=sz.x;grp.userData.ready=Promise.resolve(grp);
  return grp;
}
function clipRing(color){const g=new THREE.Group(),r=0.5;
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r,0.085,24,72),mat(color,{roughness:0.2})));
  const gate=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.06,24).rotateX(Math.PI/2),mat(shade(color,0.9)));gate.position.set(r,0,0);g.add(gate);
  g.userData={h:1.0,ring:r};return g}
function splitRing(){const g=new THREE.Group(),r=0.48;
  [0,0.035].forEach(z=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,0.035,12,72),metal());m.position.z=z;g.add(m)});
  g.userData={h:1.0,ring:r};return g}
function chainLink(){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.TorusGeometry(0.11,0.03,10,28),metal());m.scale.set(0.75,1.25,1);m.rotation.y=Math.PI/2;g.add(m);g.userData.h=0.24;return g}
function ginghamTex(color){const t=canvasTex(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.globalAlpha=0.55;g.fillStyle=color;
  for(let i=0;i<4;i++){g.fillRect(i*16,0,8,64);g.fillRect(0,i*16,64,8)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1.4,5);return t}
const ribbonTexCache={};
export function ribbonTex(color){
  if(ribbonTexCache[color])return ribbonTexCache[color];
  const n=6,c=20,W=n*c,t=canvasTex(W,2*c,(g)=>{
    const base=new THREE.Color(color),half='#'+base.clone().lerp(new THREE.Color('#ffffff'),0.5).getHexString();
    for(let y=0;y<2;y++)for(let x=0;x<n;x++){g.fillStyle=(x%2&&y%2)?color:(x%2||y%2)?half:'#ffffff';g.fillRect(x*c,y*c,c,c)}
    g.fillStyle=color;g.fillRect(0,0,3,2*c);g.fillRect(W-3,0,3,2*c);
    g.globalAlpha=0.08;g.fillStyle='#000';for(let x=0;x<W;x+=2)g.fillRect(x,0,1,2*c)}); // woven texture
  t.wrapS=THREE.ClampToEdgeWrapping;t.wrapT=THREE.RepeatWrapping;return ribbonTexCache[color]=t}
function ribbon(color){const g=new THREE.Group();
  g.add(new THREE.Mesh(new RoundedBoxGeometry(0.26,0.18,0.12,3,0.04),mat('#fff',{map:ginghamTex(color),roughness:0.75})));
  [-1,1].forEach(d=>{const len=0.9,pg=new THREE.PlaneGeometry(0.2,len,1,12);pg.translate(0,-len/2,0);
    const p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(-p.getY(i)*4)*0.05);pg.computeVertexNormals();
    const m=new THREE.Mesh(pg,mat('#fff',{map:ginghamTex(color),side:THREE.DoubleSide,roughness:0.75}));m.position.z=-0.04*d;m.rotation.z=d*0.42;g.add(m)});
  g.userData.h=0.2;return g}
function brandTag(){const grp=new THREE.Group(),w=0.62,h=0.46,r=0.08,s=new THREE.Shape();
  s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
  s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  const gm=new THREE.ExtrudeGeometry(s,{depth:0.03,bevelEnabled:true,bevelThickness:0.01,bevelSize:0.01,bevelSegments:2});gm.center();
  grp.add(new THREE.Mesh(gm,mat('#eef0f4',{transparent:true,opacity:0.9,roughness:0.15})));
  const tex=canvasTex(320,240,(g,Wd)=>{g.fillStyle='#141414';g.textAlign='center';
    g.font='700 66px Fredoka, sans-serif';g.fillText('the',Wd/2,98);g.font='italic 700 74px Georgia, serif';g.fillText('gleam',Wd/2,164);
    g.font='600 22px "DM Sans", sans-serif';g.fillText('BITS BY BEADS',Wd/2,200)});
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(w*0.92,h*0.92),new THREE.MeshBasicMaterial({map:tex,transparent:true}));pl.position.z=0.027;grp.add(pl);
  grp.userData.h=h;return grp}
/* lobster clasp: hook at the top (node origin), swivel eye and jump ring at the bottom where the ribbon and tag hang */
function lobsterClasp(color){
  const g=new THREE.Group(),m=mat(color,{roughness:0.22,metalness:0.15}),L=1.42;
  // oval hook body with its opening at the upper right, closed by the spring trigger
  const body=new THREE.Mesh(new THREE.TorusGeometry(0.26,0.07,16,48,Math.PI*1.8).rotateZ(Math.PI*0.32),m);body.scale.set(0.82,1.55,1);body.position.y=-0.47;g.add(body);
  const trig=new THREE.Mesh(new RoundedBoxGeometry(0.09,0.3,0.11,2,0.03),m);trig.position.set(0.19,-0.24,0);trig.rotation.z=0.55;g.add(trig);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.09,0.2,16),m);neck.position.y=-0.98;g.add(neck);
  const eye=new THREE.Mesh(new THREE.TorusGeometry(0.1,0.035,10,28),m);eye.position.y=-1.17;g.add(eye);
  const jr=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.025,10,32),metal());jr.position.y=-1.32;jr.rotation.y=Math.PI/2;g.add(jr);
  g.userData={h:L,ring:L,hookR:0.06,tagAt:new THREE.Vector3(0.1,-1.34,0.04),ribbonAt:new THREE.Vector3(0,-1.42,0)};return g}
/* the knot tied under the last bead */
function ribbonKnot(color){const g=new THREE.Group(),t=ribbonTex(color).clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);
  const k=new THREE.Mesh(new THREE.SphereGeometry(0.17,20,14),new THREE.MeshStandardMaterial({map:t,roughness:0.85}));k.scale.set(1.25,0.95,0.75);g.add(k);
  const band=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.05,8,20),new THREE.MeshStandardMaterial({map:t,roughness:0.85}));band.rotation.x=Math.PI/2;band.scale.set(1.2,0.8,1);g.add(band);
  g.userData.h=0.3;return g}
/* spacer beads between letters; hole runs along the bead's x axis (strung() turns it onto the cord) */
const SPACER_PASTELS=['#a8e6cf','#f7c8dc','#cdb8f0','#fff1a8'];
function spacerBead(style,i){const g=new THREE.Group();let m;
  if(style==='pearl')m=new THREE.Mesh(new THREE.SphereGeometry(0.15,24,16),mat('#fbf6f2',{roughness:0.12,metalness:0.15}));
  else if(style==='silver'){m=new THREE.Mesh(new THREE.TorusGeometry(0.13,0.075,12,28).rotateY(Math.PI/2),metal());m.scale.set(0.9,1,1)}
  else m=new THREE.Mesh(new THREE.TorusGeometry(0.15,0.1,14,30).rotateY(Math.PI/2),mat(SPACER_PASTELS[i%SPACER_PASTELS.length],{roughness:0.3}));
  g.add(m);return g}
function cordEnd(){const g=new THREE.Group(),m=mat('#c9a8e6',{roughness:0.7});
  [-1,1].forEach(d=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(0.024,0.024,0.32,8),m);c.position.set(d*0.05,-0.02,0);c.rotation.z=d*0.25;g.add(c)});
  g.userData.h=0.3;return g}


/* ---------- beads strung on a cord ----------
   Real beads have their hole running side to side, so on a hanging cord they sit sideways:
   the name reads down the cord, first letter nearest the ring. */
export function strung(obj){
  const g=new THREE.Group();obj.rotation.z=-Math.PI/2;g.add(obj);
  const w=obj.userData.w;
  g.userData.h=w!=null?w:new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).y;
  g.userData.ready=obj.userData.ready;return g;
}

/* ---------- physics environment (pages update grav from the phone's sensor) ---------- */
export const env={grav:new THREE.Vector2(0,-1)};

/* a charm hanging from a moving point; G and pivot acceleration in scene units/s² */
export function makePendant(obj,len){return {obj,len,th:0,w:0,pp:null,pv:new THREE.Vector3(),pa:new THREE.Vector3()}}
export function stepPendant(p,pivot,dt,G,unit,sub=4){
  const grav=env.grav;
  if(!p.pp)p.pp=pivot.clone();
  const v=pivot.clone().sub(p.pp).divideScalar(dt);p.pp.copy(pivot);
  const a=v.clone().sub(p.pv).divideScalar(dt);p.pv.lerp(v,0.4);p.pa.lerp(a,0.3);if(p.pa.length()>G*2)p.pa.setLength(G*2);
  const L=p.len*unit,h=dt/sub;
  for(let i=0;i<sub;i++){const s=Math.sin(p.th),c=Math.cos(p.th);
    p.w+=h*(((grav.x*G-p.pa.x)*c+(grav.y*G-p.pa.y)*s)/L-3*p.w+(p.restAngle?G/L*Math.sin(p.restAngle):0));p.th+=h*p.w}
  p.th=THREE.MathUtils.clamp(p.th,-2.6,2.6);
  p.obj.position.copy(pivot);p.obj.rotation.set(0,0,p.th);p.obj.scale.setScalar(unit);
}
export function pendantGroup(c,ringOffset=0){ // jump ring on top, charm hanging below the pivot
  const obj=new THREE.Group(),jr=new THREE.Mesh(new THREE.TorusGeometry(0.08,0.018,8,24),metal());
  jr.position.y=-0.1;jr.rotation.y=Math.PI/2;obj.add(jr);
  const h=c.userData.h||0.6;c.position.y=-(0.18+h/2)-ringOffset;obj.add(c);
  return {obj,len:0.18+h/2+ringOffset};
}

/* ---------- bracelet beads: a ring of radius 2 around the local Y axis, name facing +Z ---------- */
export function braceletBeads(d){
  const model=new THREE.Group(),pal=palette(d.palette),R=2.0,gap=0.04,items=[];
  const silver=id=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.SphereGeometry(0.15,24,16),metal()));g.userData.pivot=id;return g};
  const L=(d.left||[]).find(id=>CHARMS[id]),Rt=(d.right||[]).find(id=>CHARMS[id]);
  if(L)items.push(silver(L));
  [...d.name].forEach((ch,i)=>items.push(letterBead(ch,pal[i%pal.length])));
  if(Rt)items.push(silver(Rt));
  const v=new THREE.Vector3(),widths=items.map(it=>new THREE.Box3().setFromObject(it).getSize(v).x);
  const total=widths.reduce((a,b)=>a+b,0)+gap*(items.length-1);
  const place=(it,phi)=>{it.position.set(R*Math.sin(phi),0,R*Math.cos(phi));it.rotation.y=phi;model.add(it)};
  let a=-total/2/R;items.forEach((it,i)=>{place(it,a+widths[i]/2/R);a+=(widths[i]+gap)/R});
  const end=2*Math.PI-total/2/R,dd=0.34,cnt=Math.max(0,Math.floor((end-a)/((dd+gap)/R))),sp=(end-a)/Math.max(1,cnt);
  for(let k=0;k<cnt;k++){const rr=k%2?0.13:0.17,b=new THREE.Mesh(new THREE.SphereGeometry(rr,24,16),mat(k%2?pal[0]:'#fbf6f2',{roughness:0.15}));
    const g=new THREE.Group();g.add(b);place(g,a+(k+0.5)*sp)}
  model.add(new THREE.Mesh(new THREE.TorusGeometry(R,0.022,8,160).rotateX(Math.PI/2),mat('#e9e2f0',{roughness:0.6})));
  const pendants=[];
  model.children.filter(c=>c.userData.pivot).forEach(pv=>{
    const pg=pendantGroup(charm(pv.userData.pivot));const p=makePendant(pg.obj,pg.len);p.pivot=pv;pendants.push(p)});
  return {model,pendants,R};
}

/* ---------- RIG: anything that hangs (bag charm, keychain, phone strap…)
   A rope of beads simulated with Verlet physics: gravity, inertia, swing, twist. ---------- */
const UP=new THREE.Vector3(0,1,0),FRONT=new THREE.Vector3(0,0,1);
function orient(obj,up,twist){ // y axis along the rope, facing the viewer, then twisted around the rope
  const z=FRONT.clone().addScaledVector(up,-up.z);if(z.lengthSq()<1e-6)z.set(1,0,0);z.normalize();
  const x=new THREE.Vector3().crossVectors(up,z).normalize();
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,z));
  obj.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(UP,twist));
}
function stripMesh(rows,C,material){
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(rows*C*3),3));
  geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(rows*C*3),3));
  geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(rows*C*2),2));
  const idx=[];for(let k=0;k<rows-1;k++)for(let c=0;c<C-1;c++){const a=k*C+c,b=a+C;idx.push(a,b,a+1,a+1,b,b+1)}geo.setIndex(idx);
  const m=new THREE.Mesh(geo,material);m.frustumCulled=false;m.userData={rows,C};return m}
const crPoint=(a,b,c,d2,t)=>{const t2=t*t,t3=t2*t;
  return b.clone().multiplyScalar(2).add(c.clone().sub(a).multiplyScalar(t)).add(a.clone().multiplyScalar(2).sub(b.clone().multiplyScalar(5)).add(c.clone().multiplyScalar(4)).sub(d2).multiplyScalar(t2))
    .add(b.clone().multiplyScalar(3).sub(a).sub(c.clone().multiplyScalar(3)).add(d2).multiplyScalar(t3)).multiplyScalar(0.5)};
/* write a ribbon strip: samples = [point, twist, open(0 squeezed … 1 flat)]; vcut pulls the middle of the end back into a V */
function writeStrip(mesh,samples,unit,vcut){
  const {rows,C}=mesh.userData,geo=mesh.geometry,P=geo.attributes.position.array,U=geo.attributes.uv.array;let vlen=0;
  for(let k=0;k<rows;k++){
    const s=samples[Math.min(k,samples.length-1)],p=s[0],open=s[2];
    const a=samples[Math.max(0,k-1)][0],b=samples[Math.min(samples.length-1,k+1)][0];
    const up=a.clone().sub(b);if(up.lengthSq()<1e-12)up.set(0,1,0);up.normalize();
    let z=FRONT.clone().addScaledVector(up,-up.z);if(z.lengthSq()<1e-6)z.set(1,0,0);z.normalize();
    const x0=new THREE.Vector3().crossVectors(up,z).normalize(),c=Math.cos(s[1]),sn=Math.sin(s[1]);
    const x=x0.clone().multiplyScalar(c).addScaledVector(z,-sn),nz=x0.clone().multiplyScalar(sn).addScaledVector(z,c);
    if(k>0)vlen+=p.distanceTo(samples[Math.min(k,samples.length-1)-1][0]);
    const v=vlen/(RIBBON_WIDTH*unit)*3;
    const width=(RIBBON_HOLE+(RIBBON_WIDTH-RIBBON_HOLE)*open)*unit,segFull=RIBBON_WIDTH*unit/(C-1),seg=width/(C-1);
    const depth=Math.sqrt(Math.max(0,segFull*segFull-seg*seg))*0.5;
    for(let col=0;col<C;col++){const u=col/(C-1),off=(u-0.5)*width,fold=(col%2?1:-1)*depth*0.5;
      const q=p.clone().addScaledVector(x,off).addScaledVector(nz,fold);
      if(vcut&&k===rows-1)q.addScaledVector(up,(1-Math.abs(u-0.5)*2)*width*0.45); // V notch
      P.set([q.x,q.y,q.z],(k*C+col)*3);U.set([u,v],(k*C+col)*2)}
  }
  geo.attributes.position.needsUpdate=geo.attributes.uv.needsUpdate=true;geo.computeVertexNormals();
}
export function createHangRig(parent){
  const r={root:new THREE.Group(),items:[],nodes:[],links:[],cords:[],pendants:[],fingerOcc:null,ringR:0.5,fresh:true,prevAnchor:null};
  parent.add(r.root);
  r.build=function(d){
    const P=PRODUCTS[d.product],pal=palette(d.palette);
    r.items.forEach(it=>{r.root.remove(it.obj);disposeTree(it.obj)});
    r.cords.forEach(c=>{r.root.remove(c);c.geometry.dispose()});
    if(r.ribbon){r.root.remove(r.ribbon.mesh);r.ribbon.mesh.geometry.dispose();r.ribbon=null}
    r.pendants.forEach(p=>{r.root.remove(p.obj);disposeTree(p.obj)});
    if(r.fingerOcc)r.root.remove(r.fingerOcc);
    r.items=[];r.cords=[];r.pendants=[];r.nodes=[];r.links=[];
    const add=(obj,opts)=>{r.items.push(Object.assign({obj,h:obj.userData.h||0.5,tw:0,twv:0},opts||{}));r.root.add(obj)};
    for(const part of P.parts){
      const [kind,arg]=part.split(':');
      if(kind==='clipring'){const g=clipRing(colorOf(d.ring));r.ringR=g.userData.ring;add(g,{ring:true})}
      else if(kind==='splitring'){const g=splitRing();r.ringR=g.userData.ring;add(g,{ring:true})}
      else if(kind==='clasp'){const g=lobsterClasp(colorOf(d.ring));r.ringR=g.userData.hookR;add(g,{ring:true})}
      else if(kind==='link')add(chainLink(),{stiff:true})
      else if(kind==='ribbon')add(ribbon(ribbonColor(d.ribbon)))
      else if(kind==='letters')[...d.name].forEach((ch,i)=>{
        if(i>0&&P.spacers&&d.spacer&&d.spacer!=='none')add(strung(spacerBead(d.spacer,i)),{cord:true});
        add(strung(letterBead(ch,pal[i%pal.length])),{cord:true})})
      else if(kind==='charms'||kind==='charm'){for(const id of (d[arg]||[])){const c=charm(id);if(c)add(strung(c),{cord:true})}}
      else if(kind==='cordend')add(cordEnd())
      else if(kind==='tag'){const pg=pendantGroup(brandTag(),0);r.root.add(pg.obj);const pd=makePendant(pg.obj,pg.len);pd.restAngle=0.75;r.pendants.push(pd)}
    }
    const useRibbon=(P.cord||'ribbon')==='ribbon'&&r.items.some(it=>it.cord);
    if(useRibbon)add(ribbonKnot(ribbonColor(d.ribbon)),{knot:true}); // both ribbon ends are tied under the last bead
    r.nodes=r.items.map(()=>({p:new THREE.Vector3(),o:new THREE.Vector3()}));
    // beads sit tight against each other on the squeezed ribbon
    r.links=r.items.slice(1).map((it,i)=>{const prev=r.items[i];
      return prev.ring?prev.obj.userData.ring+0.04+it.h/2:prev.h/2+it.h/2+((prev.cord||prev.knot)&&(it.cord||it.knot)?-0.01:0.03)});
    if(r.tails)r.tails.forEach(t=>{r.root.remove(t.mesh);t.mesh.geometry.dispose()});r.tails=null;
    const first=r.items.findIndex(it=>it.cord);
    if(useRibbon&&first>0){
      // one flat ribbon from the piece above the first bead, through every bead, out past the last one
      const start=first-1,end=r.items.length-1,SUB=8,rows=(end-start)*SUB+1,C=7;
      const ribMat=new THREE.MeshStandardMaterial({map:ribbonTex(ribbonColor(d.ribbon)),roughness:0.85,side:THREE.DoubleSide});
      const m=stripMesh(rows,C,ribMat);r.root.add(m);const geo=m.geometry;
      // two tails hang from the knot, cut into a V like the real ones
      const TK=6;r.tails=[{len:2.25,side:-1,tw:0.35},{len:2.0,side:1,tw:-0.25}].map(t=>{const tm=stripMesh((TK-1)*4+1,C,ribMat);r.root.add(tm);
        return Object.assign(t,{mesh:tm,K:TK,nodes:Array.from({length:TK},()=>({p:new THREE.Vector3(),o:new THREE.Vector3()})),fresh:true})});
      // a ribbon never hangs perfectly flat: each bead gets a small resting twist
      const seed=d.name.length*1.7+(d.name.charCodeAt(0)||0)*0.13;
      const rest=r.items.map((it,i)=>it.cord?0.5*Math.sin(i*2.1+seed)+0.3*Math.sin(i*0.7+seed*0.5)+0.12*(i-start):0);
      r.ribbon={mesh:m,geo,start,end,SUB,rows,rest,C};
    }else{
      const cordMat=mat('#c9a8e6',{roughness:0.6});
      for(let i=1;i<r.items.length;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,8),cordMat);c.visible=false;r.cords.push(c);r.root.add(c)}
    }
    const fo=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,24),new THREE.MeshBasicMaterial({colorWrite:false}));fo.renderOrder=-1;fo.visible=false;
    r.fingerOcc=fo;r.root.add(fo);r.fresh=true;
  };
  // the ribbon: a flat strip through the bead centres, turned with each bead's twist
  function drawRibbon(R,N,unit){
    const pts=[],tws=[],half=[];
    for(let i=R.start;i<=R.end;i++){const it=r.items[i];
      let p=N[i].p;
      if(it.ring&&it.obj.userData.ribbonAt)p=it.obj.localToWorld(it.obj.userData.ribbonAt.clone()); // loops through the clasp's jump ring
      pts.push(p);tws.push(it.tw||0);half.push(it.cord?it.h/2:it.knot?0.15:0)}
    const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
    const samples=[],nSeg=pts.length-1,startItem=r.items[R.start];
    for(let j=0;j<nSeg;j++){
      const a=pts[Math.max(0,j-1)],b=pts[j],c=pts[j+1],d2=pts[Math.min(pts.length-1,j+2)];
      const segLen=b.distanceTo(c)/Math.max(unit,1e-6);
      for(let k=0;k<R.SUB;k++){const t=k/R.SUB,dist=t*segLen;
        let open;const inA=dist<half[j],inB=segLen-dist<half[j+1];
        if(inA||inB)open=0;
        else if(j===0&&!startItem.cord)open=(startItem.ring?0.3:0.9)*smooth(1-dist/Math.max(0.05,segLen-half[1])); // coming out of the knot / clasp loop
        else{const gap=segLen-half[j]-half[j+1],x=(dist-half[j])/Math.max(gap,1e-4);open=Math.min(0.45,Math.max(0,gap)/0.5)*Math.sin(Math.PI*x)}
        samples.push([crPoint(a,b,c,d2,t),tws[j]+(tws[j+1]-tws[j])*t,open])}}
    samples.push([pts[pts.length-1].clone(),tws[tws.length-1],0]);
    writeStrip(R.mesh,samples,unit,false);
  }
  /* the two tails: short Verlet strands hanging from the knot, spreading into a V */
  function stepTails(dt,unit,G,gdir){
    if(!r.tails)return;const R=r.ribbon,knot=r.items[R.end],kp=r.nodes[R.end].p;
    const kx=new THREE.Vector3(1,0,0).applyQuaternion(knot.obj.quaternion),sub=3,h=dt/sub;
    r.tails.forEach(t=>{
      const N=t.nodes,seg=t.len/(t.K-1)*unit,root=kp.clone().addScaledVector(kx,t.side*0.07*unit).addScaledVector(gdir,0.08*unit);
      if(t.fresh){N.forEach((n,i)=>{n.p.copy(root).addScaledVector(gdir,i*seg).addScaledVector(kx,t.side*i*seg*0.25);n.o.copy(n.p)});t.fresh=false}
      const acc=gdir.clone().multiplyScalar(G).addScaledVector(kx,t.side*G*0.22);
      for(let s2=0;s2<sub;s2++){
        N[0].o.copy(N[0].p);N[0].p.copy(root);
        for(let i=1;i<N.length;i++){const n=N[i],vel=n.p.clone().sub(n.o).multiplyScalar(0.985);n.o.copy(n.p);n.p.add(vel).addScaledVector(acc,h*h);n.p.z=root.z+(n.p.z-root.z)*0.9}
        for(let it=0;it<8;it++){
          for(let i=1;i<N.length;i++){const a=N[i-1].p,b=N[i].p,dv=b.clone().sub(a),len=dv.length()||1e-6,diff=(len-seg)/len;
            if(i===1)b.addScaledVector(dv,-diff);else{a.addScaledVector(dv,diff*0.5);b.addScaledVector(dv,-diff*0.5)}}
          // a little stiffness: each segment leans toward the line of the one above
          for(let i=2;i<N.length;i++){const want=N[i-1].p.clone().multiplyScalar(2).sub(N[i-2].p);N[i].p.lerp(want,0.06)}
          N[0].p.copy(root);
        }
      }
      const tw=(knot.tw||0)+t.tw+Math.sin((r.time||0)*1.3+t.side)*0.25,samples=[];
      for(let j=0;j<N.length-1;j++){const a=N[Math.max(0,j-1)].p,b=N[j].p,c=N[j+1].p,d2=N[Math.min(N.length-1,j+2)].p;
        for(let k=0;k<4;k++){const tt=k/4,f=(j+tt)/(N.length-1);samples.push([crPoint(a,b,c,d2,tt),tw*f+(knot.tw||0)*(1-f),Math.min(1,0.25+f*3)])}}
      samples.push([N[N.length-1].p.clone(),tw,1]);
      writeStrip(t.mesh,samples,unit,true);
    });
  }
  r.reset=function(){r.fresh=true;if(r.tails)r.tails.forEach(t=>t.fresh=true);r.pendants.forEach(p=>{p.pp=null;p.th=0;p.w=0});r.items.forEach(it=>{it.tw=it.twv=0})};
  /* anchor: where the ring hangs from. extraAcc: extra push (e.g. the phone shaking), units/s². */
  r.step=function(dt,anchor,unit,G,ringNormal,finger,extraAcc){
    const N=r.nodes,sub=3,h=dt/sub;if(!N.length)return;
    const g=new THREE.Vector3(env.grav.x,env.grav.y,0);if(g.lengthSq()<0.01)g.set(0,-1,0);
    const gdir=g.clone().normalize();
    const pin=anchor.clone().addScaledVector(gdir,r.ringR*0.72*unit);
    if(r.fresh){N.forEach((n,i)=>{let y=0;for(let k=0;k<i;k++)y+=r.links[k];n.p.copy(pin).addScaledVector(gdir,y*unit);n.o.copy(n.p)});r.fresh=false}
    const acc=g.multiplyScalar(G);if(extraAcc)acc.add(extraAcc);
    for(let s=0;s<sub;s++){
      N[0].o.copy(N[0].p);N[0].p.copy(pin);
      for(let i=1;i<N.length;i++){const n=N[i],vel=n.p.clone().sub(n.o).multiplyScalar(0.992);
        n.o.copy(n.p);n.p.add(vel).addScaledVector(acc,h*h);n.p.z=pin.z+(n.p.z-pin.z)*0.9}
      for(let it=0;it<10;it++){
        for(let i=1;i<N.length;i++){const a=N[i-1].p,b=N[i].p,dv=b.clone().sub(a),len=dv.length()||1e-6,target=r.links[i-1]*unit;
          const diff=(len-target)/len;
          if(i===1){b.addScaledVector(dv,-diff)}else{a.addScaledVector(dv,diff*0.5);b.addScaledVector(dv,-diff*0.5)}}
        N[0].p.copy(pin);
      }
    }
    // twist: sideways motion turns beads around the ribbon; the ribbon's torsion passes the twist
    // along to its neighbours, and slowly lets it unwind back to rest
    const R=r.ribbon,tsub=4,th=dt/tsub;r.time=(r.time||0)+dt;const T=r.time;
    for(let k=0;k<tsub;k++)r.items.forEach((it,i)=>{
      const n=N[i],vx=(n.p.x-n.o.x)/h/Math.max(unit,1e-3);
      if(R&&it.cord){
        const swivel=0.5*Math.sin(T*0.33)+0.25*Math.sin(T*0.71+1.3);
        const prev=i-1>=R.start?(i-1===R.start&&!r.items[i-1].cord?swivel:r.items[i-1].tw):swivel;
        const next=i+1<=R.end?r.items[i+1].tw:it.tw;
        const rest=R.rest[i];
        const f=(i-R.start)/Math.max(1,R.end-R.start); // 0 at the top, 1 at the free end
        const air=(Math.sin(T*0.9+i*0.7)*1.9+Math.sin(T*2.1+i*1.9)*0.8)*f;
        it.twv+=th*(24*(prev+next-2*it.tw)-1.6*(it.tw-rest)-1.2*it.twv-vx*1.8+air);
        it.tw=THREE.MathUtils.clamp(it.tw+it.twv*th,-2.9,2.9);
      }else if(R&&it.knot){it.tw=r.items[i-1].tw||0}
      else if(R&&i===R.start){it.tw=0.5*Math.sin(T*0.33)+0.25*Math.sin(T*0.71+1.3)}
      else if(k===0){it.twv+=dt*(-22*it.tw-3*it.twv-vx*0.9);it.tw=THREE.MathUtils.clamp(it.tw+it.twv*dt,-1.3,1.3)}
    });
    r.items.forEach((it,i)=>{
      const n=N[i],up=i===0?gdir.clone().negate():N[i-1].p.clone().sub(n.p).normalize();
      it.obj.position.copy(n.p);it.obj.scale.setScalar(unit);
      if(it.ring&&ringNormal){
        const nrm=ringNormal.clone().normalize(),y=gdir.clone().negate().addScaledVector(nrm,-gdir.clone().negate().dot(nrm)).normalize(),x=new THREE.Vector3().crossVectors(y,nrm);
        it.obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,nrm));
      }else orient(it.obj,up,it.stiff?0:it.tw);
    });
    r.cords.forEach((c,i)=>{const a=N[i].p,b=N[i+1].p,show=r.items[i+1].cord&&(r.items[i].cord||!r.items[i].ring);
      c.visible=!!show;if(!show)return;const dv=b.clone().sub(a),len=dv.length();
      c.position.copy(a).add(b).multiplyScalar(0.5);c.quaternion.setFromUnitVectors(UP,dv.clone().normalize());c.scale.set(0.026*unit,len,0.026*unit)});
    if(R){r.root.updateMatrixWorld(true);drawRibbon(R,N,unit);stepTails(dt,unit,G,gdir)}
    const ringObj=r.items[0].obj;
    r.pendants.forEach(p=>{let pv;
      if(ringObj.userData.tagAt){ringObj.updateMatrixWorld(true);pv=ringObj.localToWorld(ringObj.userData.tagAt.clone())}
      else{const side=new THREE.Vector3(1,0,0).applyQuaternion(ringObj.quaternion).multiplyScalar(r.ringR*unit*0.8);pv=N[0].p.clone().add(side)}
      pv.z+=0.05*unit;stepPendant(p,pv,dt,G,unit,4)});
    const fo=r.fingerOcc;fo.visible=!!finger;
    if(finger){const dv=finger.b.clone().sub(finger.a),len=dv.length();fo.position.copy(finger.a).add(finger.b).multiplyScalar(0.5);
      fo.quaternion.setFromUnitVectors(UP,dv.normalize());fo.scale.set(finger.r,len*1.25,finger.r)}
  };
  return r;
}

/* ---------- small helpers ---------- */
export function disposeTree(o){o.traverse(n=>{if(n.geometry&&!Object.values(letterGeoCache).includes(n.geometry))n.geometry.dispose()})}
export {letterBead,charm,metal,mat};
