var e=1e3,t=1001,n=1002,r=1003,i=1006,a=1008,o=1009,s=1012,c=1014,l=1015,u=1016,d=1017,f=1018,p=1020,m=1023,h=1026,g=1027,_=1028,v=1029,y=1030,b=1031,x=1033,S=2300,C=2301,w=2302,T=2303,E=2400,D=2401,ee=2402,te=`srgb`,O=`srgb-linear`,ne=`linear`,k=`srgb`,A=7680,j=2e3;function re(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function ie(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function ae(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function oe(){let e=ae(`canvas`);return e.style.display=`block`,e}var M={};function se(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function ce(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function N(...e){e=ce(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function P(...e){e=ce(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function le(...e){let t=e.join(` `);t in M||(M[t]=!0,N(...e))}function ue(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var de={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},fe=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},pe=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),me=Math.PI/180,he=180/Math.PI;function ge(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(pe[e&255]+pe[e>>8&255]+pe[e>>16&255]+pe[e>>24&255]+`-`+pe[t&255]+pe[t>>8&255]+`-`+pe[t>>16&15|64]+pe[t>>24&255]+`-`+pe[n&63|128]+pe[n>>8&255]+`-`+pe[n>>16&255]+pe[n>>24&255]+pe[r&255]+pe[r>>8&255]+pe[r>>16&255]+pe[r>>24&255]).toLowerCase()}function F(e,t,n){return Math.max(t,Math.min(n,e))}function _e(e,t){return(e%t+t)%t}function ve(e,t,n){return(1-n)*e+n*t}function ye(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function be(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function xe(e,t){if(t.constructor===Float32Array)return e;let n=be(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Se(e,t){if(t.constructor===Float32Array)return e;let n=be(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var Ce=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=F(this.x,e.x,t.x),this.y=F(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=F(this.x,e,t),this.y=F(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(F(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(F(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},we=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:N(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(F(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},I=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ee.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ee.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=F(this.x,e.x,t.x),this.y=F(this.y,e.y,t.y),this.z=F(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=F(this.x,e,t),this.y=F(this.y,e,t),this.z=F(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(F(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Te.copy(this).projectOnVector(e),this.sub(Te)}reflect(e){return this.sub(Te.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(F(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Te=new I,Ee=new we,L=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return le(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(et.makeScale(e,t)),this}rotate(e){return le(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(et.makeRotation(-e)),this}translate(e,t){return le(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(et.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},et=new L,tt=new L().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),nt=new L().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),rt=function(){let e={enabled:!0,workingColorSpace:O,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=it(e.r),e.g=it(e.g),e.b=it(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=at(e.r),e.g=at(e.g),e.b=at(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?ne:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[O]:{primaries:t,whitePoint:r,transfer:ne,toXYZ:tt,fromXYZ:nt,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:te},outputColorSpaceConfig:{drawingBufferColorSpace:te}},[te]:{primaries:t,whitePoint:r,transfer:k,toXYZ:tt,fromXYZ:nt,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:te}}}),e}();function it(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function at(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ot,st=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ot===void 0&&(ot=ae(`canvas`)),ot.width=e.width,ot.height=e.height;let t=ot.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ot}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ae(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=it(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(it(t[e]/255)*255):t[e]=it(t[e]);return{data:t,width:e.width,height:e.height}}return N(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ct=0,lt=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ct++}),this.uuid=ge(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ut(r[t].image)):e.push(ut(r[t]))}else e=ut(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ut(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?st.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(N(`Texture: Unable to serialize Texture.`),{})}var dt=0,ft=new I,pt=class r extends fe{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,s=t,c=t,l=i,u=a,d=m,f=o,p=r.DEFAULT_ANISOTROPY,h=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:dt++}),this.uuid=ge(),this.name=``,this.source=new lt(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=s,this.wrapT=c,this.magFilter=l,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new Ce(0,0),this.repeat=new Ce(1,1),this.center=new Ce(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new L,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ft).x}get height(){return this.source.getSize(ft).y}get depth(){return this.source.getSize(ft).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){N(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?N(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};pt.DEFAULT_IMAGE=null,pt.DEFAULT_MAPPING=300,pt.DEFAULT_ANISOTROPY=1;var mt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(r=n=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=F(this.x,e.x,t.x),this.y=F(this.y,e.y,t.y),this.z=F(this.z,e.z,t.z),this.w=F(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=F(this.x,e,t),this.y=F(this.y,e,t),this.z=F(this.z,e,t),this.w=F(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(F(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},R=class extends fe{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:i,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new mt(0,0,e,t),this.scissorTest=!1,this.viewport=new mt(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new pt({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:i,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new lt(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ht=class extends R{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},gt=class extends pt{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},_t=class extends pt{constructor(e=null,n=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},vt=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/yt.setFromMatrixColumn(e,0).length(),i=1/yt.setFromMatrixColumn(e,1).length(),a=1/yt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(bt,e,xt)}lookAt(e,t,n){let r=this.elements;return wt.subVectors(e,t),wt.lengthSq()===0&&(wt.z=1),wt.normalize(),St.crossVectors(n,wt),St.lengthSq()===0&&(Math.abs(n.z)===1?wt.x+=1e-4:wt.z+=1e-4,wt.normalize(),St.crossVectors(n,wt)),St.normalize(),Ct.crossVectors(wt,St),r[0]=St.x,r[4]=Ct.x,r[8]=wt.x,r[1]=St.y,r[5]=Ct.y,r[9]=wt.y,r[2]=St.z,r[6]=Ct.z,r[10]=wt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],ee=r[13],te=r[2],O=r[6],ne=r[10],k=r[14],A=r[3],j=r[7],re=r[11],ie=r[15];return i[0]=a*x+o*T+s*te+c*A,i[4]=a*S+o*E+s*O+c*j,i[8]=a*C+o*D+s*ne+c*re,i[12]=a*w+o*ee+s*k+c*ie,i[1]=l*x+u*T+d*te+f*A,i[5]=l*S+u*E+d*O+f*j,i[9]=l*C+u*D+d*ne+f*re,i[13]=l*w+u*ee+d*k+f*ie,i[2]=p*x+m*T+h*te+g*A,i[6]=p*S+m*E+h*O+g*j,i[10]=p*C+m*D+h*ne+g*re,i[14]=p*w+m*ee+h*k+g*ie,i[3]=_*x+v*T+y*te+b*A,i[7]=_*S+v*E+y*O+b*j,i[11]=_*C+v*D+y*ne+b*re,i[15]=_*w+v*ee+y*k+b*ie,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,ee=d*g-f*h,te=_*ee-v*D+y*E+b*T-x*w+S*C;if(te===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/te;return e[0]=(o*ee-s*D+c*E)*O,e[1]=(r*D-n*ee-i*E)*O,e[2]=(m*S-h*x+g*b)*O,e[3]=(d*x-u*S-f*b)*O,e[4]=(s*T-a*ee-c*w)*O,e[5]=(t*ee-r*T+i*w)*O,e[6]=(h*y-p*S-g*v)*O,e[7]=(l*S-d*y+f*v)*O,e[8]=(a*D-o*T+c*C)*O,e[9]=(n*T-t*D-i*C)*O,e[10]=(p*x-m*y+g*_)*O,e[11]=(u*y-l*x-f*_)*O,e[12]=(o*w-a*E-s*C)*O,e[13]=(t*E-n*w+r*C)*O,e[14]=(m*v-p*b-h*_)*O,e[15]=(l*b-u*v+d*_)*O,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=yt.set(r[0],r[1],r[2]).length(),o=yt.set(r[4],r[5],r[6]).length(),s=yt.set(r[8],r[9],r[10]).length();i<0&&(a=-a),z.copy(this);let c=1/a,l=1/o,u=1/s;return z.elements[0]*=c,z.elements[1]*=c,z.elements[2]*=c,z.elements[4]*=l,z.elements[5]*=l,z.elements[6]*=l,z.elements[8]*=u,z.elements[9]*=u,z.elements[10]*=u,t.setFromRotationMatrix(z),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=j,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=j,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},yt=new I,z=new vt,bt=new I(0,0,0),xt=new I(1,1,1),St=new I,Ct=new I,wt=new I,Tt=new vt,Et=new we,en=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(F(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-F(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(F(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-F(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(F(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-F(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:N(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Tt.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Tt,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Et.setFromEuler(this),this.setFromQuaternion(Et,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};en.DEFAULT_ORDER=`XYZ`;var tn=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},nn=0,rn=new I,an=new we,on=new vt,sn=new I,cn=new I,ln=new I,un=new we,dn=new I(1,0,0),fn=new I(0,1,0),pn=new I(0,0,1),mn={type:`added`},hn={type:`removed`},gn={type:`childadded`,child:null},_n={type:`childremoved`,child:null},vn=class e extends fe{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:nn++}),this.uuid=ge(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new I,n=new en,r=new we,i=new I(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new vt},normalMatrix:{value:new L}}),this.matrix=new vt,this.matrixWorld=new vt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new tn,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return an.setFromAxisAngle(e,t),this.quaternion.multiply(an),this}rotateOnWorldAxis(e,t){return an.setFromAxisAngle(e,t),this.quaternion.premultiply(an),this}rotateX(e){return this.rotateOnAxis(dn,e)}rotateY(e){return this.rotateOnAxis(fn,e)}rotateZ(e){return this.rotateOnAxis(pn,e)}translateOnAxis(e,t){return rn.copy(e).applyQuaternion(this.quaternion),this.position.add(rn.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(dn,e)}translateY(e){return this.translateOnAxis(fn,e)}translateZ(e){return this.translateOnAxis(pn,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(on.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?sn.copy(e):sn.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),cn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?on.lookAt(cn,sn,this.up):on.lookAt(sn,cn,this.up),this.quaternion.setFromRotationMatrix(on),r&&(on.extractRotation(r.matrixWorld),an.setFromRotationMatrix(on),this.quaternion.premultiply(an.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(P(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(mn),gn.child=e,this.dispatchEvent(gn),gn.child=null):P(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(hn),_n.child=e,this.dispatchEvent(_n),_n.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),on.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),on.multiply(e.parent.matrixWorld)),e.applyMatrix4(on),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(mn),gn.child=e,this.dispatchEvent(gn),gn.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cn,e,ln),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cn,un,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};vn.DEFAULT_UP=new I(0,1,0),vn.DEFAULT_MATRIX_AUTO_UPDATE=!0,vn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var yn=class extends vn{constructor(){super(),this.isGroup=!0,this.type=`Group`}},bn={type:`move`},xn=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new yn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new yn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new yn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(bn)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new yn;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Sn={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Cn={h:0,s:0,l:0},wn={h:0,s:0,l:0};function Tn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var B=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=te){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,rt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=rt.workingColorSpace){return this.r=e,this.g=t,this.b=n,rt.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=rt.workingColorSpace){if(e=_e(e,1),t=F(t,0,1),n=F(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Tn(i,r,e+1/3),this.g=Tn(i,r,e),this.b=Tn(i,r,e-1/3)}return rt.colorSpaceToWorking(this,r),this}setStyle(e,t=te){function n(t){t!==void 0&&parseFloat(t)<1&&N(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:N(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);N(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=te){let n=Sn[e.toLowerCase()];return n===void 0?N(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=it(e.r),this.g=it(e.g),this.b=it(e.b),this}copyLinearToSRGB(e){return this.r=at(e.r),this.g=at(e.g),this.b=at(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=te){return rt.workingToColorSpace(En.copy(this),e),Math.round(F(En.r*255,0,255))*65536+Math.round(F(En.g*255,0,255))*256+Math.round(F(En.b*255,0,255))}getHexString(e=te){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=rt.workingColorSpace){rt.workingToColorSpace(En.copy(this),t);let n=En.r,r=En.g,i=En.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=rt.workingColorSpace){return rt.workingToColorSpace(En.copy(this),t),e.r=En.r,e.g=En.g,e.b=En.b,e}getStyle(e=te){rt.workingToColorSpace(En.copy(this),e);let t=En.r,n=En.g,r=En.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Cn),this.setHSL(Cn.h+e,Cn.s+t,Cn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Cn),e.getHSL(wn);let n=ve(Cn.h,wn.h,t),r=ve(Cn.s,wn.s,t),i=ve(Cn.l,wn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},En=new B;B.NAMES=Sn;var er=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new B(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},tr=class extends vn{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new en,this.environmentIntensity=1,this.environmentRotation=new en,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},nr=new I,rr=new I,ir=new I,ar=new I,or=new I,sr=new I,cr=new I,lr=new I,ur=new I,dr=new I,fr=new mt,pr=new mt,mr=new mt,hr=class e{constructor(e=new I,t=new I,n=new I){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),nr.subVectors(e,t),r.cross(nr);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){nr.subVectors(r,t),rr.subVectors(n,t),ir.subVectors(e,t);let a=nr.dot(nr),o=nr.dot(rr),s=nr.dot(ir),c=rr.dot(rr),l=rr.dot(ir),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,ar)!==null&&ar.x>=0&&ar.y>=0&&ar.x+ar.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,ar)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,ar.x),s.addScaledVector(a,ar.y),s.addScaledVector(o,ar.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return fr.setScalar(0),pr.setScalar(0),mr.setScalar(0),fr.fromBufferAttribute(e,t),pr.fromBufferAttribute(e,n),mr.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(fr,i.x),a.addScaledVector(pr,i.y),a.addScaledVector(mr,i.z),a}static isFrontFacing(e,t,n,r){return nr.subVectors(n,t),rr.subVectors(e,t),nr.cross(rr).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return nr.subVectors(this.c,this.b),rr.subVectors(this.a,this.b),nr.cross(rr).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;or.subVectors(r,n),sr.subVectors(i,n),lr.subVectors(e,n);let s=or.dot(lr),c=sr.dot(lr);if(s<=0&&c<=0)return t.copy(n);ur.subVectors(e,r);let l=or.dot(ur),u=sr.dot(ur);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(or,a);dr.subVectors(e,i);let f=or.dot(dr),p=sr.dot(dr);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(sr,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return cr.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(cr,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(or,a).addScaledVector(sr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},gr=class{constructor(e=new I(1/0,1/0,1/0),t=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(vr.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(vr.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=vr.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,vr):vr.fromBufferAttribute(r,t),vr.applyMatrix4(e.matrixWorld),this.expandByPoint(vr);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),yr.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),yr.copy(e.boundingBox)),yr.applyMatrix4(e.matrixWorld),this.union(yr)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,vr),vr.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Er),ei.subVectors(this.max,Er),br.subVectors(e.a,Er),xr.subVectors(e.b,Er),Sr.subVectors(e.c,Er),Cr.subVectors(xr,br),wr.subVectors(Sr,xr),Tr.subVectors(br,Sr);let t=[0,-Cr.z,Cr.y,0,-wr.z,wr.y,0,-Tr.z,Tr.y,Cr.z,0,-Cr.x,wr.z,0,-wr.x,Tr.z,0,-Tr.x,-Cr.y,Cr.x,0,-wr.y,wr.x,0,-Tr.y,Tr.x,0];return!ri(t,br,xr,Sr,ei)||(t=[1,0,0,0,1,0,0,0,1],!ri(t,br,xr,Sr,ei))?!1:(ti.crossVectors(Cr,wr),t=[ti.x,ti.y,ti.z],ri(t,br,xr,Sr,ei))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,vr).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(vr).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(_r[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),_r[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),_r[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),_r[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),_r[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),_r[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),_r[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),_r[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(_r)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},_r=[new I,new I,new I,new I,new I,new I,new I,new I],vr=new I,yr=new gr,br=new I,xr=new I,Sr=new I,Cr=new I,wr=new I,Tr=new I,Er=new I,ei=new I,ti=new I,ni=new I;function ri(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ni.fromArray(e,a);let o=i.x*Math.abs(ni.x)+i.y*Math.abs(ni.y)+i.z*Math.abs(ni.z),s=t.dot(ni),c=n.dot(ni),l=r.dot(ni);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var ii=new I,ai=new Ce,oi=0,si=class extends fe{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:oi++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=l,this.version=0,this._normalizationScale=e===void 0?void 0:be(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.applyMatrix3(e),this.setXY(t,ai.x,ai.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ii.fromBufferAttribute(this,t),ii.applyMatrix3(e),this.setXYZ(t,ii.x,ii.y,ii.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ii.fromBufferAttribute(this,t),ii.applyMatrix4(e),this.setXYZ(t,ii.x,ii.y,ii.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ii.fromBufferAttribute(this,t),ii.applyNormalMatrix(e),this.setXYZ(t,ii.x,ii.y,ii.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ii.fromBufferAttribute(this,t),ii.transformDirection(e),this.setXYZ(t,ii.x,ii.y,ii.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?xe(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Se(e,this.array):Math.round(e*t)}},ci=class extends si{constructor(e,t,n){super(new Uint16Array(e),t,n)}},li=class extends si{constructor(e,t,n){super(new Uint32Array(e),t,n)}},ui=class extends si{constructor(e,t,n){super(new Float32Array(e),t,n)}},di=new gr,fi=new I,pi=new I,mi=class{constructor(e=new I,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?di.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;fi.subVectors(e,this.center);let t=fi.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(fi,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(pi.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(fi.copy(e.center).add(pi)),this.expandByPoint(fi.copy(e.center).sub(pi))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},hi=0,gi=new vt,_i=new vn,vi=new I,yi=new gr,bi=new gr,xi=new I,Si=class e extends fe{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hi++}),this.uuid=ge(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(re(e)?li:ci)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new L().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return gi.makeRotationFromQuaternion(e),this.applyMatrix4(gi),this}rotateX(e){return gi.makeRotationX(e),this.applyMatrix4(gi),this}rotateY(e){return gi.makeRotationY(e),this.applyMatrix4(gi),this}rotateZ(e){return gi.makeRotationZ(e),this.applyMatrix4(gi),this}translate(e,t,n){return gi.makeTranslation(e,t,n),this.applyMatrix4(gi),this}scale(e,t,n){return gi.makeScale(e,t,n),this.applyMatrix4(gi),this}lookAt(e){return _i.lookAt(e),_i.updateMatrix(),this.applyMatrix4(_i.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(vi).negate(),this.translate(vi.x,vi.y,vi.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new ui(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&N(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new gr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)P(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];yi.setFromBufferAttribute(n),this.morphTargetsRelative?(xi.addVectors(this.boundingBox.min,yi.min),this.boundingBox.expandByPoint(xi),xi.addVectors(this.boundingBox.max,yi.max),this.boundingBox.expandByPoint(xi)):(this.boundingBox.expandByPoint(yi.min),this.boundingBox.expandByPoint(yi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&P(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new mi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)P(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new I,1/0);else if(e){let n=this.boundingSphere.center;if(yi.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];bi.setFromBufferAttribute(n),this.morphTargetsRelative?(xi.addVectors(yi.min,bi.min),yi.expandByPoint(xi),xi.addVectors(yi.max,bi.max),yi.expandByPoint(xi)):(yi.expandByPoint(bi.min),yi.expandByPoint(bi.max))}yi.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)xi.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(xi));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)xi.fromBufferAttribute(a,t),o&&(vi.fromBufferAttribute(e,t),xi.add(vi)),r=Math.max(r,n.distanceToSquared(xi))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&P(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){P(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new si(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new I,s[e]=new I;let l=new I,u=new I,d=new I,f=new Ce,p=new Ce,m=new Ce,h=new I,g=new I;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new I,b=new I,x=new I,S=new I;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new si(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new I,i=new I,a=new I,o=new I,s=new I,c=new I,l=new I,u=new I;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)xi.fromBufferAttribute(e,t),xi.normalize(),e.setXYZ(t,xi.x,xi.y,xi.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new si(a,r,i)}if(this.index===null)return N(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Ci=new I,wi=new I,Ti=new L,Ei=class{constructor(e=new I(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Ci.subVectors(n,t).cross(wi.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Ci),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Ti.getNormalMatrix(e),r=this.coplanarPoint(Ci).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},ea=0,ta=class extends fe{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:ea++}),this.uuid=ge(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new B(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=A,this.stencilZFail=A,this.stencilZPass=A,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){N(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?N(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new B().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Ei().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new Ce().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ce().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},na=new I,ra=new I,ia=new I,aa=new I,oa=class{constructor(e=new I,t=new I(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,na)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=na.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(na.copy(this.origin).addScaledVector(this.direction,t),na.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){ra.copy(e).add(t).multiplyScalar(.5),ia.copy(t).sub(e).normalize(),aa.copy(this.origin).sub(ra);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ia),o=aa.dot(this.direction),s=-aa.dot(ia),c=aa.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(ra).addScaledVector(ia,d),f}intersectSphere(e,t){if(e.radius<0)return null;na.subVectors(e.center,this.origin);let n=na.dot(this.direction),r=na.dot(na)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,na)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,ee,te,O,ne,k,A;if(y>=b&&y>=x?(w=s,D=u,O=p,A=g,s>=0?(S=c,C=l,T=d,E=f,ee=m,te=h,ne=_,k=v):(S=l,C=c,T=f,E=d,ee=h,te=m,ne=v,k=_)):b>=x?(w=c,D=d,O=m,A=_,c>=0?(S=l,C=s,T=f,E=u,ee=h,te=p,ne=v,k=g):(S=s,C=l,T=u,E=f,ee=p,te=h,ne=g,k=v)):(w=l,D=f,O=h,A=v,l>=0?(S=s,C=c,T=u,E=d,ee=p,te=m,ne=g,k=_):(S=c,C=s,T=d,E=u,ee=m,te=p,ne=_,k=g)),w===0)return null;let j=S/w,re=C/w,ie=1/w,ae=T-j*D,oe=E-re*D,M=ee-j*O,se=te-re*O,ce=ne-j*A,N=k-re*A,P=ce*se-N*M,le=ae*N-oe*ce,ue=M*oe-se*ae;if(r){if(P<0||le<0||ue<0)return null}else if((P<0||le<0||ue<0)&&(P>0||le>0||ue>0))return null;let de=P+le+ue;if(de===0)return null;let fe=ie*(P*D+le*O+ue*A);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},sa=class extends ta{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new B(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new en,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ca=new vt,la=new oa,ua=new mi,da=new I,fa=new I,pa=new I,ma=new I,ha=new I,ga=new I,_a=new I,va=new I,ya=class extends vn{constructor(e=new Si,t=new sa){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){ga.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(ha.fromBufferAttribute(s,e),a?ga.addScaledVector(ha,r):ga.addScaledVector(ha.sub(t),r))}t.add(ga)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ua.copy(n.boundingSphere),ua.applyMatrix4(i),la.copy(e.ray).recast(e.near),ua.containsPoint(la.origin)===!1&&(la.intersectSphere(ua,da)===null||la.origin.distanceToSquared(da)>(e.far-e.near)**2)||(ca.copy(i).invert(),la.copy(e.ray).applyMatrix4(ca),(n.boundingBox===null||la.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,la)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=xa(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=xa(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=xa(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=xa(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ba(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;va.copy(s),va.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(va);return c<n.near||c>n.far?null:{distance:c,point:va.clone(),object:e}}function xa(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,fa),e.getVertexPosition(c,pa),e.getVertexPosition(l,ma);let u=ba(e,t,n,r,fa,pa,ma,_a);if(u){let e=new I;hr.getBarycoord(_a,fa,pa,ma,e),i&&(u.uv=hr.getInterpolatedAttribute(i,s,c,l,e,new Ce)),a&&(u.uv1=hr.getInterpolatedAttribute(a,s,c,l,e,new Ce)),o&&(u.normal=hr.getInterpolatedAttribute(o,s,c,l,e,new I),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new I,materialIndex:0};hr.getNormal(fa,pa,ma,t.normal),u.face=t,u.barycoord=e}return u}var Sa=class extends pt{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ca=class extends si{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},wa=new vt,Ta=new vt,Ea=[],eo=new gr,to=new vt,no=new ya,ro=new mi,io=class extends ya{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ca(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,to)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new gr),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,wa),eo.copy(e.boundingBox).applyMatrix4(wa),this.boundingBox.union(eo)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new mi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,wa),ro.copy(e.boundingSphere).applyMatrix4(wa),this.boundingSphere.union(ro)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(no.geometry=this.geometry,no.material=this.material,no.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ro.copy(this.boundingSphere),ro.applyMatrix4(n),e.ray.intersectsSphere(ro)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,wa),Ta.multiplyMatrices(n,wa),no.matrixWorld=Ta,no.raycast(e,Ea);for(let e=0,n=Ea.length;e<n;e++){let n=Ea[e];n.instanceId=i,n.object=this,t.push(n)}Ea.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ca(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new Sa(new Float32Array(r*this.count),r,this.count,_,l));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},ao=new mi,oo=new Ce(.5,.5),so=new I,co=class{constructor(e=new Ei,t=new Ei,n=new Ei,r=new Ei,i=new Ei,a=new Ei){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=j,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ao.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ao.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ao)}intersectsSprite(e){return ao.center.set(0,0,0),ao.radius=.7071067811865476+oo.distanceTo(e.center),ao.applyMatrix4(e.matrixWorld),this.intersectsSphere(ao)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(so.x=r.normal.x>0?e.max.x:e.min.x,so.y=r.normal.y>0?e.max.y:e.min.y,so.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(so)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},lo=new vt,uo=class e{constructor(){this.coordinateSystem=j,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];lo.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new co),n[e].setFromProjectionMatrix(lo,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new co),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},fo=class extends pt{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},po=class extends pt{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},mo=class extends pt{constructor(e,t,n=c,i,a,o,s=r,l=r,u,d=h,f=1){if(d!==1026&&d!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:f},i,a,o,s,l,d,n,u),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new lt(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},ho=class extends mo{constructor(e,t=c,n=301,i,a,o=r,s=r,l,u=h){let d={width:e,height:e,depth:1},f=[d,d,d,d,d,d];super(e,e,t,n,i,a,o,s,l,u),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},go=class extends pt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},_o=class e extends Si{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new ui(c,3)),this.setAttribute(`normal`,new ui(l,3)),this.setAttribute(`uv`,new ui(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new I;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},vo=class e extends Si{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new I,_=new I,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new ui(u,3)),this.setAttribute(`normal`,new ui(d,3)),this.setAttribute(`uv`,new ui(f,2));function _(n){let i=p,a=new Ce,m=new I,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},yo=class e extends vo{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},bo=class e extends Si{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new I,r=new I,i=new I;for(let a=0;a<t.length;a+=3)l(t[a+0],n),l(t[a+1],r),l(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new I;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new I;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=f(e)/2/Math.PI+.5,r=p(e)/Math.PI+.5;a.push(n,1-r)}u(),s()}(),this.setAttribute(`position`,new ui(i,3)),this.setAttribute(`normal`,new ui(i.slice(),3)),this.setAttribute(`uv`,new ui(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(c(a[e][n+1]),c(a[e+1][n]),c(a[e][n])):(c(a[e][n+1]),c(a[e+1][n+1]),c(a[e+1][n]))}}function s(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function c(e){i.push(e.x,e.y,e.z)}function l(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function u(){let e=new I,t=new I,n=new I,r=new I,o=new Ce,s=new Ce,c=new Ce;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=f(r);d(o,u+0,e,p),d(s,u+2,t,p),d(c,u+4,n,p)}}function d(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function f(e){return Math.atan2(e.z,-e.x)}function p(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},xo=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){N(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new Ce:new I);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new I,r=[],i=[],a=[],o=new I,s=new vt;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new I)}i[0]=new I,a[0]=new I;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(F(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(F(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}};function So(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+function(e,t){return 3*(1-e)*e*e*t}(e,r)+function(e,t){return e*e*e*t}(e,i)}var Co=class extends xo{constructor(e=new I,t=new I,n=new I,r=new I){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new I){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(So(e,r.x,i.x,a.x,o.x),So(e,r.y,i.y,a.y,o.y),So(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},wo=class e extends bo{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},To=class e extends bo{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Eo=class e extends Si{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new ui(p,3)),this.setAttribute(`normal`,new ui(m,3)),this.setAttribute(`uv`,new ui(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},es=class e extends bo{constructor(e=1,t=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],e,t),this.type=`TetrahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}};function ts(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(rs(i))i.isRenderTargetTexture?(N(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(rs(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function ns(e){let t={};for(let n=0;n<e.length;n++){let r=ts(e[n]);for(let e in r)t[e]=r[e]}return t}function rs(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function is(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function as(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:rt.workingColorSpace}var os={clone:ts,merge:ns},ss=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,cs=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ls=class extends ta{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ss,this.fragmentShader=cs,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ts(e.uniforms),this.uniformsGroups=is(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new B().setHex(r.value);break;case`v2`:this.uniforms[n].value=new Ce().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new I().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new mt().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new L().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new vt().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},us=class extends ls{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ds=class extends ta{constructor(e){super(),this.isMeshPhongMaterial=!0,this.type=`MeshPhongMaterial`,this.color=new B(0xffffff),this.specular=new B(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new B(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Ce(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new en,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.specular.copy(e.specular),this.shininess=e.shininess,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},fs=class extends ta{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type=`MeshLambertMaterial`,this.color=new B(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new B(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Ce(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new en,this.combine=0,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ps=class extends ta{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},ms=class extends ta{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function hs(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function gs(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var _s=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},vs=class extends _s{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:E,endingEnd:E}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case D:i=e,o=2*t-n;break;case ee:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case D:a=e,s=2*n-t;break;case ee:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},ys=class extends _s{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},bs=class extends _s{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},xs=class extends _s{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=ws(n,t,g,y,r);i[p]=Ss(x,o,_,b,m)}return i}};function Ss(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Cs(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function ws(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Ss(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Cs(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Ts=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=hs(t,this.TimeBufferType),this.values=hs(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:hs(e.times,Array),values:hs(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),gs(e.settings)&&(n.settings={inTangents:hs(e.settings.inTangents,Array),outTangents:hs(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new bs(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new ys(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new vs(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new xs(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case S:t=this.InterpolantFactoryMethodDiscrete;break;case C:t=this.InterpolantFactoryMethodLinear;break;case w:t=this.InterpolantFactoryMethodSmooth;break;case T:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return N(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return S;case this.InterpolantFactoryMethodLinear:return C;case this.InterpolantFactoryMethodSmooth:return w;case this.InterpolantFactoryMethodBezier:return T}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;gs(this.settings)&&(Es(this.settings.inTangents,e),Es(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;gs(this.settings)&&(ec(this.settings.inTangents,e),ec(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(P(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(P(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){P(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){P(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ie(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){P(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===w,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,gs(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Es(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function ec(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Ts.prototype.ValueTypeName=``,Ts.prototype.TimeBufferType=Float32Array,Ts.prototype.ValueBufferType=Float32Array,Ts.prototype.DefaultInterpolation=C;var tc=class extends Ts{constructor(e,t,n){super(e,t,n)}};tc.prototype.ValueTypeName=`bool`,tc.prototype.ValueBufferType=Array,tc.prototype.DefaultInterpolation=S,tc.prototype.InterpolantFactoryMethodLinear=void 0,tc.prototype.InterpolantFactoryMethodSmooth=void 0;var nc=class extends Ts{constructor(e,t,n,r){super(e,t,n,r)}};nc.prototype.ValueTypeName=`color`;var rc=class extends Ts{constructor(e,t,n,r){super(e,t,n,r)}};rc.prototype.ValueTypeName=`number`;var ic=class extends _s{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)we.slerpFlat(i,0,a,c-o,a,c,s);return i}},ac=class extends Ts{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new ic(this.times,this.values,this.getValueSize(),e)}};ac.prototype.ValueTypeName=`quaternion`,ac.prototype.InterpolantFactoryMethodSmooth=void 0;var oc=class extends Ts{constructor(e,t,n){super(e,t,n)}};oc.prototype.ValueTypeName=`string`,oc.prototype.ValueBufferType=Array,oc.prototype.DefaultInterpolation=S,oc.prototype.InterpolantFactoryMethodLinear=void 0,oc.prototype.InterpolantFactoryMethodSmooth=void 0;var sc=class extends Ts{constructor(e,t,n,r){super(e,t,n,r)}};sc.prototype.ValueTypeName=`vector`;var cc=class extends vn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new B(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},lc=class extends cc{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(vn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new B(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},uc=new vt,dc=new I,fc=new I,pc=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ce(512,512),this.mapType=o,this.map=null,this.mapPass=null,this.matrix=new vt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new co,this._frameExtents=new Ce(1,1),this._viewportCount=1,this._viewports=[new mt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;dc.setFromMatrixPosition(e.matrixWorld),t.position.copy(dc),fc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(fc),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){uc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(uc,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(uc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},mc=new I,hc=new we,gc=new I,_c=class extends vn{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new vt,this.projectionMatrix=new vt,this.projectionMatrixInverse=new vt,this.coordinateSystem=j,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(mc,hc,gc),gc.x===1&&gc.y===1&&gc.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mc,hc,gc.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(mc,hc,gc),gc.x===1&&gc.y===1&&gc.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(mc,hc,gc.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},vc=new I,yc=new Ce,bc=new Ce,xc=class extends _c{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=he*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(me*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return he*2*Math.atan(Math.tan(me*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){vc.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(vc.x,vc.y).multiplyScalar(-e/vc.z),vc.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(vc.x,vc.y).multiplyScalar(-e/vc.z)}getViewSize(e,t){return this.getViewBounds(e,yc,bc),t.subVectors(bc,yc)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(me*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Sc=class extends pc{constructor(){super(new xc(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=he*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Cc=class extends cc{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(vn.DEFAULT_UP),this.updateMatrix(),this.target=new vn,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new Sc}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},wc=class extends _c{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Tc=class extends pc{constructor(){super(new wc(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ec=class extends cc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(vn.DEFAULT_UP),this.updateMatrix(),this.target=new vn,this.shadow=new Tc}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},el=class extends cc{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},tl=-90,nl=1,rl=class extends vn{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new xc(tl,nl,e,t);r.layers=this.layers,this.add(r);let i=new xc(tl,nl,e,t);i.layers=this.layers,this.add(i);let a=new xc(tl,nl,e,t);a.layers=this.layers,this.add(a);let o=new xc(tl,nl,e,t);o.layers=this.layers,this.add(o);let s=new xc(tl,nl,e,t);s.layers=this.layers,this.add(s);let c=new xc(tl,nl,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},il=class extends xc{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},al=RegExp(`[\\[\\]\\.:\\/]`,`g`),ol=`[^\\[\\]\\.:\\/]`,sl=`((?:WC+[\\/:])*)`.replace(`WC`,ol),cl=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,ol),ll=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,ol),ul=RegExp(`^`+sl+`([^\\[\\]:\\/]+)?`+cl+ll+`$`),dl=[`material`,`materials`,`bones`,`map`],fl=class{constructor(e,t,n){let r=n||pl.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},pl=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(al,``)}static parseTrackName(e){let t=ul.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);dl.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){N(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){P(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){P(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){P(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){P(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){P(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){P(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){P(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){P(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){P(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){P(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};pl.Composite=fl,pl.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},pl.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},pl.prototype.GetterByBindingType=[pl.prototype._getValue_direct,pl.prototype._getValue_array,pl.prototype._getValue_arrayElement,pl.prototype._getValue_toArray],pl.prototype.SetterByBindingTypeAndVersioning=[[pl.prototype._setValue_direct,pl.prototype._setValue_direct_setNeedsUpdate,pl.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[pl.prototype._setValue_array,pl.prototype._setValue_array_setNeedsUpdate,pl.prototype._setValue_array_setMatrixWorldNeedsUpdate],[pl.prototype._setValue_arrayElement,pl.prototype._setValue_arrayElement_setNeedsUpdate,pl.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[pl.prototype._setValue_fromArray,pl.prototype._setValue_fromArray_setNeedsUpdate,pl.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function ml(e,t,n,r){let i=hl(r);switch(n){case 1021:return e*t;case _:case v:return e*t/i.components*i.byteLength;case y:case b:return e*t*2/i.components*i.byteLength;case 1022:return e*t*3/i.components*i.byteLength;case m:case x:return e*t*4/i.components*i.byteLength;case 33776:case 33777:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(e,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(e,8)*Math.max(t,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37490:case 37491:case 37808:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(e/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(e/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function hl(e){switch(e){case o:case 1010:return{byteLength:1,components:1};case s:case 1011:case u:return{byteLength:2,components:1};case d:case f:return{byteLength:2,components:4};case c:case 1013:case l:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?N(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function gl(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function _l(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var vl={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},V={common:{diffuse:{value:new B(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new L},alphaMap:{value:null},alphaMapTransform:{value:new L},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new L}},envmap:{envMap:{value:null},envMapRotation:{value:new L},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new L}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new L}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new L},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new L},normalScale:{value:new Ce(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new L},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new L}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new L}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new L}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new B(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new B(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new L},alphaTest:{value:0},uvTransform:{value:new L}},sprite:{diffuse:{value:new B(0xffffff)},opacity:{value:1},center:{value:new Ce(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new L},alphaMap:{value:null},alphaMapTransform:{value:new L},alphaTest:{value:0}}},yl={basic:{uniforms:ns([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.fog]),vertexShader:vl.meshbasic_vert,fragmentShader:vl.meshbasic_frag},lambert:{uniforms:ns([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.fog,V.lights,{emissive:{value:new B(0)},envMapIntensity:{value:1}}]),vertexShader:vl.meshlambert_vert,fragmentShader:vl.meshlambert_frag},phong:{uniforms:ns([V.common,V.specularmap,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.fog,V.lights,{emissive:{value:new B(0)},specular:{value:new B(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:vl.meshphong_vert,fragmentShader:vl.meshphong_frag},standard:{uniforms:ns([V.common,V.envmap,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.roughnessmap,V.metalnessmap,V.fog,V.lights,{emissive:{value:new B(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:vl.meshphysical_vert,fragmentShader:vl.meshphysical_frag},toon:{uniforms:ns([V.common,V.aomap,V.lightmap,V.emissivemap,V.bumpmap,V.normalmap,V.displacementmap,V.gradientmap,V.fog,V.lights,{emissive:{value:new B(0)}}]),vertexShader:vl.meshtoon_vert,fragmentShader:vl.meshtoon_frag},matcap:{uniforms:ns([V.common,V.bumpmap,V.normalmap,V.displacementmap,V.fog,{matcap:{value:null}}]),vertexShader:vl.meshmatcap_vert,fragmentShader:vl.meshmatcap_frag},points:{uniforms:ns([V.points,V.fog]),vertexShader:vl.points_vert,fragmentShader:vl.points_frag},dashed:{uniforms:ns([V.common,V.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:vl.linedashed_vert,fragmentShader:vl.linedashed_frag},depth:{uniforms:ns([V.common,V.displacementmap]),vertexShader:vl.depth_vert,fragmentShader:vl.depth_frag},normal:{uniforms:ns([V.common,V.bumpmap,V.normalmap,V.displacementmap,{opacity:{value:1}}]),vertexShader:vl.meshnormal_vert,fragmentShader:vl.meshnormal_frag},sprite:{uniforms:ns([V.sprite,V.fog]),vertexShader:vl.sprite_vert,fragmentShader:vl.sprite_frag},background:{uniforms:{uvTransform:{value:new L},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:vl.background_vert,fragmentShader:vl.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new L}},vertexShader:vl.backgroundCube_vert,fragmentShader:vl.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:vl.cube_vert,fragmentShader:vl.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:vl.equirect_vert,fragmentShader:vl.equirect_frag},distance:{uniforms:ns([V.common,V.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:vl.distance_vert,fragmentShader:vl.distance_frag},shadow:{uniforms:ns([V.lights,V.fog,{color:{value:new B(0)},opacity:{value:1}}]),vertexShader:vl.shadow_vert,fragmentShader:vl.shadow_frag}};yl.physical={uniforms:ns([yl.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new L},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new L},clearcoatNormalScale:{value:new Ce(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new L},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new L},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new L},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new L},sheen:{value:0},sheenColor:{value:new B(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new L},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new L},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new L},transmissionSamplerSize:{value:new Ce},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new L},attenuationDistance:{value:0},attenuationColor:{value:new B(0)},specularColor:{value:new B(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new L},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new L},anisotropyVector:{value:new Ce},anisotropyMap:{value:null},anisotropyMapTransform:{value:new L}}]),vertexShader:vl.meshphysical_vert,fragmentShader:vl.meshphysical_frag};var bl={r:0,b:0,g:0},xl=new vt,Sl=new L;Sl.set(-1,0,0,0,1,0,0,0,1);function Cl(e,t,n,r,i,a){let o=new B(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t,r){t.getRGB(bl,as(e)),n.buffers.color.setClear(bl.r,bl.g,bl.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,m(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,m(o,s)},render:function(t){let r=!1,i=p(t);i===null?m(o,s):i&&i.isColor&&(m(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new ya(new _o(1,1,1),new ls({name:`BackgroundCubeMaterial`,uniforms:ts(yl.backgroundCube.uniforms),vertexShader:yl.backgroundCube.vertexShader,fragmentShader:yl.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(xl.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Sl),l.material.toneMapped=rt.getTransfer(i.colorSpace)!==k,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new ya(new Eo(2,2),new ls({name:`BackgroundMaterial`,uniforms:ts(yl.background.uniforms),vertexShader:yl.background.vertexShader,fragmentShader:yl.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=rt.getTransfer(i.colorSpace)!==k,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}}}function wl(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function Tl(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function El(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(N(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&N(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&N(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function eu(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Ei,s=new L,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var tu=class extends ht{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new fo(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new _o(5,5,5),a=new ls({name:`CubemapFromEquirect`,uniforms:ts(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});a.uniforms.tEquirect.value=t;let o=new ya(r,a),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=i),new rl(1,10,this).update(e,o),t.minFilter=s,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},nu=256,ru=3,iu=20,au=256,ou=16,su=3,cu=new I,lu=new B,uu=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new rl(1,10,null),this._boxMesh=new ya(new _o(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=cu}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(lu));let h=new rl(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=_u(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=gu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(nu,ye(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?nu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=du(e,!1,!1),n=Math.log2(e)-ru;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=du(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=_u()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=gu()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=pu(),this._integrationMaterial=mu());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/ou);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-su)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(au*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=hu());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function du(e,t,n){return new tu(e,{minFilter:a,generateMipmaps:t,type:u,colorSpace:O,depthBuffer:n})}function fu(e,t,n){return new ls({name:e,uniforms:t,vertexShader:vl.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function pu(){return fu(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${au}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function mu(){return fu(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ou}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function hu(){return fu(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${iu}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function gu(){return fu(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function _u(){return fu(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function vu(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new tu(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new uu(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new uu(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function yu(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&le(`WebGLRenderer: `+e+` extension not supported.`),t}}}function bu(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?li:ci)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function xu(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Su(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:P(`WebGLInfo: Unknown draw mode:`,r)}}}}function Cu(e,t,n){let r=new WeakMap,i=new mt;return{update:function(a,o,s){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u===void 0?0:u.length,f=r.get(o);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],u=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new gt(g,m,h,d);_.type=l,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let r=s[t],o=c[t],l=u[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(l,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=l.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new Ce(m,h)},r.set(o,f);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}}}function wu(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var Tu={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Eu(e,t,n,r,i,a){let o=new ht(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,d=new Si;d.setAttribute(`position`,new ui([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute(`uv`,new ui([0,2,0,0,2,0],2));let f=new us({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),m=new ya(d,f),h=new wc(-1,1,1,-1,0,1),_=null,v=null,y=!1,b,x=null,S=[],C=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<S.length;n++){let r=S[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){S=e,C=S.length>0&&S[0].isRenderPass===!0;let t=o.width,n=o.height;S.length>0&&s===null&&(s=new ht(t,n,{type:u,depthBuffer:!1,stencilBuffer:!1}),c=new ht(t,n,{type:u,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&S.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new mo(t,n),a===!0&&(l.format=g,l.type=p)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<S.length;e++){let i=S[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(y||e.toneMapping===0&&S.length===0)return!1;if(x=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return C===!1&&e.setRenderTarget(o),b=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return C},this.end=function(e,t){e.toneMapping=b,y=!0;let n=o,r=s;for(let i=0;i<S.length;i++){let a=S[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(_!==e.outputColorSpace||v!==e.toneMapping){_=e.outputColorSpace,v=e.toneMapping,f.defines={},rt.getTransfer(_)===`srgb`&&(f.defines.SRGB_TRANSFER=``);let t=Tu[v];t&&(f.defines[t]=``),f.needsUpdate=!0}f.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(x),e.render(m,h),x=null,y=!1},this.isCompositing=function(){return y},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),d.dispose(),f.dispose()}}var ed=new pt,td=new mo(1,1),nd=new ho(1),rd=new gt,id=new _t,ad=new fo,od=[],sd=[],cd=new Float32Array(16),ld=new Float32Array(9),ud=new Float32Array(4);function dd(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=od[i];if(a===void 0&&(a=new Float32Array(i),od[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function fd(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function pd(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function md(e,t){let n=sd[t];n===void 0&&(n=new Int32Array(t),sd[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function hd(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function gd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fd(n,t))return;e.uniform2fv(this.addr,t),pd(n,t)}}function _d(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(fd(n,t))return;e.uniform3fv(this.addr,t),pd(n,t)}}function vd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fd(n,t))return;e.uniform4fv(this.addr,t),pd(n,t)}}function yd(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fd(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),pd(n,t)}else{if(fd(n,r))return;ud.set(r),e.uniformMatrix2fv(this.addr,!1,ud),pd(n,r)}}function bd(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fd(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),pd(n,t)}else{if(fd(n,r))return;ld.set(r),e.uniformMatrix3fv(this.addr,!1,ld),pd(n,r)}}function xd(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(fd(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),pd(n,t)}else{if(fd(n,r))return;cd.set(r),e.uniformMatrix4fv(this.addr,!1,cd),pd(n,r)}}function Sd(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Cd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fd(n,t))return;e.uniform2iv(this.addr,t),pd(n,t)}}function wd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(fd(n,t))return;e.uniform3iv(this.addr,t),pd(n,t)}}function Td(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fd(n,t))return;e.uniform4iv(this.addr,t),pd(n,t)}}function Ed(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function ef(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(fd(n,t))return;e.uniform2uiv(this.addr,t),pd(n,t)}}function tf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(fd(n,t))return;e.uniform3uiv(this.addr,t),pd(n,t)}}function nf(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(fd(n,t))return;e.uniform4uiv(this.addr,t),pd(n,t)}}function rf(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function af(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?rf(td):ed,n.setTexture2D(t||a,i)}function of(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||id,i)}function sf(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?rf(nd):ad,n.setTextureCube(t||a,i)}function cf(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||rd,i)}function lf(e){switch(e){case 5126:return hd;case 35664:return gd;case 35665:return _d;case 35666:return vd;case 35674:return yd;case 35675:return bd;case 35676:return xd;case 5124:case 35670:return Sd;case 35667:case 35671:return Cd;case 35668:case 35672:return wd;case 35669:case 35673:return Td;case 5125:return Ed;case 36294:return ef;case 36295:return tf;case 36296:return nf;case 35678:case 36198:case 36298:case 36306:case 35682:return af;case 35679:case 36299:case 36307:return of;case 35680:case 36300:case 36308:case 36293:return sf;case 36289:case 36303:case 36311:case 36292:return cf}}function uf(e,t){e.uniform1fv(this.addr,t)}function df(e,t){let n=dd(t,this.size,2);e.uniform2fv(this.addr,n)}function ff(e,t){let n=dd(t,this.size,3);e.uniform3fv(this.addr,n)}function pf(e,t){let n=dd(t,this.size,4);e.uniform4fv(this.addr,n)}function mf(e,t){let n=dd(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function hf(e,t){let n=dd(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function gf(e,t){let n=dd(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function _f(e,t){e.uniform1iv(this.addr,t)}function vf(e,t){e.uniform2iv(this.addr,t)}function yf(e,t){e.uniform3iv(this.addr,t)}function bf(e,t){e.uniform4iv(this.addr,t)}function xf(e,t){e.uniform1uiv(this.addr,t)}function Sf(e,t){e.uniform2uiv(this.addr,t)}function Cf(e,t){e.uniform3uiv(this.addr,t)}function wf(e,t){e.uniform4uiv(this.addr,t)}function Tf(e,t,n){let r=this.cache,i=t.length,a=md(n,i),o;fd(r,a)||(e.uniform1iv(this.addr,a),pd(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?rf(td):ed;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Ef(e,t,n){let r=this.cache,i=t.length,a=md(n,i);fd(r,a)||(e.uniform1iv(this.addr,a),pd(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||id,a[e])}function ep(e,t,n){let r=this.cache,i=t.length,a=md(n,i),o;fd(r,a)||(e.uniform1iv(this.addr,a),pd(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?rf(nd):ad;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function tp(e,t,n){let r=this.cache,i=t.length,a=md(n,i);fd(r,a)||(e.uniform1iv(this.addr,a),pd(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||rd,a[e])}function np(e){switch(e){case 5126:return uf;case 35664:return df;case 35665:return ff;case 35666:return pf;case 35674:return mf;case 35675:return hf;case 35676:return gf;case 5124:case 35670:return _f;case 35667:case 35671:return vf;case 35668:case 35672:return yf;case 35669:case 35673:return bf;case 5125:return xf;case 36294:return Sf;case 36295:return Cf;case 36296:return wf;case 35678:case 36198:case 36298:case 36306:case 35682:return Tf;case 35679:case 36299:case 36307:return Ef;case 35680:case 36300:case 36308:case 36293:return ep;case 36289:case 36303:case 36311:case 36292:return tp}}var rp=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=lf(t.type)}},ip=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=np(t.type)}},ap=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},op=/(\w+)(\])?(\[|\.)?/g;function sp(e,t){e.seq.push(t),e.map[t.id]=t}function cp(e,t,n){let r=e.name,i=r.length;for(op.lastIndex=0;;){let a=op.exec(r),o=op.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){sp(n,l===void 0?new rp(s,e,t):new ip(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new ap(s),sp(n,e)),n=e}}}var lp=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);cp(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function up(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var dp=37297,fp=0;function pp(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var mp=new L;function hp(e){rt._getMatrix(mp,rt.workingColorSpace,e);let t=`mat3( ${mp.elements.map(e=>e.toFixed(4))} )`;switch(rt.getTransfer(e)){case ne:return[t,`LinearTransferOETF`];case k:return[t,`sRGBTransferOETF`];default:return N(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function gp(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+pp(e.getShaderSource(t),r)}return i}var _p={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},vp=new I;function yp(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function bp(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function xp(e){return e!==``}function Sp(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Cp(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var wp=/^[ \t]*#include +<([\w\d./]+)>/gm;function Tp(e){return e.replace(wp,Ep)}function Ep(e,t){let n=vl[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Tp(n)}var em=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function tm(e){return e.replace(em,nm)}function nm(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function rm(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var im={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},am={302:`ENVMAP_MODE_REFRACTION`},om={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function sm(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return im[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:am[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:om[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(xp).join(`
`),p=yp(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(xp).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(xp).join(`
`)).length>0&&(g+=`
`)):(h=[rm(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(xp).join(`
`),g=[rm(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:vl.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=_p[t];return n===void 0?(N(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,vl.colorspace_pars_fragment,function(e,t){let n=hp(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(rt.getLuminanceCoefficients(vp),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${vp.x.toFixed(4)}, ${vp.y.toFixed(4)}, ${vp.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(xp).join(`
`)),o=Tp(o),o=Sp(o,n),o=Cp(o,n),s=Tp(s),s=Sp(s,n),s=Cp(s,n),o=tm(o),s=tm(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=up(i,i.VERTEX_SHADER,v),x=up(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=gp(i,b,`vertex`),n=gp(i,x,`fragment`);P(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):N(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new lp(i,m),w=bp(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,dp)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=fp++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var cm=0,lm=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new um(e),t.set(e,n)),n}},um=class{constructor(e){this.id=cm++,this.code=e,this.usedTimes=0}};function dm(e,t,n,r,i,a){let o=new tn,s=new lm,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function h(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&N(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,ee,te,O;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=yl[S];D=e.vertexShader,ee=e.fragmentShader}else{D=i.vertexShader,ee=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),te=e.id,O=t.id}let ne=e.getRenderTarget(),k=e.state.buffers.depth.getReversed(),A=m.isInstancedMesh===!0,j=m.isBatchedMesh===!0,re=!!i.map,ie=!!i.matcap,ae=!!x,oe=ae&&x.isPMREMTexture===!0,M=!!i.aoMap,se=!!i.lightMap,ce=!!i.bumpMap&&i.wireframe===!1,P=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,de=!!i.metalnessMap,fe=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.diffuseRoughness>0,ge=i.dispersion>0,F=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=pe&&!!i.anisotropyMap,xe=me&&!!i.clearcoatMap,Se=me&&!!i.clearcoatNormalMap,Ce=me&&!!i.clearcoatRoughnessMap,we=he&&!!i.diffuseRoughnessMap,I=_e&&!!i.iridescenceMap,Te=_e&&!!i.iridescenceThicknessMap,Ee=ve&&!!i.sheenColorMap,L=ve&&!!i.sheenRoughnessMap,et=!!i.specularMap,tt=!!i.specularColorMap,nt=!!i.specularIntensityMap,it=ye&&!!i.transmissionMap,at=ye&&!!i.thicknessMap,ot=!!i.gradientMap,st=!!i.alphaMap,ct=i.alphaTest>0,lt=!!i.alphaHash,ut=!!i.extensions,dt=0;i.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(dt=e.toneMapping);let ft=oe?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,pt={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:ee,defines:i.defines,customVertexShaderID:te,customFragmentShaderID:O,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:j,batchingColor:j&&m._colorsTexture!==null,instancing:A,instancingColor:A&&m.instanceColor!==null,instancingMorph:A&&m.morphTexture!==null,outputColorSpace:ne===null?e.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:rt.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:re,matcap:ie,envMap:ae,envMapMode:ae&&x.mapping,envMapPMREM:oe,envMapMaxLod:oe?ft.length-1:null,envMapSize:oe?ft[0].width:null,aoMap:M,lightMap:se,bumpMap:ce,normalMap:P,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:P&&i.normalMapType===1,normalMapTangentSpace:P&&i.normalMapType===0,packedNormalMap:P&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:de,roughnessMap:fe,anisotropy:pe,anisotropyMap:be,clearcoat:me,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:he,diffuseRoughnessMap:we,dispersion:ge,retroreflection:F,iridescence:_e,iridescenceMap:I,iridescenceThicknessMap:Te,sheen:ve,sheenColorMap:Ee,sheenRoughnessMap:L,specularMap:et,specularColorMap:tt,specularIntensityMap:nt,transmission:ye,transmissionMap:it,thicknessMap:at,gradientMap:ot,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:st,alphaTest:ct,alphaHash:lt,combine:i.combine,mapUv:re&&p(i.map.channel),aoMapUv:M&&p(i.aoMap.channel),lightMapUv:se&&p(i.lightMap.channel),bumpMapUv:ce&&p(i.bumpMap.channel),normalMapUv:P&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:ue&&p(i.emissiveMap.channel),metalnessMapUv:de&&p(i.metalnessMap.channel),roughnessMapUv:fe&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:I&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:L&&p(i.sheenRoughnessMap.channel),specularMapUv:et&&p(i.specularMap.channel),specularColorMapUv:tt&&p(i.specularColorMap.channel),specularIntensityMapUv:nt&&p(i.specularIntensityMap.channel),transmissionMapUv:it&&p(i.transmissionMap.channel),thicknessMapUv:at&&p(i.thicknessMap.channel),alphaMapUv:st&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(P||pe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(re||st),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&P===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:k,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:dt,decodeVideoTexture:re&&i.map.isVideoTexture===!0&&rt.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&rt.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ut&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ut&&i.extensions.multiDraw===!0||j)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return pt.vertexUv1s=c.has(1),pt.vertexUv2s=c.has(2),pt.vertexUv3s=c.has(3),c.clear(),pt},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(m(n,t),h(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=yl[t];n=os.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new sm(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function fm(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function pm(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function mm(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function hm(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||pm),r.length>1&&r.sort(t||mm),i.length>1&&i.sort(t||mm)}}}function gm(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new hm,e.set(t,[i])):n>=r.length?(i=new hm,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function _m(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new I,color:new B};break;case`SpotLight`:n={position:new I,direction:new I,color:new B,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new I,color:new B,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new I,skyColor:new B,groundColor:new B};break;case`RectAreaLight`:n={color:new B,position:new I,halfWidth:new I,halfHeight:new I}}return e[t.id]=n,n}}}function vm(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ce};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ce,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var ym=0;function bm(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function xm(e){let t=new _m,n=vm(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new I);let i=new I,a=new vt,o=new vt;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(bm);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=V.LTC_FLOAT_1,r.rectAreaLTC2=V.LTC_FLOAT_2):(r.rectAreaLTC1=V.LTC_HALF_1,r.rectAreaLTC2=V.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=ym++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function Sm(e){let t=new xm(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function Cm(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Sm(e),t.set(n,[a])):r>=i.length?(a=new Sm(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var wm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Tm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Em=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],eh=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],th=new vt,nh=new I,rh=new I;function ih(e,t,n){let a=new co,o=new Ce,s=new Ce,d=new mt,f=new ps,p=new ms,m={},g=n.maxTextureSize,_={0:1,1:0,2:2},v=new ls({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ce},radius:{value:4}},vertexShader:wm,fragmentShader:Tm}),b=v.clone();b.defines.HORIZONTAL_PASS=1;let x=new Si;x.setAttribute(`position`,new si(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new ya(x,v),C=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let w=this.type;this.render=function(t,n,f){if(C.enabled===!1||C.autoUpdate===!1&&C.needsUpdate===!1||t.length===0)return;this.type===2&&(N(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let p=e.getRenderTarget(),m=e.getActiveCubeFace(),_=e.getActiveMipmapLevel(),v=e.state;v.setBlending(0),v.buffers.depth.getReversed()===!0?v.buffers.color.setClear(0,0,0,0):v.buffers.color.setClear(1,1,1,1),v.buffers.depth.setTest(!0),v.setScissorTest(!1);let b=w!==this.type;b&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let p=0,m=t.length;p<m;p++){let m=t[p],_=m.shadow;if(_===void 0){N(`WebGLShadowMap:`,m,`has no shadow.`);continue}if(_.autoUpdate===!1&&_.needsUpdate===!1)continue;o.copy(_.mapSize);let x=_.getFrameExtents();o.multiply(x),s.copy(_.mapSize),(o.x>g||o.y>g)&&(o.x>g&&(s.x=Math.floor(g/x.x),o.x=s.x*x.x,_.mapSize.x=s.x),o.y>g&&(s.y=Math.floor(g/x.y),o.y=s.y*x.y,_.mapSize.y=s.y));let S=e.state.buffers.depth.getReversed();if(_.camera._reversedDepth=S,_.map===null||b===!0){if(_.map!==null&&(_.map.depthTexture!==null&&(_.map.depthTexture.dispose(),_.map.depthTexture=null),_.map.dispose()),this.type===3){if(m.isPointLight){N(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}_.map=new ht(o.x,o.y,{format:y,type:u,minFilter:i,magFilter:i,generateMipmaps:!1}),_.map.texture.name=m.name+`.shadowMap`,_.map.depthTexture=new mo(o.x,o.y,l),_.map.depthTexture.name=m.name+`.shadowMapDepth`,_.map.depthTexture.format=h,_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=r,_.map.depthTexture.magFilter=r}else m.isPointLight?(_.map=new tu(o.x),_.map.depthTexture=new ho(o.x,c)):(_.map=new ht(o.x,o.y),_.map.depthTexture=new mo(o.x,o.y,c)),_.map.depthTexture.name=m.name+`.shadowMap`,_.map.depthTexture.format=h,this.type===1?(_.map.depthTexture.compareFunction=S?518:515,_.map.depthTexture.minFilter=i,_.map.depthTexture.magFilter=i):(_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=r,_.map.depthTexture.magFilter=r);_.camera.updateProjectionMatrix()}_.map.isWebGLCubeRenderTarget!==!0&&(_.map.width!==o.x||_.map.height!==o.y)&&_.map.setSize(o.x,o.y);let C=_.map.isWebGLCubeRenderTarget?6:_.getViewportCount();m.isPointLight!==!0&&_.updateMatrices(m,f);let w=_.camera.layers.mask&0xfffffffe?_.camera.layers:f.layers;for(let t=0;t<C;t++){let r=_.getCamera(t);if(m.isPointLight){let e=_.camera,n=_.matrix,r=m.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),nh.setFromMatrixPosition(m.matrixWorld),e.position.copy(nh),rh.copy(e.position),rh.add(Em[t]),e.up.copy(eh[t]),e.lookAt(rh),e.updateMatrixWorld(),n.makeTranslation(-nh.x,-nh.y,-nh.z),th.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),_._frustum.setFromProjectionMatrix(th,e.coordinateSystem,e.reversedDepth)}if(_.map.isWebGLCubeRenderTarget)e.setRenderTarget(_.map,t),e.clear();else{t===0&&(e.setRenderTarget(_.map),e.clear());let n=_.getViewport(t);d.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),v.viewport(d)}a=_.getFrustum(t),D(n,f,r,m,w,this.type)}_.isPointLightShadow!==!0&&this.type===3&&T(_,f),_.needsUpdate=!1}w=this.type,C.needsUpdate=!1,e.setRenderTarget(p,m,_)};function T(n,r){let i=t.update(S);v.defines.VSM_SAMPLES!==n.blurSamples&&(v.defines.VSM_SAMPLES=n.blurSamples,b.defines.VSM_SAMPLES=n.blurSamples,v.needsUpdate=!0,b.needsUpdate=!0),n.mapPass===null?n.mapPass=new ht(o.x,o.y,{format:y,type:u}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),v.uniforms.shadow_pass.value=n.map.depthTexture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,v,S,null),b.uniforms.shadow_pass.value=n.mapPass.texture,b.uniforms.resolution.value.set(n.map.width,n.map.height),b.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,b,S,null)}function E(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?p:f,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=m[e];r===void 0&&(r={},m[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,ee)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?_[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function D(n,r,i,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(a))){n.modelViewMatrix.multiplyMatrices(i.matrixWorldInverse,n.matrixWorld);let a=t.update(n),s=n.material;if(Array.isArray(s)){let t=a.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=E(n,d,o,c);n.onBeforeShadow(e,n,r,i,a,t,u),e.renderBufferDirect(i,null,a,t,n,u),n.onAfterShadow(e,n,r,i,a,t,u)}}}else if(s.visible){let t=E(n,s,o,c);n.onBeforeShadow(e,n,r,i,a,t,null),e.renderBufferDirect(i,null,a,t,n,null),n.onAfterShadow(e,n,r,i,a,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)D(l[e],r,i,o,s,c)}function ee(e){e.target.removeEventListener(`dispose`,ee);for(let t in m){let n=m[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function ah(e,t){let n=new function(){let t=!1,n=new mt,r=null,i=new mt(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):N(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=de[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):N(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new B(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,ee=null,te=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),O=!1,ne=0,k=e.getParameter(e.VERSION);k.indexOf(`WebGL`)===-1?k.indexOf(`OpenGL ES`)!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),O=ne>=2):(ne=parseFloat(/^WebGL (\d)/.exec(k)[1]),O=ne>=1);let A=null,j={},re=e.getParameter(e.SCISSOR_BOX),ie=e.getParameter(e.VIEWPORT),ae=new mt().fromArray(re),oe=new mt().fromArray(ie);function M(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=M(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=M(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=M(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=M(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ce(e.DEPTH_TEST),r.setFunc(3),pe(!1),me(1),ce(e.CULL_FACE),fe(0);function ce(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function N(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function fe(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(N(e.BLEND),p=!1);else if(p===!1&&(ce(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:P(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:P(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:P(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:P(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(le[n],le[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function pe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function me(t){t===0?N(e.CULL_FACE):(ce(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function he(t,n,i){t?(ce(e.POLYGON_OFFSET_FILL),(D!==n||ee!==i)&&(D=n,ee=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):N(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ce,disable:N,bindFramebuffer:function(t,n){return l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,t===e.DRAW_FRAMEBUFFER&&(l[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(l[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:fe,setMaterial:function(t,a){t.side===2?N(e.CULL_FACE):ce(e.CULL_FACE);let o=t.side===1;a&&(o=!o),pe(o),t.blending===1&&t.transparent===!1?fe(0):fe(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),he(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):N(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:pe,setCullFace:me,setLineWidth:function(t){t!==E&&(O&&e.lineWidth(t),E=t)},setPolygonOffset:he,setScissorTest:function(t){t?ce(e.SCISSOR_TEST):N(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+te-1),A!==t&&(e.activeTexture(t),A=t)},bindTexture:function(t,n,r){r===void 0&&(r=A===null?e.TEXTURE0+te-1:A);let i=j[r];i===void 0&&(i={type:void 0,texture:void 0},j[r]=i),(i.type!==t||i.texture!==n)&&(A!==r&&(e.activeTexture(r),A=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=j[A];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){P(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){P(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){P(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){P(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){P(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){P(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){P(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){P(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){P(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){P(`WebGLState:`,e)}},scissor:function(t){ae.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ae.copy(t))},viewport:function(t){oe.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),oe.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},A=null,j={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new B(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,ee=null,ae.set(0,0,e.canvas.width,e.canvas.height),oe.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function oh(o,s,c,l,u,d,f){let p=s.has(`WEBGL_multisampled_render_to_texture`)?s.get(`WEBGL_multisampled_render_to_texture`):null,m=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),h=new Ce,_=new WeakMap,v=new Set,y,b=new WeakMap,x=new Set,S=new FinalizationRegistry(e=>x.delete(e)),C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):ae(`canvas`)}function T(e,t,n){let r=1,i=nt(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);y===void 0&&(y=w(n,a));let o=t?w(n,a):y;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),N(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&N(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(e){o.generateMipmap(e)}function ee(e){return e.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?o.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function te(e,t,n,r,i,a=!1){if(e!==null){if(o[e]!==void 0)return o[e];N(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let c;r&&((c=s.get(`EXT_texture_norm16`))||N(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=t;if(t===o.RED&&(n===o.FLOAT&&(l=o.R32F),n===o.HALF_FLOAT&&(l=o.R16F),n===o.UNSIGNED_BYTE&&(l=o.R8),n===o.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),n===o.SHORT&&c&&(l=c.R16_SNORM_EXT)),t===o.RED_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.R8UI),n===o.UNSIGNED_SHORT&&(l=o.R16UI),n===o.UNSIGNED_INT&&(l=o.R32UI),n===o.BYTE&&(l=o.R8I),n===o.SHORT&&(l=o.R16I),n===o.INT&&(l=o.R32I)),t===o.RG&&(n===o.FLOAT&&(l=o.RG32F),n===o.HALF_FLOAT&&(l=o.RG16F),n===o.UNSIGNED_BYTE&&(l=o.RG8),n===o.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),n===o.SHORT&&c&&(l=c.RG16_SNORM_EXT)),t===o.RG_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RG8UI),n===o.UNSIGNED_SHORT&&(l=o.RG16UI),n===o.UNSIGNED_INT&&(l=o.RG32UI),n===o.BYTE&&(l=o.RG8I),n===o.SHORT&&(l=o.RG16I),n===o.INT&&(l=o.RG32I)),t===o.RGB_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RGB8UI),n===o.UNSIGNED_SHORT&&(l=o.RGB16UI),n===o.UNSIGNED_INT&&(l=o.RGB32UI),n===o.BYTE&&(l=o.RGB8I),n===o.SHORT&&(l=o.RGB16I),n===o.INT&&(l=o.RGB32I)),t===o.RGBA_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RGBA8UI),n===o.UNSIGNED_SHORT&&(l=o.RGBA16UI),n===o.UNSIGNED_INT&&(l=o.RGBA32UI),n===o.BYTE&&(l=o.RGBA8I),n===o.SHORT&&(l=o.RGBA16I),n===o.INT&&(l=o.RGBA32I)),t===o.RGB&&(n===o.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),n===o.SHORT&&c&&(l=c.RGB16_SNORM_EXT),n===o.UNSIGNED_INT_5_9_9_9_REV&&(l=o.RGB9_E5),n===o.UNSIGNED_INT_10F_11F_11F_REV&&(l=o.R11F_G11F_B10F)),t===o.RGBA){let e=a?ne:rt.getTransfer(i);n===o.FLOAT&&(l=o.RGBA32F),n===o.HALF_FLOAT&&(l=o.RGBA16F),n===o.UNSIGNED_BYTE&&(l=e===`srgb`?o.SRGB8_ALPHA8:o.RGBA8),n===o.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),n===o.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),n===o.UNSIGNED_SHORT_4_4_4_4&&(l=o.RGBA4),n===o.UNSIGNED_SHORT_5_5_5_1&&(l=o.RGB5_A1)}return(l===o.R16F||l===o.R32F||l===o.RG16F||l===o.RG32F||l===o.RGBA16F||l===o.RGBA32F)&&s.get(`EXT_color_buffer_float`),l}function O(e,t){let n;return e?t===null||t===1014||t===1020?n=o.DEPTH24_STENCIL8:t===1015?n=o.DEPTH32F_STENCIL8:t===1012&&(n=o.DEPTH24_STENCIL8,N(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):t===null||t===1014||t===1020?n=o.DEPTH_COMPONENT24:t===1015?n=o.DEPTH_COMPONENT32F:t===1012&&(n=o.DEPTH_COMPONENT16),n}function k(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function A(e){let t=new WeakRef(e);l.get(e).__ref=t,x.add(t),S.register(e,t,t)}function j(e){let t=l.get(e).__ref;t!==void 0&&(x.delete(t),S.unregister(t))}function re(e){oe(e.target)}function ie(e){M(e.target)}function oe(e){e.removeEventListener(`dispose`,re),j(e),se(e),e.isVideoTexture&&_.delete(e),e.isHTMLTexture&&v.delete(e)}function M(e){e.removeEventListener(`dispose`,ie),j(e),le(e)}function se(e){let t=l.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=b.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&ce(e),Object.keys(r).length===0&&b.delete(n)}l.remove(e)}function ce(e){let t=l.get(e);o.deleteTexture(t.__webglTexture);let n=e.source,r=b.get(n);delete r[t.__cacheKey],f.memory.textures--}function le(e){let t=l.get(e);t.__depthDisposeCallback&&t.__depthDisposeCallback();let n=e.depthTexture;if(n&&n.renderTarget===e&&oe(n),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(t.__webglFramebuffer[e]))for(let n=0;n<t.__webglFramebuffer[e].length;n++)o.deleteFramebuffer(t.__webglFramebuffer[e][n]);else o.deleteFramebuffer(t.__webglFramebuffer[e]);t.__webglDepthbuffer&&o.deleteRenderbuffer(t.__webglDepthbuffer[e])}else{if(Array.isArray(t.__webglFramebuffer))for(let e=0;e<t.__webglFramebuffer.length;e++)o.deleteFramebuffer(t.__webglFramebuffer[e]);else o.deleteFramebuffer(t.__webglFramebuffer);if(t.__webglDepthbuffer&&o.deleteRenderbuffer(t.__webglDepthbuffer),t.__webglMultisampledFramebuffer&&o.deleteFramebuffer(t.__webglMultisampledFramebuffer),t.__webglColorRenderbuffer)for(let e=0;e<t.__webglColorRenderbuffer.length;e++)t.__webglColorRenderbuffer[e]&&o.deleteRenderbuffer(t.__webglColorRenderbuffer[e]);t.__webglDepthRenderbuffer&&o.deleteRenderbuffer(t.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,t=r.length;e<t;e++){let t=l.get(r[e]);t.__webglTexture&&(o.deleteTexture(t.__webglTexture),f.memory.textures--),l.remove(r[e])}l.remove(e)}let ue=0;function de(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function fe(e,t){let n=l.get(e);if(e.isVideoTexture&&function(e){let t=f.render.frame;_.get(e)!==t&&(_.set(e,t),e.update())}(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&n.__version!==e.version){let r=e.image;if(r===null)N(`WebGLRenderer: Texture marked for update but no image data found.`);else if(r.complete===!1)N(`WebGLRenderer: Texture marked for update but image is incomplete`);else{be(n,e,t);return}}else e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null);c.bindTexture(o.TEXTURE_2D,n.__webglTexture,o.TEXTURE0+t)}function pe(e,t){let n=l.get(e);e.version>0&&n.__version!==e.version?xe(n,e,t):c.bindTexture(o.TEXTURE_CUBE_MAP,n.__webglTexture,o.TEXTURE0+t)}let me={[e]:o.REPEAT,[t]:o.CLAMP_TO_EDGE,[n]:o.MIRRORED_REPEAT},he={[r]:o.NEAREST,1004:o.NEAREST_MIPMAP_NEAREST,1005:o.NEAREST_MIPMAP_LINEAR,[i]:o.LINEAR,1007:o.LINEAR_MIPMAP_NEAREST,[a]:o.LINEAR_MIPMAP_LINEAR},ge={512:o.NEVER,519:o.ALWAYS,513:o.LESS,515:o.LEQUAL,514:o.EQUAL,518:o.GEQUAL,516:o.GREATER,517:o.NOTEQUAL};function F(e,t){if(t.type===1015&&s.has(`OES_texture_float_linear`)===!1&&(t.magFilter===1006||t.magFilter===1007||t.magFilter===1005||t.magFilter===1008||t.minFilter===1006||t.minFilter===1007||t.minFilter===1005||t.minFilter===1008)&&N(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),o.texParameteri(e,o.TEXTURE_WRAP_S,me[t.wrapS]),o.texParameteri(e,o.TEXTURE_WRAP_T,me[t.wrapT]),(e===o.TEXTURE_3D||e===o.TEXTURE_2D_ARRAY)&&o.texParameteri(e,o.TEXTURE_WRAP_R,me[t.wrapR]),o.texParameteri(e,o.TEXTURE_MAG_FILTER,he[t.magFilter]),o.texParameteri(e,o.TEXTURE_MIN_FILTER,he[t.minFilter]),t.compareFunction&&(o.texParameteri(e,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(e,o.TEXTURE_COMPARE_FUNC,ge[t.compareFunction])),s.has(`EXT_texture_filter_anisotropic`)===!0){if(t.magFilter===1003||t.minFilter!==1005&&t.minFilter!==1008||t.type===1015&&s.has(`OES_texture_float_linear`)===!1)return;if(t.anisotropy>1||l.get(t).__currentAnisotropy){let n=s.get(`EXT_texture_filter_anisotropic`);o.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,u.getMaxAnisotropy())),l.get(t).__currentAnisotropy=t.anisotropy}}}function _e(e,t){let n=!1;e.__webglInit===void 0&&(e.__webglInit=!0,t.addEventListener(`dispose`,re),A(t));let r=t.source,i=b.get(r);i===void 0&&(i={},b.set(r,i));let a=de(t);if(a!==e.__cacheKey){i[a]===void 0&&(i[a]={texture:o.createTexture(),usedTimes:0},f.memory.textures++,n=!0),i[a].usedTimes++;let r=i[e.__cacheKey];r!==void 0&&(i[e.__cacheKey].usedTimes--,r.usedTimes===0&&ce(t)),e.__cacheKey=a,e.__webglTexture=i[a].texture}return n}function ve(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ye(e,t,n,r){let i=e.updateRanges;if(i.length===0)c.texSubImage2D(o.TEXTURE_2D,0,0,0,t.width,t.height,n,r,t.data);else{i.sort((e,t)=>e.start-t.start);let a=0;for(let e=1;e<i.length;e++){let n=i[a],r=i[e],o=n.start+n.count,s=ve(r.start,t.width,4),c=ve(n.start,t.width,4);r.start<=o+1&&s===c&&ve(r.start+r.count-1,t.width,4)===s?n.count=Math.max(n.count,r.start+r.count-n.start):(++a,i[a]=r)}i.length=a+1;let s=c.getParameter(o.UNPACK_ROW_LENGTH),l=c.getParameter(o.UNPACK_SKIP_PIXELS),u=c.getParameter(o.UNPACK_SKIP_ROWS);c.pixelStorei(o.UNPACK_ROW_LENGTH,t.width);for(let e=0,a=i.length;e<a;e++){let a=i[e],s=Math.floor(a.start/4),l=Math.ceil(a.count/4),u=s%t.width,d=Math.floor(s/t.width),f=l;c.pixelStorei(o.UNPACK_SKIP_PIXELS,u),c.pixelStorei(o.UNPACK_SKIP_ROWS,d),c.texSubImage2D(o.TEXTURE_2D,0,u,d,f,1,n,r,t.data)}e.clearUpdateRanges(),c.pixelStorei(o.UNPACK_ROW_LENGTH,s),c.pixelStorei(o.UNPACK_SKIP_PIXELS,l),c.pixelStorei(o.UNPACK_SKIP_ROWS,u)}}function be(e,t,n){let r=o.TEXTURE_2D;(t.isDataArrayTexture||t.isCompressedArrayTexture)&&(r=o.TEXTURE_2D_ARRAY),t.isData3DTexture&&(r=o.TEXTURE_3D);let i=_e(e,t),a=t.source;c.bindTexture(r,e.__webglTexture,o.TEXTURE0+n);let s=l.get(a);if(a.version!==s.__version||i===!0){if(c.activeTexture(o.TEXTURE0+n),!(typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap)){let e=rt.getPrimaries(rt.workingColorSpace),n=t.colorSpace===``?null:rt.getPrimaries(t.colorSpace),r=t.colorSpace===``||e===n?o.NONE:o.BROWSER_DEFAULT_WEBGL;c.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,t.flipY),c.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),c.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,r)}c.pixelStorei(o.UNPACK_ALIGNMENT,t.unpackAlignment);let e=T(t.image,!1,u.maxTextureSize);e=tt(t,e);let l=d.convert(t.format,t.colorSpace),f=d.convert(t.type),p=te(t.internalFormat,l,f,t.normalized,t.colorSpace,t.isVideoTexture);F(r,t);let m,h=t.mipmaps,_=t.isVideoTexture!==!0,y=s.__version===void 0||i===!0,b=a.dataReady,x=k(t,e);if(t.isDepthTexture)p=O(t.format===g,t.type),y&&(_?c.texStorage2D(o.TEXTURE_2D,1,p,e.width,e.height):c.texImage2D(o.TEXTURE_2D,0,p,e.width,e.height,0,l,f,null));else if(t.isDataTexture){if(h.length>0){_&&y&&c.texStorage2D(o.TEXTURE_2D,x,p,h[0].width,h[0].height);for(let e=0,t=h.length;e<t;e++)m=h[e],_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,f,m.data):c.texImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,l,f,m.data);t.generateMipmaps=!1}else _?(y&&c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height),b&&ye(t,e,l,f)):c.texImage2D(o.TEXTURE_2D,0,p,e.width,e.height,0,l,f,e.data)}else if(t.isCompressedTexture){if(t.isCompressedArrayTexture){_&&y&&c.texStorage3D(o.TEXTURE_2D_ARRAY,x,p,h[0].width,h[0].height,e.depth);for(let n=0,r=h.length;n<r;n++)if(m=h[n],t.format!==1023){if(l!==null){if(_){if(b){if(t.layerUpdates.size>0){let e=ml(m.width,m.height,t.format,t.type);for(let r of t.layerUpdates){let t=m.data.subarray(r*e/m.data.BYTES_PER_ELEMENT,(r+1)*e/m.data.BYTES_PER_ELEMENT);c.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,r,m.width,m.height,1,l,t)}}else c.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,0,m.width,m.height,e.depth,l,m.data)}}else c.compressedTexImage3D(o.TEXTURE_2D_ARRAY,n,p,m.width,m.height,e.depth,0,m.data,0,0)}else N(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?b&&c.texSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,0,m.width,m.height,e.depth,l,f,m.data):c.texImage3D(o.TEXTURE_2D_ARRAY,n,p,m.width,m.height,e.depth,0,l,f,m.data);t.layerUpdates.size>0&&t.clearLayerUpdates()}else{_&&y&&c.texStorage2D(o.TEXTURE_2D,x,p,h[0].width,h[0].height);for(let e=0,n=h.length;e<n;e++)m=h[e],t.format===1023?_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,f,m.data):c.texImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,l,f,m.data):l===null?N(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?b&&c.compressedTexSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,m.data):c.compressedTexImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,m.data)}}else if(t.isDataArrayTexture){if(_){if(y&&c.texStorage3D(o.TEXTURE_2D_ARRAY,x,p,e.width,e.height,e.depth),b){if(t.layerUpdates.size>0){let n=ml(e.width,e.height,t.format,t.type);for(let r of t.layerUpdates){let t=e.data.subarray(r*n/e.data.BYTES_PER_ELEMENT,(r+1)*n/e.data.BYTES_PER_ELEMENT);c.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,r,e.width,e.height,1,l,f,t)}t.clearLayerUpdates()}else c.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,l,f,e.data)}}else c.texImage3D(o.TEXTURE_2D_ARRAY,0,p,e.width,e.height,e.depth,0,l,f,e.data)}else if(t.isData3DTexture)_?(y&&c.texStorage3D(o.TEXTURE_3D,x,p,e.width,e.height,e.depth),b&&c.texSubImage3D(o.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,l,f,e.data)):c.texImage3D(o.TEXTURE_3D,0,p,e.width,e.height,e.depth,0,l,f,e.data);else if(t.isFramebufferTexture){if(y){if(_)c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height);else{let t=e.width,n=e.height;for(let e=0;e<x;e++)c.texImage2D(o.TEXTURE_2D,e,p,t,n,0,l,f,null),t>>=1,n>>=1}}}else if(t.isHTMLTexture){if(`texElementImage2D`in o){let n=o.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),e.parentNode!==n){n.appendChild(e),v.add(t),n.onpaint=e=>{let t=e.changedElements;for(let e of v)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(o.texElementImage2D.length===3)o.texElementImage2D(o.TEXTURE_2D,o.RGBA8,e);else{let t=o.RGBA,n=o.RGBA,r=o.UNSIGNED_BYTE;o.texElementImage2D(o.TEXTURE_2D,0,t,n,r,e)}o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE)}}else if(h.length>0){if(_&&y){let e=nt(h[0]);c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height)}for(let e=0,t=h.length;e<t;e++)m=h[e],_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,l,f,m):c.texImage2D(o.TEXTURE_2D,e,p,l,f,m);t.generateMipmaps=!1}else if(_){if(y){let t=nt(e);c.texStorage2D(o.TEXTURE_2D,x,p,t.width,t.height)}b&&c.texSubImage2D(o.TEXTURE_2D,0,0,0,l,f,e)}else c.texImage2D(o.TEXTURE_2D,0,p,l,f,e);E(t)&&t.mipmapsAutoUpdate===!0&&D(r),s.__version=a.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function xe(e,t,n){if(t.image.length!==6)return;let r=_e(e,t),i=t.source;c.bindTexture(o.TEXTURE_CUBE_MAP,e.__webglTexture,o.TEXTURE0+n);let a=l.get(i);if(i.version!==a.__version||r===!0){c.activeTexture(o.TEXTURE0+n);let e=rt.getPrimaries(rt.workingColorSpace),s=t.colorSpace===``?null:rt.getPrimaries(t.colorSpace),l=t.colorSpace===``||e===s?o.NONE:o.BROWSER_DEFAULT_WEBGL;c.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,t.flipY),c.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),c.pixelStorei(o.UNPACK_ALIGNMENT,t.unpackAlignment),c.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let f=t.isCompressedTexture||t.image[0].isCompressedTexture,p=t.image[0]&&t.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=T(t.image[e],!0,u.maxCubemapSize):m[e]=p?t.image[e].image:t.image[e],m[e]=tt(t,m[e]);let h=m[0],_=d.convert(t.format,t.colorSpace),v=d.convert(t.type),y=te(t.internalFormat,_,v,t.normalized,t.colorSpace),b=t.isVideoTexture!==!0,x=a.__version===void 0||r===!0,S=i.dataReady,C=k(t,h),w;if(F(o.TEXTURE_CUBE_MAP,t),t.isDepthTexture){if(y=O(t.format===g,t.type),x){if(b)c.texStorage2D(o.TEXTURE_CUBE_MAP,1,y,h.width,h.height);else for(let e=0;e<6;e++)c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,h.width,h.height,0,_,v,null)}}else if(f){b&&x&&c.texStorage2D(o.TEXTURE_CUBE_MAP,C,y,h.width,h.height);for(let e=0;e<6;e++){w=m[e].mipmaps;for(let n=0;n<w.length;n++){let r=w[n];t.format===1023?b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,_,v,r.data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,y,r.width,r.height,0,_,v,r.data):_===null?N(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):b?S&&c.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,_,r.data):c.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,y,r.width,r.height,0,r.data)}}}else{if(w=t.mipmaps,b&&x){w.length>0&&C++;let e=nt(m[0]);c.texStorage2D(o.TEXTURE_CUBE_MAP,C,y,e.width,e.height)}for(let e=0;e<6;e++)if(p){b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,m[e].width,m[e].height,_,v,m[e].data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,m[e].width,m[e].height,0,_,v,m[e].data);for(let t=0;t<w.length;t++){let n=w[t].image[e].image;b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,n.width,n.height,_,v,n.data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,y,n.width,n.height,0,_,v,n.data)}}else{b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,_,v,m[e]):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,_,v,m[e]);for(let t=0;t<w.length;t++){let n=w[t];b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,_,v,n.image[e]):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,y,_,v,n.image[e])}}}E(t)&&t.mipmapsAutoUpdate===!0&&D(o.TEXTURE_CUBE_MAP),a.__version=i.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function Se(e,t,n,r,i,a){let s=d.convert(n.format,n.colorSpace),u=d.convert(n.type),f=te(n.internalFormat,s,u,n.normalized,n.colorSpace),m=l.get(t),h=l.get(n);if(h.__renderTarget=t,!m.__hasExternalTextures){let e=Math.max(1,t.width>>a),n=Math.max(1,t.height>>a);i===o.TEXTURE_3D||i===o.TEXTURE_2D_ARRAY?c.texImage3D(i,a,f,e,n,t.depth,0,s,u,null):c.texImage2D(i,a,f,e,n,0,s,u,null)}c.bindFramebuffer(o.FRAMEBUFFER,e),et(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,r,i,h.__webglTexture,0,L(t)):(i===o.TEXTURE_2D||i>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&i<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,r,i,h.__webglTexture,a),c.bindFramebuffer(o.FRAMEBUFFER,null)}function we(e,t,n){if(o.bindRenderbuffer(o.RENDERBUFFER,e),t.depthBuffer){let r=t.depthTexture,i=r&&r.isDepthTexture?r.type:null,a=O(t.stencilBuffer,i),s=t.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;et(t)?p.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,L(t),a,t.width,t.height):n?o.renderbufferStorageMultisample(o.RENDERBUFFER,L(t),a,t.width,t.height):o.renderbufferStorage(o.RENDERBUFFER,a,t.width,t.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,s,o.RENDERBUFFER,e)}else{let e=t.textures;for(let r=0;r<e.length;r++){let i=e[r],a=d.convert(i.format,i.colorSpace),s=d.convert(i.type),c=te(i.internalFormat,a,s,i.normalized,i.colorSpace);et(t)?p.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,L(t),c,t.width,t.height):n?o.renderbufferStorageMultisample(o.RENDERBUFFER,L(t),c,t.width,t.height):o.renderbufferStorage(o.RENDERBUFFER,c,t.width,t.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function I(e,t,n){let r=t.isWebGLCubeRenderTarget===!0;if(c.bindFramebuffer(o.FRAMEBUFFER,e),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let i=l.get(t.depthTexture);i.__renderTarget=t;let a=r?t.depthTexture.image[0]:t.depthTexture.image;i.__webglTexture&&a.width===t.width&&a.height===t.height||(a.width=t.width,a.height=t.height,t.depthTexture.needsUpdate=!0),r?pe(t.depthTexture,0):fe(t.depthTexture,0);let s=i.__webglTexture,u=L(t),d=r?o.TEXTURE_CUBE_MAP_POSITIVE_X+n:o.TEXTURE_2D,f=t.depthTexture.format===1027?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;if(t.depthTexture.format===1026)et(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,f,d,s,0,u):o.framebufferTexture2D(o.FRAMEBUFFER,f,d,s,0);else if(t.depthTexture.format===1027)et(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,f,d,s,0,u):o.framebufferTexture2D(o.FRAMEBUFFER,f,d,s,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Te(e){let t=l.get(e),n=e.isWebGLCubeRenderTarget===!0;if(t.__boundDepthTexture!==e.depthTexture){let n=e.depthTexture;if(t.__depthDisposeCallback&&t.__depthDisposeCallback(),n){let e=()=>{delete t.__boundDepthTexture,delete t.__depthDisposeCallback,n.removeEventListener(`dispose`,e)};n.addEventListener(`dispose`,e),t.__depthDisposeCallback=e}t.__boundDepthTexture=n}if(e.depthTexture&&!t.__autoAllocateDepthBuffer){if(n)for(let n=0;n<6;n++)I(t.__webglFramebuffer[n],e,n);else e.texture.mipmaps.length>0?I(t.__webglFramebuffer[0],e,0):I(t.__webglFramebuffer,e,0)}else if(n){t.__webglDepthbuffer=[];for(let n=0;n<6;n++)if(c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer[n]),t.__webglDepthbuffer[n]===void 0)t.__webglDepthbuffer[n]=o.createRenderbuffer(),we(t.__webglDepthbuffer[n],e,!1);else{let r=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,i=t.__webglDepthbuffer[n];o.bindRenderbuffer(o.RENDERBUFFER,i),o.framebufferRenderbuffer(o.FRAMEBUFFER,r,o.RENDERBUFFER,i)}}else if(e.texture.mipmaps.length>0?c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer[0]):c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer),t.__webglDepthbuffer===void 0)t.__webglDepthbuffer=o.createRenderbuffer(),we(t.__webglDepthbuffer,e,!1);else{let n=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,r=t.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,r),o.framebufferRenderbuffer(o.FRAMEBUFFER,n,o.RENDERBUFFER,r)}c.bindFramebuffer(o.FRAMEBUFFER,null)}let Ee=[];function L(e){return Math.min(u.maxSamples,e.samples)}function et(e){let t=l.get(e);return e.samples>0&&s.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function tt(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(rt.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&N(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):P(`WebGLTextures: Unsupported texture color space:`,n)),t}function nt(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(h.width=e.naturalWidth||e.width,h.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(h.width=e.displayWidth,h.height=e.displayHeight):(h.width=e.width,h.height=e.height),h}this.allocateTextureUnit=function(){let e=ue;return e>=u.maxTextures&&N(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+u.maxTextures),ue+=1,e},this.resetTextureUnits=function(){ue=0},this.getTextureUnits=function(){return ue},this.setTextureUnits=function(e){ue=e},this.setTexture2D=fe,this.setTexture2DArray=function(e,t){let n=l.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?be(n,e,t):(e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null),c.bindTexture(o.TEXTURE_2D_ARRAY,n.__webglTexture,o.TEXTURE0+t))},this.setTexture3D=function(e,t){let n=l.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?be(n,e,t):c.bindTexture(o.TEXTURE_3D,n.__webglTexture,o.TEXTURE0+t)},this.setTextureCube=pe,this.rebindTextures=function(e,t,n){let r=l.get(e);t!==void 0&&Se(r.__webglFramebuffer,e,e.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),n!==void 0&&Te(e)},this.setupRenderTarget=function(e){let t=e.texture,n=l.get(e),r=l.get(t);e.addEventListener(`dispose`,ie),A(e);let i=e.textures,a=e.isWebGLCubeRenderTarget===!0,s=i.length>1;if(s||(r.__webglTexture===void 0&&(r.__webglTexture=o.createTexture()),r.__version=t.version,f.memory.textures++),a){n.__webglFramebuffer=[];for(let e=0;e<6;e++)if(t.mipmaps.length>0){n.__webglFramebuffer[e]=[];for(let r=0;r<t.mipmaps.length;r++)n.__webglFramebuffer[e][r]=o.createFramebuffer()}else n.__webglFramebuffer[e]=o.createFramebuffer()}else{if(t.mipmaps.length>0){n.__webglFramebuffer=[];for(let e=0;e<t.mipmaps.length;e++)n.__webglFramebuffer[e]=o.createFramebuffer()}else n.__webglFramebuffer=o.createFramebuffer();if(s)for(let e=0,t=i.length;e<t;e++){let t=l.get(i[e]);t.__webglTexture===void 0&&(t.__webglTexture=o.createTexture(),f.memory.textures++)}if(e.samples>0&&et(e)===!1){n.__webglMultisampledFramebuffer=o.createFramebuffer(),n.__webglColorRenderbuffer=[],c.bindFramebuffer(o.FRAMEBUFFER,n.__webglMultisampledFramebuffer);for(let t=0;t<i.length;t++){let r=i[t];n.__webglColorRenderbuffer[t]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,n.__webglColorRenderbuffer[t]);let a=d.convert(r.format,r.colorSpace),s=d.convert(r.type),c=te(r.internalFormat,a,s,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),l=L(e);o.renderbufferStorageMultisample(o.RENDERBUFFER,l,c,e.width,e.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+t,o.RENDERBUFFER,n.__webglColorRenderbuffer[t])}o.bindRenderbuffer(o.RENDERBUFFER,null),e.depthBuffer&&(n.__webglDepthRenderbuffer=o.createRenderbuffer(),we(n.__webglDepthRenderbuffer,e,!0)),c.bindFramebuffer(o.FRAMEBUFFER,null)}}if(a){c.bindTexture(o.TEXTURE_CUBE_MAP,r.__webglTexture),F(o.TEXTURE_CUBE_MAP,t);for(let r=0;r<6;r++)if(t.mipmaps.length>0)for(let i=0;i<t.mipmaps.length;i++)Se(n.__webglFramebuffer[r][i],e,t,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else Se(n.__webglFramebuffer[r],e,t,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);E(t)?D(o.TEXTURE_CUBE_MAP):t.mipmaps.length>0&&o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),c.unbindTexture()}else if(s){for(let t=0,r=i.length;t<r;t++){let r=i[t],a=l.get(r),s=o.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(s=e.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),c.bindTexture(s,a.__webglTexture),F(s,r),Se(n.__webglFramebuffer,e,r,o.COLOR_ATTACHMENT0+t,s,0),E(r)&&D(s)}c.unbindTexture()}else{let i=o.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),c.bindTexture(i,r.__webglTexture),F(i,t),t.mipmaps.length>0)for(let r=0;r<t.mipmaps.length;r++)Se(n.__webglFramebuffer[r],e,t,o.COLOR_ATTACHMENT0,i,r);else Se(n.__webglFramebuffer,e,t,o.COLOR_ATTACHMENT0,i,0);E(t)?D(i):t.mipmaps.length>0&&o.texParameteri(i,o.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),c.unbindTexture()}e.depthBuffer&&Te(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(E(r)&&r.mipmapsAutoUpdate===!0){let t=ee(e),n=l.get(r).__webglTexture;c.bindTexture(t,n),D(t),c.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(et(e)===!1){let t=e.textures,n=e.width,r=e.height,i=o.COLOR_BUFFER_BIT,a=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,s=l.get(e),u=t.length>1;if(u)for(let e=0;e<t.length;e++)c.bindFramebuffer(o.FRAMEBUFFER,s.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.RENDERBUFFER,null),c.bindFramebuffer(o.FRAMEBUFFER,s.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.TEXTURE_2D,null,0);c.bindFramebuffer(o.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let c=0;c<t.length;c++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(i|=o.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(i|=o.STENCIL_BUFFER_BIT)),u){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,s.__webglColorRenderbuffer[c]);let e=l.get(t[c]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,e,0)}o.blitFramebuffer(0,0,n,r,0,0,n,r,i,o.NEAREST),m===!0&&(Ee.length=0,Ee.push(o.COLOR_ATTACHMENT0+c),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&Ee.push(a),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,Ee))}if(c.bindFramebuffer(o.READ_FRAMEBUFFER,null),c.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),u)for(let e=0;e<t.length;e++){c.bindFramebuffer(o.FRAMEBUFFER,s.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.RENDERBUFFER,s.__webglColorRenderbuffer[e]);let n=l.get(t[e]).__webglTexture;c.bindFramebuffer(o.FRAMEBUFFER,s.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.TEXTURE_2D,n,0)}c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&m){let t=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[t])}}},this.setupDepthRenderbuffer=Te,this.setupFrameBufferTexture=Se,this.useMultisampledRTT=et,this.dispose=function(){for(let e of x){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?M(t):oe(t))}x.clear(),v.clear()}}function sh(e,t){return{convert:function(n,r=``){let i,a=rt.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var ch=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,lh=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,uh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new go(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ls({vertexShader:ch,fragmentShader:lh,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ya(new Eo(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},dh=class extends fe{constructor(e,t){super();let n=this,r=null,i=1,a=null,s=`local-floor`,l=1,u=null,d=null,f=null,_=null,v=null,y=null,b=typeof XRWebGLBinding<`u`,x=new uh,S={},C=t.getContextAttributes(),w=null,T=null,E=[],D=[],ee=new Ce,te=null,O=null,ne=new xc;ne.viewport=new mt;let k=new xc;k.viewport=new mt;let A=[ne,k],j=new il,re=null,ie=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=E[e];return t===void 0&&(t=new xn,E[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=E[e];return t===void 0&&(t=new xn,E[e]=t),t.getGripSpace()},this.getHand=function(e){let t=E[e];return t===void 0&&(t=new xn,E[e]=t),t.getHandSpace()};function ae(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=E[t];n!==void 0&&(n.update(e.inputSource,e.frame,u||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function oe(){r.removeEventListener(`select`,ae),r.removeEventListener(`selectstart`,ae),r.removeEventListener(`selectend`,ae),r.removeEventListener(`squeeze`,ae),r.removeEventListener(`squeezestart`,ae),r.removeEventListener(`squeezeend`,ae),r.removeEventListener(`end`,oe),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<E.length;e++){let t=D[e];t!==null&&(D[e]=null,E[e].disconnect(t))}re=null,ie=null,x.reset();for(let e in S)delete S[e];if(e.setRenderTarget(w),v=null,_=null,f=null,r=null,T=null,le.stop(),n.isPresenting=!1,e.setPixelRatio(te),e.setSize(ee.width,ee.height,!1),O!==null){let e=O.camera;e.fov=O.fov,e.zoom=O.zoom,e.updateProjectionMatrix(),O=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&N(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,n.isPresenting===!0&&N(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return u||a},this.setReferenceSpace=function(e){u=e},this.getBaseLayer=function(){return _===null?v:_},this.getBinding=function(){return f===null&&b&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return y},this.getSession=function(){return r},this.setSession=async function(d){if((r=d)!==null){if(w=e.getRenderTarget(),r.addEventListener(`select`,ae),r.addEventListener(`selectstart`,ae),r.addEventListener(`selectend`,ae),r.addEventListener(`squeeze`,ae),r.addEventListener(`squeezestart`,ae),r.addEventListener(`squeezeend`,ae),r.addEventListener(`end`,oe),r.addEventListener(`inputsourceschange`,M),C.xrCompatible!==!0&&await t.makeXRCompatible(),te=e.getPixelRatio(),e.getSize(ee),b&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,s=null;C.depth&&(s=C.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=C.stencil?g:h,a=C.stencil?p:c);let l={colorFormat:t.RGBA8,depthFormat:s,scaleFactor:i};f=this.getBinding(),_=f.createProjectionLayer(l),r.updateRenderState({layers:[_]}),e.setPixelRatio(1),e.setSize(_.textureWidth,_.textureHeight,!1),T=new ht(_.textureWidth,_.textureHeight,{format:m,type:o,depthTexture:new mo(_.textureWidth,_.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:C.stencil,colorSpace:e.outputColorSpace,samples:C.antialias?4:0,resolveDepthBuffer:_.ignoreDepthValues===!1,resolveStencilBuffer:_.ignoreDepthValues===!1,storeMultisampledDepthBuffer:_.ignoreDepthValues===!1,storeMultisampledStencilBuffer:_.ignoreDepthValues===!1})}else{let n={antialias:C.antialias,alpha:!0,depth:C.depth,stencil:C.stencil,framebufferScaleFactor:i};v=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:v}),e.setPixelRatio(1),e.setSize(v.framebufferWidth,v.framebufferHeight,!1),T=new ht(v.framebufferWidth,v.framebufferHeight,{format:m,type:o,colorSpace:e.outputColorSpace,stencilBuffer:C.stencil,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),u=null,a=await r.requestReferenceSpace(s),le.setContext(r),le.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,E[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<E.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=E[r];i&&i.connect(n)}}function se(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;x.texture!==null&&(x.depthNear>0&&(t=x.depthNear),x.depthFar>0&&(n=x.depthFar)),j.near=k.near=ne.near=t,j.far=k.far=ne.far=n,(re!==j.near||ie!==j.far)&&(r.updateRenderState({depthNear:j.near,depthFar:j.far}),re=j.near,ie=j.far),j.layers.mask=e.layers.mask|6,ne.layers.mask=j.layers.mask&-5,k.layers.mask=j.layers.mask&-3;let i=e.parent,a=j.cameras;se(j,i);for(let e=0;e<a.length;e++)se(a[e],i);j.projectionMatrix.copy(ne.projectionMatrix),j.projectionMatrixInverse.copy(ne.projectionMatrixInverse),O===null&&e.isPerspectiveCamera&&(O={camera:e,fov:e.fov,zoom:e.zoom}),ce(e,j,i)};function ce(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=he*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return j},this.getFoveation=function(){if(_!==null||v!==null)return l},this.setFoveation=function(e){l=e,_!==null&&(_.fixedFoveation=e),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=e)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(j)},this.getCameraTexture=function(e){return S[e]};let P=null,le=new gl;le.setAnimationLoop(function(t,i){if(d=i.getViewerPose(u||a),y=i,d!==null){let t=d.views;v!==null&&(e.setRenderTargetFramebuffer(T,v.framebuffer),e.setRenderTarget(T));let i=!1;t.length!==j.cameras.length&&(j.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(v!==null)a=v.getViewport(r);else{let t=f.getViewSubImage(_,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(T,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(T))}let o=A[n];o===void 0&&(o=new xc,o.layers.enable(n),o.viewport=new mt,A[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(j.matrix.copy(o.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale)),i===!0&&j.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&b){f=n.getBinding();let e=f.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&x.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&b){e.state.unbindTexture(),f=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=S[n];e||(e=new go,S[n]=e);let t=f.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<E.length;e++){let t=D[e],n=E[e];t!==null&&n!==void 0&&n.update(t,i,u||a)}P&&P(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),y=null}),this.setAnimationLoop=function(e){P=e},this.dispose=function(){}}},fh=new vt,ph=new L;ph.set(-1,0,0,0,1,0,0,0,1);function mh(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(fh.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(ph),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,as(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function hh(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?N(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):N(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var gh=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),_h=null;function vh(){return _h===null&&(_h=new Sa(gh,16,16,y,u),_h.name=`DFG_LUT`,_h.minFilter=i,_h.magFilter=i,_h.wrapS=t,_h.wrapT=t,_h.generateMipmaps=!1,_h.needsUpdate=!0),_h}var yh=class{constructor(e={}){let{canvas:t=oe(),context:n=null,depth:r=!0,stencil:i=!1,alpha:l=!1,antialias:m=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:g=!1,powerPreference:_=`default`,failIfMajorPerformanceCaveat:y=!1,reversedDepthBuffer:S=!1,outputBufferType:C=o}=e;this.isWebGLRenderer=!0;let w;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);w=n.getContextAttributes().alpha}else w=l;let T=C,E=new Set([x,b,v]),D=new Set([o,c,s,p,d,f]),ee=new Uint32Array(4),O=new Int32Array(4),ne={textures:[],min:[],max:[],resolution:[]},k=null,A=null,re=[],ie=[],ae=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,ce=!1,le=null,de=null,fe=null,pe=null;this._outputColorSpace=te;let me=0,he=0,ge=null,F=-1,_e=null,ve=new mt,ye=new mt,be=null,xe=new B(0),Se=0,Ce=t.width,we=t.height,Te=1,Ee=null,L=null,et=new mt(0,0,Ce,we),tt=new mt(0,0,Ce,we),nt=!1,it=new co,at=new uo,ot=!1,st=!1,ct=new vt,lt=new I,ut=new mt,dt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ft=!1;function pt(){return ge===null?Te:1}let R=n;function gt(e,n){return t.getContext(e,n)}let _t,yt,z,bt,xt,St,Ct,wt,Tt,Et,en,tn,nn,rn,an,on,sn,cn,ln,un,dn,fn,pn;try{let e={alpha:!0,depth:r,stencil:i,antialias:m,premultipliedAlpha:h,preserveDrawingBuffer:g,powerPreference:_,failIfMajorPerformanceCaveat:y};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,gn,!1),t.addEventListener(`webglcontextrestored`,_n,!1),t.addEventListener(`webglcontextcreationerror`,vn,!1),R===null){let t=`webgl2`;if((R=gt(t,e))===null)throw gt(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}mn()}catch(e){throw t.removeEventListener(`webglcontextlost`,gn,!1),t.removeEventListener(`webglcontextrestored`,_n,!1),t.removeEventListener(`webglcontextcreationerror`,vn,!1),P(`WebGLRenderer: `+e.message),e}function mn(){_t=new yu(R),_t.init(),dn=new sh(R,_t),yt=new El(R,_t,e,dn),z=new ah(R,_t),yt.reversedDepthBuffer&&S&&z.buffers.depth.setReversed(!0),de=R.createFramebuffer(),fe=R.createFramebuffer(),pe=R.createFramebuffer(),bt=new Su(R),xt=new fm,St=new oh(R,_t,z,xt,yt,dn,bt),Ct=new vu(M),wt=new _l(R),fn=new wl(R,wt),Tt=new bu(R,wt,bt,fn),Et=new wu(R,Tt,wt,fn,bt),cn=new Cu(R,yt,St),an=new eu(xt),en=new dm(M,Ct,_t,yt,fn,an),tn=new mh(M,xt),nn=new gm,rn=new Cm(_t),sn=new Cl(M,Ct,z,Et,w,h),on=new ih(M,Et,yt),pn=new hh(R,bt,yt,z),ln=new Tl(R,_t,bt),un=new xu(R,_t,bt),bt.programs=en.programs,M.capabilities=yt,M.extensions=_t,M.properties=xt,M.renderLists=nn,M.shadowMap=on,M.state=z,M.info=bt}T!==1009&&(ae=new Eu(T,t.width,t.height,m,r,i));let hn=new dh(M,R);this.xr=hn,this.getContext=function(){return R},this.getContextAttributes=function(){return R.getContextAttributes()},this.forceContextLoss=function(){let e=_t.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=_t.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return Te},this.setPixelRatio=function(e){e!==void 0&&(Te=e,this.setSize(Ce,we,!1))},this.getSize=function(e){return e.set(Ce,we)},this.setSize=function(e,n,r=!0){hn.isPresenting?N(`WebGLRenderer: Can't change size while VR device is presenting.`):(Ce=e,we=n,t.width=Math.floor(e*Te),t.height=Math.floor(n*Te),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),ae!==null&&ae.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(Ce*Te,we*Te).floor()},this.setDrawingBufferSize=function(e,n,r){Ce=e,we=n,Te=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(T===1009)P(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){N(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}ae.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ve)},this.getViewport=function(e){return e.copy(et)},this.setViewport=function(e,t,n,r){e.isVector4?et.set(e.x,e.y,e.z,e.w):et.set(e,t,n,r),z.viewport(ve.copy(et).multiplyScalar(pt()).round())},this.getScissor=function(e){return e.copy(tt)},this.setScissor=function(e,t,n,r){e.isVector4?tt.set(e.x,e.y,e.z,e.w):tt.set(e,t,n,r),z.scissor(ye.copy(tt).multiplyScalar(pt()).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(e){z.setScissorTest(nt=e)},this.setOpaqueSort=function(e){Ee=e},this.setTransparentSort=function(e){L=e},this.getClearColor=function(e){return e.copy(sn.getClearColor())},this.setClearColor=function(){sn.setClearColor(...arguments)},this.getClearAlpha=function(){return sn.getClearAlpha()},this.setClearAlpha=function(){sn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(ge!==null){let t=ge.texture.format;e=E.has(t)}if(e){let e=ge.texture.type,t=D.has(e),n=sn.getClearColor(),r=sn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(ee[0]=i,ee[1]=a,ee[2]=o,ee[3]=r,R.clearBufferuiv(R.COLOR,0,ee)):(O[0]=i,O[1]=a,O[2]=o,O[3]=r,R.clearBufferiv(R.COLOR,0,O))}else r|=R.COLOR_BUFFER_BIT}t&&(r|=R.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=R.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&R.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),le=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,gn,!1),t.removeEventListener(`webglcontextrestored`,_n,!1),t.removeEventListener(`webglcontextcreationerror`,vn,!1),sn.dispose(),nn.dispose(),rn.dispose(),St.dispose(),xt.dispose(),Ct.dispose(),Et.dispose(),Tt.dispose(),fn.dispose(),pn.dispose(),en.dispose(),hn.dispose(),hn.removeEventListener(`sessionstart`,Sn),hn.removeEventListener(`sessionend`,Cn),wn.stop()};function gn(e){e.preventDefault(),se(`WebGLRenderer: Context Lost.`),ce=!0}function _n(){se(`WebGLRenderer: Context Restored.`),ce=!1;let e=bt.autoReset,t=on.enabled,n=on.autoUpdate,r=on.needsUpdate,i=on.type;mn(),bt.autoReset=e,on.enabled=t,on.autoUpdate=n,on.needsUpdate=r,on.type=i}function vn(e){P(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function yn(e){let t=e.target;t.removeEventListener(`dispose`,yn),function(e){(function(e){let t=xt.get(e).programs;t!==void 0&&(t.forEach(function(e){en.releaseProgram(e)}),e.isShaderMaterial&&en.releaseShaderCache(e))})(e),xt.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=dt);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=cr(e,t,n,r,i);z.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=Tt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;fn.setup(i,r,s,n,c);let h,g=ln;if(c!==null&&(h=wt.get(c),(g=un).setIndex(h)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*pt()),g.setMode(R.LINES)):g.setMode(R.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*pt()),i.isLineSegments?g.setMode(R.LINES):i.isLineLoop?g.setMode(R.LINE_LOOP):g.setMode(R.LINE_STRIP)}else i.isPoints?g.setMode(R.POINTS):i.isSprite&&g.setMode(R.TRIANGLES);if(i.isBatchedMesh){if(_t.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?wt.get(c).bytesPerElement:1,o=xt.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(R,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function bn(e,t,n,r){le!==null&&e.isNodeMaterial&&le.setObject(r,e),ot===!0&&an.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,ir(e,t,r),e.side=0,e.needsUpdate=!0,ir(e,t,r),e.side=2):ir(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),le!==null&&le.renderStart(e,t,n),A=rn.get(n),A.init(t),ie.push(A),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(A.pushLight(e),e.castShadow&&A.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(A.pushLight(e),e.castShadow&&A.pushShadow(e))}),A.setupLights(),le!==null&&le.updateLights(A.state.lightsArray),st=this.localClippingEnabled,(ot=an.init(this.clippingPlanes,st))===!0&&an.setGlobalState(this.clippingPlanes,t),le!==null&&on.render(A.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];bn(o,n,t,e),r.add(o)}else bn(i,n,t,e),r.add(i)}}),A=ie.pop(),le!==null&&le.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=xt.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}_t.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let xn=null;function Sn(){wn.stop()}function Cn(){wn.start()}let wn=new gl;wn.setAnimationLoop(function(e){xn&&xn(e)}),typeof self<`u`&&wn.setContext(self),this.setAnimationLoop=function(e){xn=e,hn.setAnimationLoop(e),e===null?wn.stop():wn.start()},hn.addEventListener(`sessionstart`,Sn),hn.addEventListener(`sessionend`,Cn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){P(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ce===!0)return;le!==null&&le.renderStart(e,t);let n=hn.enabled===!0&&hn.isPresenting===!0,r=ae!==null&&(ge===null||n)&&ae.begin(M,ge);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),hn.enabled===!0&&hn.isPresenting===!0&&(ae===null||ae.isCompositing()===!1)&&(hn.cameraAutoUpdate===!0&&hn.updateCamera(t),t=hn.getCamera()),e.isScene===!0&&e.onBeforeRender(M,e,t,ge),A=rn.get(e,ie.length),A.init(t),A.state.textureUnits=St.getTextureUnits(),ie.push(A),ct.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?at.setFromArrayCamera(t):it.setFromProjectionMatrix(ct,j,t.reversedDepth),st=this.localClippingEnabled,ot=an.init(this.clippingPlanes,st),k=nn.get(e,re.length),k.init(),re.push(k),this.info.render.frame++,hn.enabled===!0&&hn.isPresenting===!0){let e=M.xr.getDepthSensingMesh();e!==null&&Tn(e,t,-1/0,M.sortObjects)}Tn(e,t,0,M.sortObjects),k.finish(),le!==null&&le.updateLights(A.state.lightsArray),M.sortObjects===!0&&k.sort(Ee,L),(ft=hn.enabled===!1||hn.isPresenting===!1||hn.hasDepthSensing()===!1)&&sn.addToRenderList(k,e),this.info.autoReset===!0&&this.info.reset(),ot===!0&&an.beginShadows();let i=A.state.shadowsArray;if(on.render(i,e,t),ot===!0&&an.endShadows(),(r&&ae.hasRenderPass())===!1){let n=k.opaque,r=k.transmissive;if(A.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)er(n,r,e,i[t]);ft&&sn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];En(k,e,n,n.viewport)}}else r.length>0&&er(n,r,e,t),ft&&sn.render(e),En(k,e,t)}ge!==null&&he===0&&(St.updateMultisampleRenderTarget(ge),St.updateRenderTargetMipmap(ge)),r&&ae.end(M),e.isScene===!0&&e.onAfterRender(M,e,t),fn.resetDefaultState(),F=-1,_e=null,ie.pop(),ie.length>0?(A=ie[ie.length-1],St.setTextureUnits(A.state.textureUnits),ot===!0&&an.setGlobalState(M.clippingPlanes,A.state.camera)):A=null,re.pop(),k=re.length>0?re[re.length-1]:null,le!==null&&le.renderEnd()};function Tn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)A.pushLight(e),e.castShadow&&A.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?at:it;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ut.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ct);let i=Et.update(e),a=e.material;a.visible&&k.push(e,i,a,n,ut.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?at:it;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Et.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ut.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ut.copy(e.boundingSphere.center)),ut.applyMatrix4(e.matrixWorld).applyMatrix4(ct)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&k.push(e,i,c,n,ut.z,s,t)}}else a.visible&&k.push(e,i,a,n,ut.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Tn(i[e],t,n,r)}function En(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;A.setupLightsView(n),ot===!0&&an.setGlobalState(M.clippingPlanes,n),r&&z.viewport(ve.copy(r)),i.length>0&&tr(i,t,n),a.length>0&&tr(a,t,n),o.length>0&&tr(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function er(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[r.id]===void 0){let e=_t.has(`EXT_color_buffer_half_float`)||_t.has(`EXT_color_buffer_float`);A.state.transmissionRenderTarget[r.id]=new ht(1,1,{generateMipmaps:!0,type:e?u:o,minFilter:a,samples:Math.max(4,yt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:rt.workingColorSpace})}let s=A.state.transmissionRenderTarget[r.id],c=r.viewport||ve;s.setSize(c.z*M.transmissionResolutionScale,c.w*M.transmissionResolutionScale);let l=M.getRenderTarget(),d=M.getActiveCubeFace(),f=M.getActiveMipmapLevel();M.setRenderTarget(s),M.getClearColor(xe),(Se=M.getClearAlpha())<1&&M.setClearColor(0xffffff,.5),M.clear(),ft&&sn.render(n);let p=M.toneMapping;M.toneMapping=0;let m=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),A.setupLightsView(r),ot===!0&&an.setGlobalState(M.clippingPlanes,r),tr(e,n,r),St.updateMultisampleRenderTarget(s),St.updateRenderTargetMipmap(s),_t.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,nr(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(St.updateMultisampleRenderTarget(s),St.updateRenderTargetMipmap(s))}M.setRenderTarget(l,d,f),M.setClearColor(xe,Se),m!==void 0&&(r.viewport=m),M.toneMapping=p}function tr(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&nr(o,t,n,s,l,c)}}function nr(e,t,n,r,i,a){le!==null&&i.isNodeMaterial&&le.setObject(e,i),e.onBeforeRender(M,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(M,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,M.renderBufferDirect(n,t,r,i,e,a),i.side=2):M.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(M,t,n,r,i,a)}function rr(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function ir(e,t,n){t.isScene!==!0&&(t=dt);let r=xt.get(e),i=A.state.lights,a=A.state.shadowsArray,o=i.state.version,s=en.getParameters(e,i.state,a,t,n,A.state.lightProbeGridArray),c=en.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Ct.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,yn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return sr(e,s),d}else s.uniforms=en.getUniforms(e),le!==null&&e.isNodeMaterial&&le.build(e,n,s),e.onBeforeCompile(s,M),d=en.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=an.uniform),sr(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=rr(A.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function ar(e,t,n,r,i){let a=xt.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=ir(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function or(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=lp.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function sr(e,t){let n=xt.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function cr(e,t,n,r,i){t.isScene!==!0&&(t=dt),St.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=ge===null?M.outputColorSpace:ge.isXRRenderTarget===!0?ge.texture.colorSpace:rt.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Ct.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(ge===null||ge.isXRRenderTarget===!0)&&(h=M.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=xt.get(r),y=A.state.lights;if(ot===!0&&(st===!0||e!==_e)){let t=e===_e&&r.id===F;an.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==an.numPlanes||v.numIntersection!==an.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===rr(A.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?ar(r,t,i,s,h):ir(r,t,i),le&&r.isNodeMaterial&&le.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),D=v.uniforms;if(z.useProgram(S.program)&&(T=w=C=!0),r.id!==F&&(F=r.id,w=!0),C||_e!==e){z.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(R,`projectionMatrix`,e.projectionMatrix),E.setValue(R,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(R,lt.setFromMatrixPosition(e.matrixWorld)),yt.logarithmicDepthBuffer&&E.setValue(R,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(R,`isOrthographic`,e.isOrthographicCamera===!0),_e!==e&&(_e=e,T=w=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(R,`sunShadowMap`,y.state.sunShadowMap,St),y.state.directionalShadowMap.length>0&&E.setValue(R,`directionalShadowMap`,y.state.directionalShadowMap,St),y.state.spotShadowMap.length>0&&E.setValue(R,`spotShadowMap`,y.state.spotShadowMap,St),y.state.pointShadowMap.length>0&&E.setValue(R,`pointShadowMap`,y.state.pointShadowMap,St)),i.isSkinnedMesh){E.setOptional(R,i,`bindMatrix`),E.setOptional(R,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(R,`boneTexture`,e.boneTexture,St))}i.isBatchedMesh&&(E.setOptional(R,i,`batchingTexture`),E.setValue(R,`batchingTexture`,i._matricesTexture,St),E.setOptional(R,i,`batchingIdTexture`),E.setValue(R,`batchingIdTexture`,i._indirectTexture,St),E.setOptional(R,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(R,`batchingColorTexture`,i._colorsTexture,St));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&cn.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(R,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=vh()),w){if(E.setValue(R,`toneMappingExposure`,M.toneMappingExposure),v.needsLights&&lr(D,T),a&&r.fog===!0&&tn.refreshFogUniforms(D,a),tn.refreshMaterialUniforms(D,r,Te,we,A.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=ne,t=0;for(let n of A.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;D.probesSH.value=e.textures,D.probesMin.value=e.min,D.probesMax.value=e.max,D.probesResolution.value=e.resolution}lp.upload(R,or(v),D,St)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(lp.upload(R,or(v),D,St),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(R,`center`,i.center),E.setValue(R,`modelViewMatrix`,i.modelViewMatrix),E.setValue(R,`normalMatrix`,i.normalMatrix),E.setValue(R,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];pn.update(n,S),pn.bind(n,S)}}return S}function lr(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return me},this.getActiveMipmapLevel=function(){return he},this.getRenderTarget=function(){return ge},this.setRenderTargetTextures=function(e,t,n){let r=xt.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),xt.get(e.texture).__webglTexture=t,xt.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=xt.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){ge=e,me=t,he=n;let r=null,i=!1,a=!1;if(e){let o=xt.get(e);if(o.__useDefaultFramebuffer!==void 0){z.bindFramebuffer(R.FRAMEBUFFER,o.__webglFramebuffer),ve.copy(e.viewport),ye.copy(e.scissor),be=e.scissorTest,z.viewport(ve),z.scissor(ye),z.setScissorTest(be),F=-1;return}if(o.__webglFramebuffer===void 0)St.setupRenderTarget(e);else if(o.__hasExternalTextures)St.rebindTextures(e,xt.get(e.texture).__webglTexture,xt.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&xt.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);St.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=xt.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&St.useMultisampledRTT(e)===!1?xt.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ve.copy(e.viewport),ye.copy(e.scissor),be=e.scissorTest}else ve.copy(et).multiplyScalar(Te).floor(),ye.copy(tt).multiplyScalar(Te).floor(),be=nt;if(n!==0&&(r=de),z.bindFramebuffer(R.FRAMEBUFFER,r)&&z.drawBuffers(e,r),z.viewport(ve),z.scissor(ye),z.setScissorTest(be),i){let r=xt.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=xt.get(e.textures[t]);R.framebufferTextureLayer(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=xt.get(e.texture);R.framebufferTexture2D(R.FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,t.__webglTexture,n)}F=-1};function ur(e){let t=xt.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=yt.textureFormatReadable(e.format),t.__typeReadable=yt.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){P(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=xt.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){z.bindFramebuffer(R.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let u=ur(o);if(u.__formatReadable===!1){P(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){P(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&R.readPixels(t,n,r,i,dn.convert(c),dn.convert(l),a)}finally{let e=ge===null?null:xt.get(ge).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=xt.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){z.bindFramebuffer(R.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&R.readBuffer(R.COLOR_ATTACHMENT0+s);let d=ur(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=R.createBuffer();R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.bufferData(R.PIXEL_PACK_BUFFER,a.byteLength,R.STREAM_READ),R.readPixels(t,n,r,i,dn.convert(l),dn.convert(u),0),R.bindBuffer(R.PIXEL_PACK_BUFFER,null);let p=ge===null?null:xt.get(ge).__webglFramebuffer;z.bindFramebuffer(R.FRAMEBUFFER,p);let m=R.fenceSync(R.SYNC_GPU_COMMANDS_COMPLETE,0);return R.flush(),await ue(R,m,4),R.bindBuffer(R.PIXEL_PACK_BUFFER,f),R.getBufferSubData(R.PIXEL_PACK_BUFFER,0,a),R.bindBuffer(R.PIXEL_PACK_BUFFER,null),R.deleteBuffer(f),R.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;St.setTexture2D(e,0),R.copyTexSubImage2D(R.TEXTURE_2D,n,0,0,o,s,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=dn.convert(t.format),_=dn.convert(t.type),v;t.isData3DTexture?(St.setTexture3D(t,0),v=R.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(St.setTexture2DArray(t,0),v=R.TEXTURE_2D_ARRAY):(St.setTexture2D(t,0),v=R.TEXTURE_2D),z.activeTexture(R.TEXTURE0),z.pixelStorei(R.UNPACK_FLIP_Y_WEBGL,t.flipY),z.pixelStorei(R.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),z.pixelStorei(R.UNPACK_ALIGNMENT,t.unpackAlignment);let y=z.getParameter(R.UNPACK_ROW_LENGTH),b=z.getParameter(R.UNPACK_IMAGE_HEIGHT),x=z.getParameter(R.UNPACK_SKIP_PIXELS),S=z.getParameter(R.UNPACK_SKIP_ROWS),C=z.getParameter(R.UNPACK_SKIP_IMAGES);z.pixelStorei(R.UNPACK_ROW_LENGTH,h.width),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,h.height),z.pixelStorei(R.UNPACK_SKIP_PIXELS,l),z.pixelStorei(R.UNPACK_SKIP_ROWS,u),z.pixelStorei(R.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=xt.get(e),r=xt.get(t),h=xt.get(n.__renderTarget),g=xt.get(r.__renderTarget);z.bindFramebuffer(R.READ_FRAMEBUFFER,h.__webglFramebuffer),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,xt.get(e).__webglTexture,i,d+n),R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,xt.get(t).__webglTexture,a,m+n)),R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.DEPTH_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||xt.has(e)){let n=xt.get(e),r=xt.get(t);z.bindFramebuffer(R.READ_FRAMEBUFFER,fe),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,pe);for(let e=0;e<c;e++)w?R.framebufferTextureLayer(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):R.framebufferTexture2D(R.READ_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,n.__webglTexture,i),T?R.framebufferTextureLayer(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):R.framebufferTexture2D(R.DRAW_FRAMEBUFFER,R.COLOR_ATTACHMENT0,R.TEXTURE_2D,r.__webglTexture,a),i===0?T?R.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):R.copyTexSubImage2D(v,a,f,p,l,u,o,s):R.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,R.COLOR_BUFFER_BIT,R.NEAREST);z.bindFramebuffer(R.READ_FRAMEBUFFER,null),z.bindFramebuffer(R.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?R.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):R.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?R.compressedTexSubImage2D(R.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):R.texSubImage2D(R.TEXTURE_2D,a,f,p,o,s,g,_,h);z.pixelStorei(R.UNPACK_ROW_LENGTH,y),z.pixelStorei(R.UNPACK_IMAGE_HEIGHT,b),z.pixelStorei(R.UNPACK_SKIP_PIXELS,x),z.pixelStorei(R.UNPACK_SKIP_ROWS,S),z.pixelStorei(R.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&R.generateMipmap(v),z.unbindTexture()},this.initRenderTarget=function(e){xt.get(e).__webglFramebuffer===void 0&&St.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?St.setTextureCube(e,0):e.isData3DTexture?St.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?St.setTexture2DArray(e,0):St.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){me=0,he=0,ge=null,z.reset(),fn.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return j}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=rt._getDrawingBufferColorSpace(e),t.unpackColorSpace=rt._getUnpackColorSpace()}},H=(e,t,n)=>Math.min(n,Math.max(t,e)),bh=(e,t,n)=>e+(t-e)*n,xh=(e,t,n)=>{let r=H((n-e)/(t-e),0,1);return r*r*(3-2*r)},Sh=(e,t)=>1-Math.exp(-e*t);function Ch(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function wh(e,t){let n=Math.imul(e,374761393)+Math.imul(t,668265263);return(((n=Math.imul(n^n>>>13,0x4bf19f61))^n>>>16)>>>0)/4294967296}function Th(e,t){let n=Math.floor(e),r=Math.floor(t),i=xh(0,1,e-n),a=xh(0,1,t-r);return bh(bh(wh(n,r),wh(n+1,r),i),bh(wh(n,r+1),wh(n+1,r+1),i),a)*2-1}var Eh=(e,t)=>Th(e,t)*.6+Th(e*2.1+9,t*2.1)*.28+Th(e*4.3,t*4.3+5)*.12,eg=3;function tg(e,t,n=[]){let r=[],i=(e,t,n,i,a)=>r.push({x:e,z:t,hx:n,hz:i,bank:a,s:0}),a=e.length,o=(e,t)=>{let n=Math.hypot(t.x-e.x,t.z-e.z);return{x:(t.x-e.x)/n,z:(t.z-e.z)/n}},s=e.map((n,r)=>{if(!t&&(r===0||r===a-1))return null;let i=o(e[(r+a-1)%a],n),s=o(n,e[(r+1)%a]),c=Math.acos(H(i.x*s.x+i.z*s.z,-1,1)),l=Math.sign(i.x*s.z-i.z*s.x),u=n.r??100,d=u*Math.tan(c/2);return{ax:n.x-i.x*d,az:n.z-i.z*d,bx:n.x+s.x*d,bz:n.z+s.z*d,d1:i,ang:c,sg:l,r:u,bank:(n.bank??0)*l}}),c=(e,t,n,r)=>{let a=Math.hypot(n-e,r-t),o=Math.max(1,Math.round(a/eg));for(let s=0;s<o;s++)i(bh(e,n,s/o),bh(t,r,s/o),(n-e)/a,(r-t)/a,0)},l,u;if(t){let e=s[a-1];l=e.bx,u=e.bz}else l=e[0].x,u=e[0].z;for(let o=+!t;o<(t?a:a-1);o++){let t=s[o];if(c(l,u,t.ax,t.az),t.ang<.01){e[o].y!==void 0&&n.push({i:r.length,y:e[o].y}),l=t.bx,u=t.bz;continue}let a=Math.max(2,Math.round(t.r*t.ang/eg));e[o].y!==void 0&&n.push({i:r.length+(a>>1),y:e[o].y});let d=-t.d1.z*t.sg,f=t.d1.x*t.sg;for(let e=0;e<a;e++){let n=t.ang*e/a,r=Math.cos(n),o=Math.sin(n);i(t.ax+t.r*(t.d1.x*o+d*(1-r)),t.az+t.r*(t.d1.z*o+f*(1-r)),t.d1.x*r+d*o,t.d1.z*r+f*o,t.bank)}l=t.bx,u=t.bz}if(!t){let t=e[a-1];c(l,u,t.x,t.z);let o=r[r.length-1];i(t.x,t.z,o.hx,o.hz,0),e[0].y!==void 0&&n.unshift({i:0,y:e[0].y}),t.y!==void 0&&n.push({i:r.length-1,y:t.y})}for(let e=0;e<2;e++){let e=r.map(e=>e.bank);r.forEach((n,i)=>{let a=0;for(let n=-7;n<=7;n++){let o=t?(i+n+r.length)%r.length:i+n;a+=e[o]??0}n.bank=a/15})}return r}var ng=new I(0,1,0),U=Math.PI/180;function rg(e,t,n){let r=e.length,i=[0];for(let t=1;t<=r;t++){let n=e[t-1],a=e[t%r];i.push(i[t-1]+Math.hypot(a.x-n.x,a.z-n.z))}let a=i[r],o=t.map(e=>({s:i[e.i],y:e.y}));if(n){let e=o[0],t=o[o.length-1];o.unshift({s:t.s-a,y:t.y}),o.push({s:e.s+a,y:e.y})}let s=e.map((e,t)=>{let n=0;for(;n<o.length-2&&o[n+1].s<i[t];)n++;let r=o[n],a=o[Math.min(n+1,o.length-1)];return a.s>r.s?bh(r.y,a.y,H((i[t]-r.s)/(a.s-r.s),0,1)):r.y});for(let e=0;e<2;e++)s=s.map((e,t)=>{let i=n?13:Math.min(13,t,r-1-t),a=0;for(let e=-i;e<=i;e++)a+=s[(t+e+r)%r];return a/(2*i+1)});return s}function ig(e,t,n){let r=1/0,i=e[0];for(let a of e){let e=(a.p.x-t)**2+(a.p.z-n)**2;e<r&&(r=e,i=a)}let a=t-i.p.x,o=n-i.p.z;return{y:i.p.y-(a*i.u.x+o*i.u.z)/i.u.y,d:Math.abs(a*i.r.x+o*i.r.z)/Math.hypot(i.r.x,i.r.z),far:Math.sqrt(r),f:i}}function ag(e,t,n,r,i,a=[],o){let s=e.map(()=>null),c=e.map((e,t)=>{let c=i[t];for(let n of a)if(Math.hypot(e.x-n.x,e.z-n.z)<n.r){let r=ig(n.to,e.x,e.z);if(r.far<60){let i=xh(...n.part??[13,54],r.far);c=bh(r.y+.05,c,i),e.bank*=xh(13,40,r.far),s[t]={u:r.f.u,k:xh(12,24,r.far)}}}let l={p:new I(e.x,c,e.z),t:new I(e.hx,0,e.hz),u:ng.clone(),r:new I,hw:n,ground:c,kind:r,gap:!1,s:0};return o?.(e,l),l.p.y+=Math.abs(Math.sin(e.bank))*l.hw,l}),l=c.length;return c.forEach((n,r)=>{let i=c[t?(r+l-1)%l:Math.max(0,r-1)].p,a=c[t?(r+1)%l:Math.min(l-1,r+1)].p;n.t.subVectors(a,i).normalize(),n.r.crossVectors(n.t,ng).normalize(),n.u.crossVectors(n.r,n.t).normalize();let o=Math.cos(e[r].bank),u=Math.sin(e[r].bank);n.u.multiplyScalar(o).addScaledVector(n.r,u).normalize();let d=s[r];d&&n.u.lerp(d.u,1-d.k).addScaledVector(n.t,-n.u.dot(n.t)).normalize(),n.r.crossVectors(n.t,n.u).normalize()}),c}var og={x:285,z:-836,hx:150,hz:188,y:29},sg={x0:128,x1:432,z:-640,y:34},cg=[[280,-600],[280,-430],[378,-210],[368,30],[470,250],[536,470],[552,600],[560,720]],lg={x:-465,z:-850},ug={bridge:{x:552,z:600,half:5,run:52,slope:.14},quarry:{x:-440,z:-930,half:7,run:44,slope:.13}},dg=[{x:165,z:600,rBottom:20,rTop:6,shift:11.2},{x:92,z:588.8,rBottom:20,rTop:6,shift:11.2}],fg=5,pg=e=>(t,n)=>{if(Math.abs(t.z-e.z)>1)return;let r=Math.abs(t.x-e.x),i=e.run+e.half-r;i<=0||(n.p.y+=i<20?e.slope*i*i/40:e.slope*(i-10),n.kind=`ramp`,n.gap=r<e.half)},mg=[{slot:0,name:`RIM`,min:78,max:126,hard:146,x:-1090,z:-1180,hx:-1,hz:0,half:7,run:40,slope:.13,drop:4,crest:4,hill:50},{slot:1,name:`STEP ONE`,min:83,max:125,hard:132,x:-1250,z:-950,hx:0,hz:1,half:7,run:38,slope:.12,drop:9,crest:9,hill:58},{slot:2,name:`STEP TWO`,min:89,max:111,hard:116,x:-1250,z:-800,hx:0,hz:1,half:7,run:38,slope:.1,drop:9,crest:9,hill:42},{slot:3,name:`ELBOW`,min:62,max:117,hard:141,x:-1130,z:-560,hx:1,hz:0,half:5,run:30,slope:.14,drop:2,crest:2,hill:36},{slot:4,name:`CLIFF`,min:104,max:117,hard:122,x:-1010,z:-350,hx:0,hz:1,half:10,run:40,slope:.1,drop:16,crest:16,hill:56},{slot:5,name:`BIG GAP`,min:116,max:132,hard:143,x:-1262,z:40,hx:0,hz:1,half:20,run:45,slope:.14,drop:14,crest:12,hill:60},{slot:5,name:`SMALL GAP`,min:82,max:126,hard:142,alt:!0,x:-1212,z:10,hx:0,hz:1,half:6,run:30,slope:.09,drop:14,crest:13,hill:74},{slot:6,name:`CANYON`,min:106,max:131,hard:141,x:-1262,z:340,hx:0,hz:1,half:18,run:50,slope:.13,drop:24,crest:22,hill:84}],hg={from:{x:930,z:-680,y:35.2},to:{x:600,z:-1045,y:42}},gg=[-905,-1085],_g=(e,t,n,r,i,a,o,s)=>({slot:e,name:t,min:s[0].kph[0],max:s[s.length-1].kph[1],x:n,z:r,hx:i,hz:a,half:2,run:36,slope:.12,drop:3,crest:3,hill:o,targets:s}),vg=[_g(0,`GANGWAY`,942,705,0,1,50,[{d:26,lane:0,r:12,pts:100,kph:[64,107]}]),_g(1,`PORT SIDE`,820,870,-1,0,50,[{d:22,lane:-4,r:11,pts:100,kph:[58,98]}]),_g(2,`SHORT ROPE`,680,870,-1,0,44,[{d:14,lane:3.5,r:9,pts:100,kph:[30,79]}]),_g(3,`LONG HAUL`,550,870,-1,0,60,[{d:42,lane:0,r:11,pts:100,kph:[101,135]}]),_g(4,`TIGHT TURN`,585,782,1,0,46,[{d:22,lane:4,r:10,pts:100,kph:[61,96]}]),_g(5,`LAST CALL`,720,782,1,0,62,[{d:17,lane:-4,r:9,pts:100,kph:[30,91]},{d:42,lane:4,r:7,pts:200,kph:[107,127]}])],yg=[[`WARM UP`,60],[`FULL SWING`,100],[`TIPTOE`,48],[`HOMEWARD`,80]],bg=(e,t)=>(t.x-e.x)*e.hx+(t.z-e.z)*e.hz,xg=(e,t)=>Math.abs((t.x-e.x)*e.hz-(t.z-e.z)*e.hx),Sg=e=>(t,n)=>{n.ground=n.p.y-.3;for(let r of e){if(xg(r,t)>3)continue;r.targets&&(n.hw=Math.max(n.hw,bh(6,9,xh(-r.run-20,-r.run,bg(r,t))*(1-xh(r.hill,r.hill+24,bg(r,t))))));let e=bg(r,t),i=r.run+r.half+e,a=e-r.half;e<=-r.half&&i>0?(n.p.y+=i<20?r.slope*i*i/40:r.slope*(i-10),n.kind=`ramp`):a>=0&&a<r.hill?(n.p.y+=r.crest*(1-xh(0,r.hill,a)),a<34?n.kind=`ramp`:n.ground=n.p.y):Math.abs(e)<r.half&&(n.kind=`ramp`,n.gap=!0,n.ground-=9)}};function Cg(e,t){let n=[],r=0,i=0;for(let a=0;a<=72;a++){let o=a/72*Math.PI*2;n.push({p:new I(e.x-r,t+i,e.z-e.shift*xh(0,1,a/72)),t:new I,u:new I(Math.sin(o),Math.cos(o),0),r:new I,hw:fg,ground:t,kind:`loop`,gap:!1,s:0});let s=(a+.5)/72*Math.PI*2,c=bh(e.rTop,e.rBottom,(1+Math.cos(s))/2)*Math.PI*2/72;r+=Math.cos(s)*c,i+=Math.sin(s)*c}return n.forEach((e,t)=>{e.t.subVectors(n[Math.min(72,t+1)].p,n[Math.max(0,t-1)].p).normalize(),e.r.crossVectors(e.t,e.u).normalize(),e.u.crossVectors(e.r,e.t).normalize()}),n}var wg=[`harvest`,`quarry`,`harbor`,`tour`];function Tg(){let e=(e,t={})=>{let n=[],r=tg(e,!!t.closed,n),i=rg(r,n,!!t.closed);for(let e of t.steps??[]){let t=r.findIndex(t=>xg(e,t)<1&&Math.abs(bg(e,t))<e.half+3&&bg(e,t)>=e.half-3);for(;t-->0;)i[t]+=e.drop}return ag(r,!!t.closed,t.hw??6,t.kind??`road`,i,t.joins,t.tweak)},t=(e,t,n,r,i)=>r*Math.exp(-((e.x-t)**2+(e.z-n)**2)/(2*i*i)),n=e([{x:-860,z:330,r:110,bank:6*U,y:14},{x:-800,z:-500,r:150,bank:9*U,y:22},{x:-140,z:-500,r:200,bank:4*U,y:26},{x:30,z:-640,r:140,bank:3*U,y:34},{x:640,z:-640,r:160,bank:9*U,y:34},{x:760,z:-380,r:180,bank:5*U,y:22},{x:940,z:-200,r:150,bank:6*U,y:6},{x:940,z:330,r:95,bank:5*U,y:2.5},{x:560,z:330,r:900,y:15},{x:300,z:330,r:900,y:13},{x:110,z:330,r:210,bank:5*U,y:4},{x:-60,z:520,r:180,bank:4*U,y:7},{x:-330,z:560,r:200,bank:7*U,y:14},{x:-560,z:820,r:110,bank:10*U,y:32},{x:-760,z:640,r:100,bank:9*U,y:44},{x:-1e3,z:760,r:90,bank:10*U,y:40},{x:-1010,z:480,r:120,bank:7*U,y:26}],{closed:!0,tweak:(e,n)=>{(e.z<-630&&e.x>sg.x0&&e.x<sg.x1||Math.abs(e.z-330)<3&&e.x>235&&e.x<760)&&(n.kind=`deck`),n.p.y+=t(e,-420,-500,2.8,24),n.kind===`road`&&(n.ground=n.p.y)}}),r=2.5,i=(e,t,n)=>{t.hw=bh(fg,6,xh(0,45,Math.abs(e.x-n)))},[a,o]=dg,s=Cg(a,r),c=s[72].p,l=Cg(o,r),u=l[72].p,d=e([{x:940,z:100,y:r},{x:940,z:600,r:80,bank:8*U,y:r},{x:a.x,z:600,y:r}],{joins:[{to:n,x:940,z:180,r:200}],tweak:(e,t)=>{pg(ug.bridge)(e,t),e.x<260&&i(e,t,a.x)}}),f=e([{x:c.x,z:c.z,y:r},{x:o.x,z:o.z,y:r}],{hw:fg}),p=e([{x:u.x,z:u.z,y:r},{x:-20,z:u.z,r:130,y:3.5},{x:-132,z:530.7,r:150,y:8},{x:-245,z:547.4,y:12}],{joins:[{to:n,x:-190,z:540,r:240}],tweak:(e,t)=>i(e,t,u.x)}),m=[...d,...s.slice(1),...f.slice(1),...l.slice(1),...p.slice(1)],h=e([{x:-819.8,z:-225,y:18},{x:-778,z:-1060,r:120,bank:7*U,y:44},{x:-230,z:-1060,r:120,bank:7*U,y:40},{x:-230,z:-640,r:90,bank:9*U,y:28},{x:-690,z:-640,r:85,bank:11*U,y:16},{x:-690,z:-930,r:85,bank:11*U,y:6},{x:-560,z:-930,r:900,y:5},{x:-330,z:-930,r:400,y:5},{x:-140,z:-880,r:110,bank:5*U,y:9},{x:-45,z:-640,r:100,bank:5*U,y:31},{x:124,z:-640,y:34}],{joins:[{to:n,x:-812,z:-300,r:190},{to:n,x:90,z:-640,r:200}],tweak:(e,t)=>{pg(ug.quarry)(e,t),Math.abs(e.x+230)<2&&e.z>-975&&e.z<-825&&(t.kind=`deck`)}}),g=e([{x:436,z:-640,y:34},{x:520,z:-640,r:55,bank:4*U,y:33},{x:500,z:-470,r:90,bank:6*U,y:23},{x:420,z:-360,r:80,bank:6*U,y:15},{x:490,z:-190,r:100,bank:6*U,y:7},{x:470,z:-60,r:62,bank:8*U,y:4},{x:60,z:-60,r:260,y:4},{x:-240,z:-150,r:170,bank:5*U,y:9},{x:-560,z:-30,r:220,bank:4*U,y:8},{x:-833.3,z:-40,r:80,bank:4*U,y:14},{x:-820.5,z:-216,y:18}],{joins:[{to:n,x:470,z:-640,r:110},{to:n,x:-826,z:-130,r:160}],tweak:(e,n)=>{e.z>-64&&e.x>338&&e.x<402&&(n.kind=`deck`),n.p.y+=t(e,-90,-105,2.4,18),n.kind===`road`&&(n.ground=n.p.y)}}),_=e([{x:-855,z:260,y:15},{x:-840,z:55,r:85,bank:5*U,y:12},{x:-470,z:60,r:180,bank:5*U,y:6},{x:-270,z:190,r:120,bank:7*U,y:9},{x:-30,z:90,r:150,bank:6*U,y:4},{x:315,z:120,r:90,bank:8*U,y:2.5},{x:315,z:600,r:70,bank:6*U,y:r},{x:215,z:600,y:r}],{joins:[{to:n,x:-848,z:170,r:150},{to:d,x:240,z:600,r:100}],tweak:(e,n)=>{n.p.y+=t(e,-590,58,2.6,17)+t(e,-150,140,2.8,17)+t(e,120,103,2.4,17),n.ground=n.p.y}}),v=e([{x:470,z:600,y:r},{x:405,z:600,r:58,bank:5*U,y:r},{x:405,z:300,r:160,bank:4*U,y:2},{x:300,z:60,r:170,bank:4*U,y:3},{x:305,z:-180,r:160,bank:4*U,y:6},{x:205,z:-400,r:110,bank:6*U,y:15},{x:-94,z:-537.9,r:52,bank:6*U,y:28},{x:-12,z:-605.4,y:32}],{joins:[{to:d,x:440,z:600,r:80},{to:g,x:303,z:-60,r:90},{to:n,x:-50,z:-574,r:90}]}),y=e([{x:232,z:-60,y:4},{x:165,z:-60,r:50,y:4},{x:150,z:-230,r:70,y:10},{x:-70,z:-330,y:14}],{hw:4,kind:`dirt`,joins:[{to:g,x:200,z:-60,r:90}]}),b=mg.filter(e=>!e.alt),x=mg.filter(e=>e.alt),S=e([{x:-836,z:20,y:-34},{x:-905,z:-120,r:70,y:-22},{x:-905,z:-960,r:900,y:34},{x:-905,z:-1180,r:70,bank:8*U,y:37},{x:-1250,z:-1180,r:70,bank:9*U,y:36},{x:-1250,z:-560,r:60,bank:9*U,y:34},{x:-1010,z:-560,r:50,bank:9*U,y:33},{x:-1010,z:-130,r:55,bank:9*U,y:32},{x:-1262,z:-130,r:45,bank:8*U,y:32},{x:-1262,z:640,r:80,bank:8*U,y:31},{x:-1040,z:640,r:60,y:33},{x:-1006,z:585,y:35}],{joins:[{to:n,x:-836,z:20,r:110},{to:n,x:-1006,z:585,r:80}],steps:b,tweak:Sg(b)}),C=(e,t,n)=>e.reduce((e,r)=>Math.hypot(r.p.x-t,r.p.z-n)<Math.hypot(e.p.x-t,e.p.z-n)?r:e),w=e([{x:-1130,z:-130,y:56},{x:-1212,z:-130,r:45,bank:7*U,y:56},{x:-1212,z:95,r:160,y:56},{x:-1262,z:185,r:160,y:56},{x:-1262,z:225,y:56}],{joins:[{to:S,x:-1130,z:-130,r:100},{to:S,x:-1262,z:225,r:100}],steps:x,tweak:Sg(x)}),T=Sg(vg),E=(e,t)=>e-3*t,D=e([{x:942,z:490,y:E(3.2,6)},{x:942,z:630,r:900,y:E(4,6)},{x:942,z:690,r:900,y:E(5.2,6)},{x:942,z:765,r:900,y:E(2.4,5)},{x:942,z:870,r:50,bank:4*U,y:E(8.5,5)},{x:850,z:870,r:900,y:E(12,5)},{x:490,z:870,r:900,y:E(3,2)},{x:446,z:870,r:43,bank:7*U,y:E(5,2)},{x:446,z:782,r:43,bank:7*U,y:E(7,2)},{x:530,z:782,r:900,y:E(9,2)},{x:800,z:782,r:900,y:3},{x:905,z:782,r:45,bank:4*U,y:3},{x:905,z:650,r:900,y:3.6},{x:905,z:597,y:3}],{joins:[{to:d,x:942,z:500,r:110,part:[11,28]},{to:d,x:905,z:597,r:60,part:[11,28]}],steps:vg,tweak:(e,t)=>{T(e,t),e.z>662?t.kind=`deck`:(t.kind=`road`,t.ground=t.p.y)}}),ee=e([{x:800,z:-338,y:20},{x:862,z:-402,r:60,bank:4*U,y:23},{x:930,z:-510,r:110,bank:4*U,y:29},{...hg.from}],{joins:[{to:n,x:800,z:-338,r:110}]}),te=e([{...hg.to},{x:600,z:-1114,r:28,bank:5*U,y:42},{x:657,z:-1114,r:28,bank:5*U,y:42},{x:657,z:-640,r:130,y:36},{x:692,z:-526,y:29}],{joins:[{to:n,x:692,z:-526,r:130}]}),O=[{name:`main`,frames:n,closed:!0},...[[`harbor`,m],[`quarry`,h],[`gorge`,g],[`farm`,_],[`river`,v],[`lane`,y],[`mesa`,S],[`bypass`,w],[`pier`,D],[`works`,ee],[`weir`,te]].map(([e,t])=>({name:e,frames:t,closed:!1}))],ne=(e,t,n)=>e.reduce((e,r,i)=>{let a=(r.p.x-t)**2+(r.p.z-n)**2;return a<e.d?{d:a,i}:e},{d:1/0,i:0}).i,k=e=>[e[0].p.x,e[0].p.z],A=e=>[e[e.length-1].p.x,e[e.length-1].p.z],j={},re={},ie=(e,t,r)=>{let i=[],a=[];for(let[e,[t,o,s]]of r.entries()){let c=ne(t,...o),l=ne(t,...s),u=l>c?t.slice(c,l):[...t.slice(c),...t.slice(0,l)];if(t!==n){let[t,,i]=r[(e+r.length-1)%r.length],o=e=>Math.sqrt(t.reduce((t,n)=>Math.min(t,n.p.distanceToSquared(e.p)),1/0)),s=t!==n&&ne(t,...i)>=t.length-2,c=s?t[t.length-30]:u[0],l=s?u[0]:u.find(e=>o(e)>30),d=Math.atan2(c.t.x*l.t.z-c.t.z*l.t.x,c.t.dot(l.t));a.push({f:s?u[0]:u.find(e=>o(e)>6),way:d>.4?`right`:d<-.4?`left`:`ahead`})}i.push(...u)}let o=ne(i,...t);i=[...i.slice(o),...i.slice(0,o)];let s=0,c=new Map;j[e]=[...i,i[0]].map((e,t,n)=>(t&&(s+=e.p.distanceTo(n[t-1].p)),c.has(e)||c.set(e,s),{...e,s})),re[e]=a.map(e=>({s:c.get(e.f),way:e.way})).sort((e,t)=>e.s-t.s)};ie(`harvest`,[-640,57],[[_,k(_),A(_)],[m,A(_),A(m)],[n,A(m),k(_)]]),ie(`quarry`,[190,-60],[[h,k(h),A(h)],[n,A(h),k(g)],[g,k(g),A(g)],[n,A(g),k(h)]]),ie(`harbor`,[940,-40],[[m,k(m),k(v)],[v,k(v),A(v)],[n,A(v),k(m)]]),ie(`tour`,[230,-640],[[m,k(m),A(m)],[n,A(m),k(h)],[h,k(h),A(h)],[n,A(h),k(m)]]);let ae=e=>{let t=0;return e.map((n,r)=>(r&&(t+=n.p.distanceTo(e[r-1].p)),{...n,s:t}))},oe=S.indexOf(C(S,...gg)),M=S.indexOf(C(S,w[0].p.x,w[0].p.z)),se=S.indexOf(C(S,w.at(-1).p.x,w.at(-1).p.z)),ce=(e,t)=>{let n=e=>e.gap&&xg(t,e.p)<1&&Math.abs(bg(t,e.p))<t.half,r=e.findIndex(n),i=e.findLastIndex(n);return{...t,lip:e[r-1].p,far:e[i+1].p,t:new I(t.hx,0,t.hz)}},N=ae(D.slice(D.indexOf(C(D,942,588)),D.indexOf(C(D,905,700)))),P={line:ae(S.slice(oe)),easy:ae([...S.slice(oe,M),...w,...S.slice(se+1)]),jumps:mg.map(e=>ce(e.alt?w:S,e))},le=m.indexOf(C(m,300,600)),ue=m.indexOf(C(m,-30,u.z)),de=m.slice(le,ue),fe=m.slice(le,ue+1).reverse().map(e=>({...e,t:e.t.clone().negate(),r:e.r.clone().negate()})),pe=ae([...de,...fe]),me=[];pe.forEach((e,t)=>{if(e.kind!==`loop`)return;let n=me.at(-1);n&&n[1]===t-1?n[1]=t:me.push([t,t])});let he={fold:de.length,line:pe,easy:pe,jumps:yg.map(([e,t],n)=>{let[r,i]=me[n],a=pe[r];return{slot:n,name:e,top:t,min:40,max:240,x:a.p.x,z:a.p.z,hx:a.t.x,hz:a.t.z,half:0,run:0,slope:0,drop:0,crest:0,hill:0,targets:[{d:0,lane:0,r:0,pts:100,kph:[t-6,t+6]}],lip:a.p,far:pe[i].p,t:a.t,at:[r,i]}})},ge=j.quarry,F=ae([...ge.slice(ne(ge,sg.x0+4,sg.z)),...ge.slice(1,ne(ge,-806,-212))]),_e=j.harvest,ve=ae(_e.slice(ne(_e,-190,540))),ye=(e,t,n,r,i)=>({f:e[ne(e,t,n)],ahead:r,right:i}),be=(e,t,n)=>({f:e,ahead:t,right:``,left:n});return{side:[be(C(n,-844,78),`QUARRY`,`STUNTS`),be(C(S,-1098,-130),`BIG GAP`,`SMALL`),{f:d[ne(d,940,478)],ahead:`STUNTS`,right:`BRIDGE`},be(C(n,757,-392),`CITY`,`PIPE`)],mesa:P,pier:{line:N,easy:N,jumps:vg.map(e=>ce(D,e))},loops:he,final:F,pines:ve,roads:O,main:n,routes:j,turns:re,forks:[ye(n,-855.5,268,`QUARRY`,`FARMS`),ye(n,-819,-240,`PIT`,`DAM`),ye(n,444,-640,`CITY`,`GORGE`),ye(n,940,130,`DOCKS`,`BRIDGE`),ye(m,474,600,`FAIR`,`RIVER`)]}}var Eg={red:{title:`RED CAR`,note:`SURE-FOOTED`,color:0xe02a1f,hood:[`#c01810`,`#ff4030`,`#901008`],power:1,grip:1,tail:1},blue:{title:`BUCK'S CAR`,note:`QUICKER, SLIDES`,color:2646240,hood:[`#1c48b8`,`#4888ff`,`#102c78`],power:1.2,grip:.92,tail:.96,from:`farm`},taxi:{title:`GUS'S TAXI`,note:`SLOW, STICKS`,color:0xf4c010,hood:[`#d8a000`,`#ffe040`,`#202020`],power:.92,grip:1.2,tail:1,shape:`taxi`,from:`city`},orange:{title:`FLINT'S CAR`,note:`QUICK AND SURE`,color:0xf07018,hood:[`#c85408`,`#ff9040`,`#803000`],power:1.25,grip:1.14,tail:1,from:`final`},pickup:{title:`FARM PICKUP`,note:`GRASS IS A ROAD TO IT`,color:5020232,hood:[`#3a7c38`,`#68b860`,`#e8dcc0`],power:.95,grip:.95,tail:1,soft:1.55,shape:`pickup`,from:`herd`},van:{title:`FISH VAN`,note:`HEAVY, SHOVES CARS ASIDE`,color:0xff8fa4,hood:[`#e87088`,`#ffb4c0`,`#f4f0e4`],power:.9,grip:.97,tail:1,heavy:1.8,shape:`van`,from:`fish`},rod:{title:`HOT ROD`,note:`WILD, TAIL HANGS OUT`,color:1316382,hood:[`#14161e`,`#5a6480`,`#d82a20`],power:1.28,grip:1,tail:.86,shape:`rod`,from:`bowl`},dare:{title:`DAREDEVIL`,note:`STANDS HARD LANDINGS`,color:0xf2f2ee,hood:[`#d8d8d0`,`#ffffff`,`#d82a20`],power:1.15,grip:1.08,tail:1,firm:1.4,shape:`dare`,from:`stunts`},comet:{title:`COMET`,note:`THE BEST THERE IS`,color:8008912,hood:[`#6428b0`,`#9850f0`,`#f0c030`],power:1.4,grip:1.25,tail:1,soft:1.2,firm:1.4,jets:!0,shape:`comet`,from:`all`}},e_={red:`#ff7060`,blue:`#60a0ff`,taxi:`#ffd840`,orange:`#ff9840`,pickup:`#80d878`,van:`#ffa8b8`,rod:`#b8c4e0`,dare:`#ffffff`,comet:`#d0a0ff`},t_=Object.keys(Eg),n_=e=>{let{power:t,grip:n,tail:r,soft:i=1,heavy:a=1,firm:o=1,jets:s=!1}=Eg[e];return{power:t,grip:n,tail:r,soft:i,heavy:a,firm:o,jets:s}},r_={red:{pitch:1,mix:[.34,.3,.14,.22,.12],open:1,noise:1,lope:[.05,.05],horn:[65,69],long:.45},blue:{pitch:1.12,mix:[.2,.32,.26,.12,.2],open:1.25,noise:.8,lope:[.04,.04],horn:[69,74],long:.4},taxi:{pitch:.92,mix:[.26,.22,.04,.42,.04],open:.68,noise:1.3,lope:[.07,.03],horn:[67,67.4],long:.22},orange:{pitch:.94,mix:[.32,.38,.06,.1,.3],open:1.45,noise:.8,lope:[.045,.02],horn:[72,76,79],long:.4},pickup:{pitch:.75,mix:[.4,.24,.22,.12,.06],open:.85,noise:2,lope:[.08,.06],horn:[60,57],gap:.2,long:.2},van:{pitch:.66,mix:[.5,.16,.3,.06,.02],open:.5,noise:1.7,lope:[.07,.07],horn:[48,53],long:.7},rod:{pitch:.56,mix:[.52,.42,.06,.16,.18],open:1.35,noise:1.2,lope:[.095,.03],horn:[53,57,60],long:.55},dare:{pitch:.84,mix:[.3,.3,.3,.34,.1],open:1.4,noise:1.6,lope:[.08,.05],horn:[60,64,67,72],gap:.13,long:.12},comet:{pitch:.8,mix:[.38,.34,.04,.2,.36],open:1.55,noise:.7,lope:[.05,.015],horn:[67,72,76,79],long:.6}},i_={red:[`#58606c`,`#a8b0bc`,`#181c28`,`#5868a0`],blue:[`#34486c`,`#7898c8`,`#10182c`,`#60a0ff`],taxi:[`#4c483c`,`#b0a070`,`#181818`,`#d0a828`],orange:[`#383c44`,`#c87838`,`#181818`,`#ff9040`],pickup:[`#6c4c30`,`#b08858`,`#2c1c10`,`#a87848`],van:[`#a09880`,`#e8e0c8`,`#404040`,`#f0e8d8`],rod:[`#1c1c24`,`#80889c`,`#480c08`,`#e83828`],dare:[`#283c70`,`#c8d0e0`,`#181818`,`#e83828`],comet:[`#2c1c48`,`#d0a840`,`#180c28`,`#f0c030`]},a_=[[`title`,9],[`demo`,16],[`scores`,7],[`demo2`,14],[`howto`,9]],o_=[{name:`COW`,pts:4e4},{name:`MOO`,pts:25e3},{name:`HAY`,pts:15e3},{name:`BAL`,pts:8e3},{name:`ACE`,pts:3e3}],s_=`ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-! `,c_=.3,l_=15,u_=30,d_=4.5,f_=7,p_=class{phase=`attract`;t=0;scene=0;step=0;pick=[0,0,0,0];left=l_;real=[];name=``;cur=0;rank=-1;cues=[];event=null;g;constructor(e){this.g=e,e.newGame({demo:!0,course:`harvest`})}get table(){return[...this.real,...o_].sort((e,t)=>t.pts-e.pts).slice(0,5)}get sceneName(){return a_[this.scene][0]}get driving(){return this.phase===`play`||this.phase===`over`}go(e){this.phase=e,this.t=0}car=`red`;toAttract(e=0){this.go(`attract`),this.scene=e,this.g.fresh=null,this.g.setCar(`red`),this.g.car.manual=!1,this.g.newGame({demo:!0,course:a_[e][0]===`demo`?`harbor`:a_[e][0]===`demo2`?`quarry`:`harvest`})}racer=`red`;get choice(){return t_[this.pick[2]]}manual=!1;startEvent(e=this.event){this.g.setCar(this.car),this.g.car.manual=this.manual,this.g.startEvent(e),this.cues.push(`ok`),this.go(`play`)}press(e){if(this.event&&this.phase===`attract`)e===`start`&&this.startEvent();else{if(e===`up`||e===`down`){if(this.phase===`select`&&this.step===1)e=e===`down`?`right`:`left`;else if(this.phase===`entry`&&e===`down`)e=`back`;else return}if(this.phase===`attract`||this.phase===`table`){if(e!==`start`||this.phase===`table`&&this.t<c_)return;this.cues.push(`coin`),this.step=0,this.pick[2]=Math.max(0,t_.indexOf(this.g.owns(this.racer)?this.racer:`red`)),this.left=l_,this.go(`select`)}else if(!(this.t<c_)){if(this.phase===`select`){if(e===`left`||e===`right`){let t=this.step,n=t===1||t===2,r=t===1?wg.length:t_.length,i=n?(this.pick[t]+(e===`right`?1:r-1))%r:+(e===`right`);this.pick[this.step]!==i&&(this.pick[this.step]=i,this.cues.push(`move`))}else e===`back`?this.step?(this.step--,this.left=l_,this.t=0,this.cues.push(`back`)):this.toAttract():this.step===2&&!this.g.owns(this.choice)?this.cues.push(`back`):this.confirm()}else this.phase===`entry`&&(e===`left`||e===`right`?(this.cur=(this.cur+(e===`right`?1:39))%40,this.cues.push(`move`)):e===`back`?(this.name=this.name.slice(0,-1),this.cues.push(`back`)):(this.name+=s_[this.cur],this.cues.push(`ok`),this.name.length>=3&&this.commit()))}}}confirm(){this.t=0,!this.step&&this.pick[0]?(this.g.setCar(this.car),this.g.newGame({course:`harvest`,back:170}),this.g.car.manual=this.manual,this.cues.push(`ignition`),this.go(`play`)):(this.step===2&&(this.g.owns(this.choice)?this.racer=this.choice:this.pick[2]=t_.indexOf(this.g.owns(this.racer)?this.racer:this.racer=`red`)),this.step<3?(this.step++,this.left=l_,this.cues.push(`ok`)):(this.g.setCar(this.racer),this.g.car.manual=this.pick[3]===1,this.g.newGame({timed:!0,course:wg[this.pick[1]]}),this.cues.push(`ignition`),this.go(`play`)))}commit(){let e={name:this.name.padEnd(3,`.`).slice(0,3),pts:this.g.score,car:this.g.carName};this.real=[e,...this.real].sort((e,t)=>t.pts-e.pts).slice(0,5),this.rank=this.table.indexOf(e),this.go(`table`)}quit(){this.driving&&this.toAttract()}update(e){switch(this.t+=e,this.phase){case`attract`:if(this.t>a_[this.scene][1]){let e=(this.scene+1)%a_.length;a_[e][0].startsWith(`demo`)?this.toAttract(e):(this.t=0,this.scene=e)}break;case`select`:{let t=Math.ceil(this.left);this.left-=e,Math.ceil(this.left)<t&&this.left<5&&this.cues.push(`tick`),this.left<=0&&this.confirm();break}case`play`:this.g.over&&(this.go(`over`),this.g.finished===null&&this.cues.push(`gameover`));break;case`over`:if(this.t<d_)break;this.g.score>0&&this.g.score>=this.table[4].pts?(this.name=``,this.cur=0,this.left=u_,this.go(`entry`),this.cues.push(`entry`)):(this.rank=-1,this.go(`table`));break;case`entry`:this.left-=e,this.left<=0&&this.commit();break;case`table`:this.t>f_&&this.toAttract()}}};function m_(e,t){let n=Ch(t),r=Math.floor(e*2),i=new Float32Array(r),a=new Float32Array(r),o=(t,i,a,o,s,c)=>{let l=Math.floor(i*e),u=Math.min(r-l,Math.floor(c*7*e)),d=2*Math.PI*Math.min(a,e*.42)/e,f=Math.sin(d)/(2*o),p=1/(1+f),m=-2*Math.cos(d)*p,h=(1-f)*p,g=f*p*Math.sqrt(e/a*o*.5),_=0,v=0,y=0,b=0;for(let r=0;r<u;r++){let i=n()*2-1,a=g*(i-v)-m*y-h*b;v=_,_=i,b=y,y=a,t[l+r]+=a*s*Math.min(1,r/(.0012*e))*Math.exp(-r/(c*e))}},s=(t,n,i,o,s)=>{let c=Math.floor(t*e),l=0;for(let t=0;t<s*6*e&&c+t<r;t++){let r=t/e;l+=2*Math.PI*(i+(n-i)*Math.exp(-r/.035))/e,a[c+t]+=Math.sin(l)*o*Math.min(1,r/.002)*Math.exp(-r/s)}};s(0,170,58,.62,.07),s(.13,120,50,.26,.07),o(i,0,420,.6,1.5,.05),o(i,0,1600,.6,1.1,.035),o(i,.002,3600,.7,.6,.018);for(let e=.012;e<.75;e+=-Math.log(1-n())/(190*Math.exp(-e/.2)+9))o(i,e,380*2**(n()*3.6),.8+n()*1.6,(.3+1.2*n()**2)*Math.exp(-e/.27),.006+n()*.028);o(i,.02,1500,.5,.75,.13),o(i,.17,700,.6,.6,.06);for(let t=0;t<16;t++){let o=130*1.2**t*(.94+n()*.12),s=.075*(130/o)**.3,c=Math.exp(-1/(s*e)),l=2*c*Math.cos(2*Math.PI*o/e),u=.55*(1-c)*(o/130)**.35*(.5+n()*.7),d=0,f=0;for(let e=0;e<r;e++){let t=i[e]*u+l*d-c*c*f;f=d,d=t,a[e]+=t}}for(let e=0;e<r;e++)a[e]+=i[e]*.9;o(a,.045,5200,.6,.42,.07),o(a,.09,6500,.7,.24,.14);for(let e=0;e<34;e++){let e=n()**1.6;o(a,.08+e*.85,3200+n()*5e3,14,.2*(1-e*.75)*(.3+n()),.006+n()*.012)}for(let e=0,t=.62+n()*.08;e<5;e++){let r=.36*.72**e;o(a,t,480+n()*500,2.5,r,.022),o(a,t,1700+n()*1200,3,r*.8,.014),t+=.2*.8**e*(.8+n()*.4)}let c=0;for(let e=0;e<r;e++)a[e]=Math.tanh(a[e]*1.1),c=Math.max(c,Math.abs(a[e]));for(let t=0;t<r;t++)a[t]=Math.round(a[t]/c*Math.min(1,(r-t)/(.1*e))*511)/511;return a}var h_={c:0,d:2,e:4,f:5,g:7,a:9,b:11},g_=e=>e===`-`?-1:e===`.`?0:12*(Number(e.at(-1))+1)+h_[e[0]]+ +(e[1]===`#`),__=e=>e.trim().split(/\s+/).map(g_),v_=(e,t)=>Array(t).fill(e).join(` `),y_=(...e)=>e.map(e=>{let t=`${e.slice(0,-1)}${Number(e.at(-1))+1}`;return`${e} . ${e} ${e} ${t} . ${e} . ${e} . ${e} ${e} ${t} . ${t} .`}).join(` `),b_=(...e)=>e.map(e=>`. . ${e} . . . ${e} ${e} . . ${e} . . ${e} . .`).join(` `),x_=v_(`.`,16),S_=(...e)=>e.map(e=>`${e} - ${e} ${e} . ${e} ${e} . ${e} - ${e} ${e} . ${e} ${e.slice(0,-1)}${Number(e.at(-1))+1} .`).join(` `),C_=(...e)=>e.map(e=>`${e} - - - - - . ${e} - - - - - - . .`).join(` `),w_=(...e)=>e.map(e=>`${e} ${v_(`-`,15)}`).join(` `),T_=(...e)=>e.map(e=>`${e} - . . . . ${e} - . . . . ${e} - ${e} -`).join(` `),E_=(e,t)=>e.map(e=>e>0?e+t:e),e1=v_(`d2 . d2 d2 . . f2 - . d2 . g2 - f2 c2 -`,4),t1=[`d2`,`d2`,`f2`,`c2`,`d2`,`d2`,`g1`,`a1`],n1=[`f2`,`c2`,`g1`,`d2`,`f2`,`c2`,`a1`,`a1`],r1=[`a1`,`a1`,`a1`,`a1`],i1=__(`${e1} ${S_(...t1,...t1,...n1,...r1)}`),a1=__(`${e1} ${C_(...t1,...t1,...n1,...r1)}`),o1=`d4 - - - - - f4 - - - - - e4 - d4 -`,s1=e=>`${e} ${v_(`-`,11)} . . . .`,c1=`${o1} ${s1(`d4`)} ${o1} ${s1(`e4`)} ${o1} a4 - - - - - g4 - f4 - - - . . . .  g4 - - - - - e4 - d4 - - - - - . .  ${s1(`e4`)}`,l1={attract:{bpm:108,vol:.6,parts:[[`growl`,i1],[`power`,E_(a1,12)],[`power`,E_(a1,19)],[`brass`,__(`${v_(x_,4)} ${c1} ${c1} ${v_(x_,8)} ${T_(`e4`,`f#4`,`e4`,`e4`)}`)],[`brass`,__(`${v_(x_,20)} ${v_(x_,8)} ${T_(`c#4`,`d4`,`c#4`,`c#4`)}`)],[`lead`,__(`${v_(x_,12)} ${c1}
        ${s1(`f4`)} g4 - - - - - - - e4 - - - . . . .  ${s1(`g4`)} a4 - - - - - - - f4 - - - . . . .  ${s1(`a4`)} g4 - - - - - - - e4 - - - . . . .  ${s1(`e4`)} ${s1(`e4`)} ${v_(x_,4)}`)],...[[`f3`,`f3`,`f3`,`e3`,`f3`,`f3`,`d3`,`e3`,`f3`,`g3`,`g3`,`f3`,`f3`,`e3`,`g3`,`g3`],[`a3`,`a3`,`a3`,`g3`,`a3`,`a3`,`g3`,`a3`,`a3`,`c4`,`b3`,`a3`,`a3`,`g3`,`a3`,`a3`],[`d4`,`d4`,`c4`,`c4`,`d4`,`d4`,`b3`,`c#4`,`c4`,`e4`,`d4`,`d4`,`c4`,`c4`,`c#4`,`c#4`]].map(e=>[`pad`,__(`${v_(x_,12)} ${w_(...e)} ${v_(x_,4)}`)])],drums:[`C...S..BB.B.S...`,v_(`B...S..BB.B.S...`,2),`B...S..BS.TTUUUU`,v_(`C.h.S.hBB.h.S.h. ${v_(`B.h.S.hBB.h.S.h.`,6)} B.h.S.hBS.TTUUUU`,2),`C.h.h.h.S.h.h.B.`,v_(`B.h.h.h.S.h.h.B.`,6),`B.h.h.h.S.T.T.U.`,`C.....B.....B.B.`,v_(`B.....B.....B.B.`,2),`S.S.S.S.SSSSSSSS`].join(``).replace(/\s/g,``)},drive:{bpm:144,parts:[[`bass`,__(y_(`e2`,`e2`,`g2`,`a2`,`e2`,`e2`,`c2`,`d2`))],[`chop`,__(b_(`g4`,`g4`,`b4`,`c#5`,`g4`,`g4`,`g4`,`a4`))],[`chop`,__(b_(`b4`,`b4`,`d5`,`e5`,`b4`,`b4`,`e5`,`f#5`))],[`lead`,__(`${v_(x_,8)}
        e5 - - g5 - - a5 - b5 - - - a5 - g5 -  e5 - - - - - d5 - e5 - - - . . . .  d5 - - g5 - - b5 - d6 - - - b5 - g5 -  a5 - - - - - e5 - c#5 - - - . . . .
        e5 - - g5 - - a5 - b5 - - - d6 - b5 -  e6 - - - - - d6 - b5 - - - . . . .  c6 - b5 - g5 - e5 - g5 - - - e5 - g5 -  a5 - - - f#5 - - - d5 - e5 - f#5 - a5 -`)]],drums:`${v_(`k.h.s.hkk.h.s.h.`,7)}k.h.s.hkttk.s.ss`.replace(/\s/g,``)},select:{bpm:126,parts:[[`bass`,__(y_(`a2`,`f2`,`g2`,`e2`))],[`bell`,__(`a4 . c5 . e5 . c5 . a5 . e5 . c5 . e5 .  a4 . c5 . f5 . c5 . a5 . f5 . c5 . f5 .  b4 . d5 . g5 . d5 . b5 . g5 . d5 . g5 .  g#4 . b4 . e5 . b4 . g#5 . e5 . b4 . e5 .`)]],drums:`k.h.s.h.k.k.s.h.`}},u1=e=>e.trim().split(/\s+/).map(e=>{let[t,n]=e.split(`:`);return[t.includes(`+`)?t.split(`+`).map(g_):g_(t),Number(n)]}),d1={go:{bpm:150,parts:[[`brass`,u1(`e5:1 .:1 e5:1 .:1 b5:6`)],[`bass`,u1(`e2:2 e2:2 e2:6`)]]},checkpoint:{bpm:160,parts:[[`brass`,u1(`g4+b4:2 a4+c#5:2 b4+d5+g5:2 .:1 d5+g5+b5:7`)],[`bass`,u1(`g2:2 a2:2 g2:3 g2:7`)]]},lap:{bpm:150,parts:[[`brass`,u1(`e4+g4+b4:3 d4+f#4+a4:3 e4+g4+b4:8`)],[`bass`,u1(`e2:3 d2:3 e2:8`)]]},win:{bpm:160,parts:[[`brass`,u1(`d5:2 d5:1 d5:1 g5+b5:4 e5+c6:3 f#5+d6:3 g5+b5+g6:12`)],[`bass`,u1(`g2:4 g2:4 c3:3 d3:3 g2:12`)],[`bell`,u1(`.:14 g6:2 d6:2 b5:2 g5:6`)]]},gameover:{bpm:104,parts:[[`brass`,u1(`e5:3 d5:3 b4:2 c5:3 b4:3 g4:2 e4+g4+b4:10`)],[`bass`,u1(`e2:8 a2:4 b2:4 e2:10`)]]},entry:{bpm:150,parts:[[`bell`,u1(`a5:1 c6:1 e6:1 a6:5`)],[`bass`,u1(`a2:8`)]]}},f1=class{ctx=null;end;musicOn=!0;out;noise;music;sfx;eng=[];lopeG;engG;engF;engN;lope;tyre;tyreF;squeal;squealO;wind;windF;gravel;jet;pass;step=0;nextT=0;song=``;smash=[];smashN=0;bright;hush=0;start(){if(this.ctx){this.ctx.resume();return}let e=this.ctx=new AudioContext,t=e.createBiquadFilter(),n=e.createBiquadFilter(),r=e.createBiquadFilter(),i=e.createWaveShaper(),a=e.createDynamicsCompressor(),o=new Float32Array(8193);for(let e=0;e<o.length;e++)o[e]=Math.round((e/4096-1)*127)/127;i.curve=o,a.threshold.value=-10,a.ratio.value=8,t.type=`highpass`,t.frequency.value=70,r.type=`peaking`,r.frequency.value=1700,r.gain.value=3,n.type=`lowpass`,n.frequency.value=7200,n.Q.value=.9,this.out=p1(e,.75,a),this.out.channelCount=1,this.out.channelCountMode=`explicit`,a.connect(i),i.connect(t),t.connect(r),r.connect(n);let s=e.createWaveShaper(),c=new Float32Array(1025);for(let e=0;e<1025;e++){let t=(e/512-1)*2;c[e]=Math.abs(t)<.6?t:Math.sign(t)*(.6+.38*Math.tanh((Math.abs(t)-.6)/.38))}s.curve=c,n.connect(p1(e,.5,s)),s.connect(e.destination),this.end=s,this.sfx=p1(e,1,this.out),this.music=p1(e,.3,this.out),this.bright=p1(e,.55,s),this.smash=[3,14,25].map(t=>{let n=m_(32e3,t),r=e.createBuffer(1,n.length,32e3);return r.copyToChannel(n,0),r}),this.noise=e.createBuffer(1,e.sampleRate*2,e.sampleRate);let l=this.noise.getChannelData(0),u=0;for(let e=0;e<l.length;e++)e%4==0&&(u=Math.round((Math.random()*2-1)*15)/15),l[e]=u;let d=e.createWaveShaper(),f=new Float32Array(512);for(let e=0;e<512;e++)f[e]=Math.tanh((e/256-1)*2.4);d.curve=f,this.engF=e.createBiquadFilter(),this.engF.type=`lowpass`,this.engF.Q.value=1.2,this.engG=p1(e,0,this.sfx),d.connect(this.engF),this.engF.connect(this.engG);for(let[t,n,r,i]of[[.5,`sawtooth`,.34,0],[1,`sawtooth`,.3,5],[1.005,`square`,.14,-6],[1.5,`triangle`,.22,0],[2,`sawtooth`,.12,4]]){let a=e.createOscillator();a.type=n,a.detune.value=i;let o=p1(e,r,d);a.connect(o),a.start(),this.eng.push({o:a,mul:t,g:o})}this.lope=e.createOscillator(),this.lopeG=p1(e,.05,this.engG.gain),this.lope.connect(this.lopeG),this.lope.start(),this.engN=p1(e,0,this.engF),this.loop(this.engN,`bandpass`,420,.7),this.tyre=p1(e,0,this.sfx),this.tyreF=this.loop(this.tyre,`bandpass`,1100,3),this.squeal=p1(e,0,this.sfx),this.squealO=e.createOscillator(),this.squealO.type=`triangle`,this.squealO.connect(this.squeal),this.squealO.start(),this.wind=p1(e,0,this.sfx),this.windF=this.loop(this.wind,`bandpass`,500,.5),this.gravel=p1(e,0,this.sfx),this.loop(this.gravel,`lowpass`,420,.8),this.jet=p1(e,0,this.sfx),this.loop(this.jet,`bandpass`,2400,.6);let p=e.createOscillator();p.type=`sawtooth`;let m=e.createBiquadFilter();m.type=`lowpass`,m.frequency.value=500;let h=p1(e,0,this.sfx);p.connect(m),m.connect(h),p.start(),this.pass={o:p,g:h},this.nextT=e.currentTime+.1}loop(e,t,n,r){let i=this.ctx.createBufferSource();i.buffer=this.noise,i.loop=!0;let a=this.ctx.createBiquadFilter();return a.type=t,a.frequency.value=n,a.Q.value=r,i.connect(a),a.connect(e),i.start(0,Math.random()),a}update(e){let t=this.ctx;if(!t||t.state!==`running`)return;let n=t.currentTime,r=(e,t,r=.04)=>e.setTargetAtTime(t,n,r),i=+!!e.active,a=r_[e.car],o=e.rpm/60*2*a.pitch,s=H(e.rpm/7e3,0,1);if(this.eng.forEach((e,t)=>{r(e.o.frequency,o*e.mul,.02),r(e.g.gain,a.mix[t])}),r(this.lopeG.gain,i*(a.lope[0]+(a.lope[1]-a.lope[0])*s)),r(this.lope.frequency,o/4,.02),r(this.engF.frequency,(260+s*1500+e.gas*(700+2400*s))*a.open),r(this.engG.gain,i*(.1+.1*e.gas+.06*s)),r(this.engN.gain,(.15+e.gas*.5)*a.noise),r(this.tyre.gain,i*e.slip*(1-e.soft)*.2),r(this.tyreF.frequency,850+e.slip*500),r(this.squeal.gain,i*H(e.slip-.25,0,1)*(1-e.soft)*.05),r(this.squealO.frequency,620+e.slip*260+Math.sin(n*31)*24,.015),r(this.gravel.gain,i*e.soft*H(e.speed/25,0,1)*.55),r(this.wind.gain,i*(H(e.speed/60,0,1)**2*.32+(e.air?.1:0))),r(this.windF.frequency,350+e.speed*16),r(this.jet.gain,i*e.jets*.5,.02),e.near?(r(this.pass.g.gain,i*.2/(1+(e.near.d/7)**2)),r(this.pass.o.frequency,74*(340/(340+H(e.near.v,-90,90))))):r(this.pass.g.gain,0),r(this.music.gain,this.musicOn&&n>this.hush?.3*(e.song&&l1[e.song].vol||1):0,.05),e.song!==this.song&&(this.song=e.song,this.step=0,this.nextT=Math.max(n,this.hush)+.05),!e.song)return;let c=l1[e.song],l=60/c.bpm/4;for(this.nextT<n-.3&&(this.nextT=n);this.nextT<n+.15;){let e=this.step++,t=this.nextT;if(this.nextT+=l,!this.musicOn||t<this.hush)continue;for(let[n,r]of c.parts){let i=r[e%r.length];if(i>0){let a=1;for(;a<16&&r[(e+a)%r.length]===-1;)a++;this.fm(t,i,l*a*.95,n,this.music)}}let n=c.drums[e%c.drums.length];(n===`k`||n===`K`)&&this.drum(t,.9,150,48,.12),n===`s`&&(this.hit(t,.55,.13,1800,`bandpass`),this.drum(t,.4,240,150,.07)),n!==`.`&&this.hit(t,.12,.03,6e3,`highpass`),(n===`B`||n===`C`)&&(this.drum(t,1.2,180,44,.26),this.hit(t,.4,.02,2600,`bandpass`)),n===`C`&&this.hit(t,.4,1.5,4200,`highpass`),n===`S`&&(this.hit(t,.85,.26,1300,`bandpass`),this.drum(t,.8,220,105,.16)),(n===`T`||n===`U`)&&this.drum(t,1,n===`T`?190:140,n===`T`?85:58,.28),n===`t`&&this.drum(t,.7,210,90,.16)}}fm(e,t,n,r,i,a=1){let[o,s,c,l,u,d]={bass:[1,3.2,.6,.5,.003,.05],lead:[1,1.2,2.1,.2,.02,.09],bell:[3.5,2.4,.2,.2,.002,.25],chop:[2,2.6,.5,.12,.002,.04],brass:[1,.6,2.8,.24,.035,.1],growl:[1,4.5,1.4,.42,.003,.05],power:[1,3.4,2.6,.1,.004,.06],pad:[1,.3,1.1,.06,.18,.3]}[r],f=this.ctx,p=440*2**((t-69)/12),m=f.createOscillator(),h=f.createOscillator(),g=f.createGain(),_=f.createGain(),v=e+n+d;if(m.frequency.value=p,h.frequency.value=p*o,g.gain.setValueAtTime(s*p*o,e),g.gain.linearRampToValueAtTime(c*p*o,e+Math.min(.12,n)),h.connect(g),g.connect(m.frequency),_.gain.setValueAtTime(0,e),_.gain.linearRampToValueAtTime(l*a,e+u),_.gain.linearRampToValueAtTime(l*a*.6,e+Math.max(u+.001,n)),_.gain.linearRampToValueAtTime(0,v),m.connect(_),_.connect(i),r===`growl`||r===`power`||r===`pad`){let t=f.createOscillator();t.frequency.value=p*1.007,g.connect(t.frequency),t.connect(_),t.start(e),t.stop(v+.01)}m.start(e),h.start(e),m.stop(v+.01),h.stop(v+.01)}jingle(e){if(!this.ok())return;let t=d1[e],n=60/t.bpm/4,r=this.now+.02,i=0;for(let[e,a]of t.parts){let t=0;for(let[i,o]of a){for(let a of Array.isArray(i)?i:[i])a>0&&this.fm(r+t*n,a,o*n*.9,e,this.sfx,1.1);t+=o}i=Math.max(i,t*n)}this.hush=r+i,this.music.gain.setTargetAtTime(0,this.now,.01),this.nextT=Math.max(this.nextT,this.hush+.05),this.step=0}cue(e){if(!this.ok())return;let t=this.now;if(e===`coin`||e===`place`){let n=e===`coin`?1.1:2;this.fm(t,83,.05,`bell`,this.sfx,n),this.fm(t+.07,88,.35,`bell`,this.sfx,n)}if(e===`move`&&this.fm(t,72,.03,`chop`,this.sfx,2),e===`tick`&&this.fm(t,81,.06,`chop`,this.sfx,2.6),e===`ok`&&(this.fm(t,76,.04,`chop`,this.sfx,2.4),this.fm(t+.06,83,.09,`chop`,this.sfx,2.4)),e===`back`&&this.fm(t,60,.07,`chop`,this.sfx,2),e===`gameover`&&this.jingle(`gameover`),e===`entry`&&this.jingle(`entry`),e===`ignition`){for(let e=0;e<7;e++)this.hit(t+e*.1,.4,.07,500,`bandpass`,this.sfx),this.drum(t+e*.1,.35,95,60,.07,this.sfx);this.hit(t+.7,.9,.5,260,`lowpass`,this.sfx),this.hush=t+1.1}}drum(e,t,n,r,i,a=this.music){let o=this.ctx,s=o.createOscillator(),c=o.createGain();s.frequency.setValueAtTime(n,e),s.frequency.exponentialRampToValueAtTime(r,e+i*.8),c.gain.setValueAtTime(t,e),c.gain.exponentialRampToValueAtTime(8e-4,e+i),s.connect(c),c.connect(a),s.start(e),s.stop(e+i+.02)}hit(e,t,n,r,i,a=this.music){let o=this.ctx,s=o.createBufferSource(),c=o.createBiquadFilter(),l=o.createGain();return s.buffer=this.noise,c.type=i,c.frequency.value=r,l.gain.setValueAtTime(t,e),l.gain.exponentialRampToValueAtTime(8e-4,e+n),s.connect(c),c.connect(l),l.connect(a),s.start(e,Math.random()),s.stop(e+n+.02),l}get now(){return this.ctx?.currentTime??0}ok(){return this.ctx?.state===`running`}crash(){if(!this.ok())return;let e=this.ctx.createBufferSource();e.buffer=this.smash[this.smashN++%this.smash.length],e.playbackRate.value=.95+Math.random()*.1,e.connect(this.bright),e.start()}splash(){this.ok()&&(this.hit(this.now,.9,1.2,900,`bandpass`,this.sfx),this.drum(this.now,.7,90,30,.4,this.sfx))}bump(e){if(!this.ok())return;let t=H(e/12,.08,.7);this.drum(this.now,t,95,40,.16,this.sfx),this.hit(this.now,t*.5,.1,1100,`bandpass`,this.sfx)}prop(){this.ok()&&(this.hit(this.now,.35,.16,1500,`bandpass`,this.sfx),this.drum(this.now,.25,190,80,.1,this.sfx))}leap(e,t){if(!this.ok())return;let n=65+e*2,r=t>60?[0,4,7,12,16]:t>45?[0,4,7,12]:[0,4,7];r.forEach((e,t)=>this.fm(this.now+t*.07,n+e,t===r.length-1?.3:.06,`bell`,this.sfx,1.8))}horn(e){if(!this.ok())return;let t=r_[e];t.horn.forEach((e,n)=>this.fm(this.now+n*(t.gap??0),e,t.long,`brass`,this.sfx,t.horn.length>2?.85:1.2))}moo(e,t,n){if(!this.ok())return;let r=this.ctx,i=this.now,a=t?1.3:2.6,o=(t?165:118)*(.9+Math.random()*.2),s=.5/(1+(e/16)**2),c=r.createOscillator(),l=r.createOscillator(),u=r.createGain(),d=r.createStereoPanner(),f=r.createBiquadFilter(),p=r.createBiquadFilter(),m=r.createOscillator();c.type=`sawtooth`,l.type=`sawtooth`,l.detune.value=9,d.pan.value=H(n,-1,1);for(let e of[c,l])e.frequency.setValueAtTime(o*.82,i),e.frequency.linearRampToValueAtTime(o*1.18,i+a*.35),e.frequency.linearRampToValueAtTime(o*.78,i+a);m.frequency.value=5.5;let h=p1(r,3,c.frequency);m.connect(h),f.type=`lowpass`,f.Q.value=5,f.frequency.setValueAtTime(210,i),f.frequency.linearRampToValueAtTime(t?780:560,i+a*.35),f.frequency.linearRampToValueAtTime(300,i+a),p.type=`peaking`,p.frequency.value=870,p.gain.value=9,p.Q.value=3,u.gain.setValueAtTime(0,i),u.gain.linearRampToValueAtTime(s,i+.12),u.gain.setValueAtTime(s,i+a*.65),u.gain.linearRampToValueAtTime(0,i+a),c.connect(f),l.connect(f),f.connect(p),p.connect(u),u.connect(d),d.connect(this.sfx);for(let e of[c,l,m])e.start(i),e.stop(i+a+.05)}duck(e){this.ctx&&this.out.gain.setTargetAtTime(e?.12:.75,this.now,.1),this.ctx&&this.bright.gain.setTargetAtTime(e?.08:.55,this.now,.1)}},p1=(e,t,n)=>{let r=e.createGain();return r.gain.value=t,r.connect(n),r};function m1(e,t=.95,n=58,r=29,i=6.5){let a=e.map((i,a)=>{if(i.kind===`loop`)return r;if(i.kind===`ramp`)return r-2;let o=e[Math.max(0,a-3)],s=e[Math.min(e.length-1,a+3)],c=Math.abs(Math.atan2(o.t.x*s.t.z-o.t.z*s.t.x,o.t.x*s.t.x+o.t.z*s.t.z))/Math.max(1,s.s-o.s),l=Math.abs(i.r.y);return Math.min(n,Math.sqrt((t+l)*9.81/Math.max(c,1e-4)))});for(let t=a.length-2;t>=0;t--)a[t]=Math.min(a[t],Math.sqrt(a[t+1]**2+2*i*(e[t+1].s-e[t].s)));return a}var h1=class{i=0;route;limits;loop;lane=0;pace=1;ahead=0;constructor(e,t={}){this.route=e,this.loop=t.loop??!1,this.limits=m1(e,t.latG??.85,t.max??52,t.stunt??29,t.brake)}get done(){return this.i>=this.route.length-2}drive(e){let t=this.route;this.done&&this.loop&&(this.i=0);let n=1/0,r=this.i;for(let i=this.i;i<Math.min(t.length,this.i+12);i++){let a=t[i].p.distanceToSquared(e.pos);a<n&&(n=a,r=i)}this.i=r;let i=Math.max(0,e.speed),a=6+i*.38+this.ahead,o=r;for(;o<t.length-1&&t[o].s-t[r].s<a;)o++;g1.copy(t[o].p).addScaledVector(t[o].t,Math.max(0,a-(t[o].s-t[r].s))).addScaledVector(t[o].r,this.lane).sub(e.pos).applyQuaternion(_1.copy(e.quat).conjugate());let s=Math.atan(5.1*g1.z/Math.max(9,g1.lengthSq())),c=Math.min(.6,Math.atan(28.767825/Math.max(i*i,1))+.13),l=this.limits[Math.min(t.length-1,r+2)]*this.pace-i;return{steer:H(s/c*1.15,-1,1),throttle:H(l*.6+.25,0,1),brake:H(-l*.35-.2,0,1),hand:!1}}},g1=new I,_1=new we,v1=.72;function y1(e){let t=e.map((t,n)=>{if(t.kind===`loop`||t.kind===`ramp`)return 0;let r=e[Math.max(0,n-3)],i=e[Math.min(e.length-1,n+3)];return Math.atan2(r.t.x*i.t.z-r.t.z*i.t.x,r.t.x*i.t.x+r.t.z*i.t.z)/Math.max(1,i.s-r.s)}),n=[];for(let r=0;r<e.length;r++){if(Math.abs(t[r])<1/140)continue;let i=t[r]>0?1:-1,a=r,o=1/0,s=r;for(;r<e.length&&t[r]*i>1/220;r++){let n=Math.sqrt((v1+Math.abs(e[r].r.y))*9.81/(t[r]*i));n<o&&(o=n,s=r)}e[r-1].s-e[a].s>12&&n.push({from:a,to:r-1,way:i,kph:Math.floor(o*3.6/10)*10,apex:e[s].p})}return n}function b1(e){let t=[],n=[],r=n=>e.roads.every(e=>e.frames.every(e=>Math.abs(e.p.y-n.y)>6||Math.hypot(e.p.x-n.x,e.p.z-n.z)>e.hw+2.2))&&t.every(e=>e.p.distanceTo(n)>16)&&[...e.forks.map(e=>e.f),...Object.values(e.routes).map(e=>e[0])].every(e=>e.p.distanceTo(n)>16),i=(t,n,r)=>e.roads.find(e=>e.name===t).frames.reduce((e,t)=>Math.hypot(t.p.x-n,t.p.z-r)<Math.hypot(e.p.x-n,e.p.z-r)?t:e);for(let[e,n,r]of[[i(`harbor`,ug.bridge.x+90,600),100,`BRIDGE`],[i(`quarry`,ug.quarry.x-82,-930),100,`JUMP`],[i(`harbor`,dg[0].x+42,600),110,`LOOPS`]])t.push({p:e.p.clone().addScaledVector(e.r,9.4),t:e.t,kph:n,way:0,sub:r});for(let i of Object.keys(e.routes)){let a=e.routes[i],o=a[a.length-1].s;for(let e of y1(a)){if(n.some(t=>t.way===e.way&&t.p.distanceTo(e.apex)<25))continue;let i=e.kph/3.6,s=Math.min(120,Math.max(55,(2025-i*i)/13)),c=null;for(let t=s;t>=22&&!c;t-=5){let n=(a[e.from].s-t+o)%o,i=a.find(e=>e.s>=n);if(i.kind!==`road`&&i.kind!==`deck`)continue;let s=i.kind===`deck`;for(let t of[1,-1]){let n=i.p.clone().addScaledVector(i.r,t*(i.hw+(s?3.4:2.8)));!c&&r(n)&&(c={p:n,t:i.t,kph:e.kph,way:e.way,sub:``})}}c&&(t.push(c),n.push({p:e.apex,way:e.way}))}}let a=(e,n,i,a,o)=>{for(let s=0;s<45;s+=4){let c=e.find(e=>e.s>=n-s);for(let e of[1,-1])if(c){let n=c.p.clone().addScaledVector(c.r,e*(c.hw+2.8));if(c.kind===`road`&&r(n)){t.push({p:n,t:c.t,kph:i,way:a,sub:o});return}}}};for(let n of y1(e.pier.line))for(let i=60;i>20;i-=5){let a=e.pier.line,o=a.find(e=>e.s>=a[n.from].s-i),s=o.p.clone().addScaledVector(o.r,-n.way*(o.hw+3.4));if(r(s)){t.push({p:s,t:o.t,kph:n.kph,way:n.way,sub:``});break}}for(let r of[e.mesa.line,e.mesa.easy]){for(let n of e.mesa.jumps){let e=r.reduce((e,t,i)=>t.p.distanceToSquared(n.lip)<r[e].p.distanceToSquared(n.lip)?i:e,0);r[e].p.distanceTo(n.lip)<1&&!t.some(e=>e.sub===n.name)&&a(r,r[e].s-78,Math.min(120,Math.floor((n.max-4)/5)*5),0,n.name)}for(let e of y1(r))if(!n.some(t=>t.way===e.way&&t.p.distanceTo(e.apex)<25)){let t=e.kph/3.6;a(r,r[e.from].s-Math.min(110,Math.max(45,(1444-t*t)/13)),e.kph,e.way,``),n.push({p:e.apex,way:e.way})}}return t}var x1={road:0,soft:1,wall:2},S1=()=>({t:0,n:new I,surf:0,frame:null,ground:!1}),C1=8,w1=(e,t)=>(e+4096)*8192+(t+4096),T1=class{pos=[];col=[];world;constructor(e=null){this.world=e}tri(e,t,n,r,i=-1,a,o=null){this.pos.push(e.x,e.y,e.z,t.x,t.y,t.z,n.x,n.y,n.z);for(let e=0;e<3;e++)this.col.push(r.r,r.g,r.b);i>=0&&this.world?.addTri(e,t,n,i,a,o)}quad(e,t,n,r,i,a=-1){this.tri(e,t,n,i,a),this.tri(e,n,r,i,a)}geo(e,t,n,r=-1){let i=(e.index?e.toNonIndexed():e).getAttribute(`position`);for(let e=0;e<i.count;e+=3){let a=[0,1,2].map(n=>new I().fromBufferAttribute(i,e+n).applyMatrix4(t));this.tri(a[0],a[1],a[2],n,r)}}build(){return E1(this.pos,this.col)}tiles(e=260){let t=new Map,n=this.pos,r=this.col;for(let i=0;i<n.length;i+=9){let a=`${Math.floor((n[i]+n[i+3]+n[i+6])/3/e)},${Math.floor((n[i+2]+n[i+5]+n[i+8])/3/e)}`,o=t.get(a);o||t.set(a,o={p:[],c:[]});for(let e=0;e<9;e++)o.p.push(n[i+e]),o.c.push(r[i+e])}return[...t.values()].map(e=>E1(e.p,e.c))}};function E1(e,t){let n=new Si;return n.setAttribute(`position`,new si(new Float32Array(e),3)),n.setAttribute(`color`,new si(new Float32Array(t),3)),n.computeVertexNormals(),n}var e0={cx:-30,cz:-110,half:1300,cell:10,n:260},t0=(e,t)=>Math.abs(e-og.x)<og.hx&&Math.abs(t-og.z)<og.hz+2,n0=ug.quarry,r0=e=>e.y<-6||e.y<og.y&&t0(e.x,e.z)||i0(e),i0=e=>e.y<2&&Math.abs(e.x-n0.x)<16&&Math.abs(e.z-n0.z)<28,a0=(e,t)=>{let n=1/0;for(let r=1;r<cg.length;r++){let[i,a]=cg[r-1],o=cg[r][0]-i,s=cg[r][1]-a,c=H(((e-i)*o+(t-a)*s)/(o*o+s*s),0,1);n=Math.min(n,Math.hypot(e-i-o*c,t-a-s*c))}return n},o0=[[-860,250,13,3],[-600,150,6,2],[-300,150,6,3],[0,100,3,2],[200,200,2,1],[-300,-300,15,7],[0,-300,15,6],[-600,-250,14,6],[-1050,0,24,9],[-500,-500,24,5],[-100,-450,23,5],[40,-560,30,3],[-950,-800,46,9],[-500,-1160,52,8],[-100,-1e3,46,8],[60,-850,42,6],[520,-850,46,8],[285,-1090,50,8],[110,-640,34,0],[450,-640,34,0],[200,-400,15,3],[480,-400,19,4],[430,-150,6,2],[300,0,3,1],[700,-640,38,6],[880,-480,34,9],[620,-300,28,9],[950,-150,6,2],[700,50,2.2,0],[900,300,2.2,0],[750,500,2,0],[1060,200,3,1],[200,500,2,0],[100,700,2,0],[320,640,1.6,0],[-100,650,7,2],[100,850,6,4],[-400,700,26,9],[-600,700,42,10],[-760,780,54,10],[-1050,650,42,8],[-800,500,32,9],[-600,480,24,8],[-350,450,13,5],[-900,920,60,10],[-500,950,48,10]];function s0(e,t){let n=0,r=0,i=0;for(let[a,o,s,c]of o0){let l=((e-a)**2+(t-o)**2+1600)**-1.6;n+=l,r+=l*s,i+=l*c}return r/n+Eh(e/130,t/130)*(i/n)*1.5}var c0=(e,t)=>xh(0,45,Math.min(e-395,t-662));function l0(e,t){return e>-870&&e<-160&&t<-585?`pit`:e>585&&t>-170?`city`:e>-60&&e<400&&t>430?`fair`:t>400&&e<=-60?`pines`:t<-400||e>420||e<-930?`hills`:`farm`}var u0=(e,t)=>e<-925&&t<400||e<-1085&&t<760,d0=(e,t)=>u0(e,t)||e<-868&&t<-780,W=e=>new B(e),f0={asphalt:[W(3752526),W(3555146)],dash:W(0xf0a030),shoulder:W(0x9a5a2c),skirt:W(6126133),dirt:[W(0xa87a4a),W(0x9f7144)],loopEdge:[W(0xb8c0c8),W(9264456)],loopBack:[W(0xd09a7c),W(0xb98468)],concrete:W(0x9aa0a6),concreteDark:W(8620431),grass:[W(5214010),W(5806399),W(4687158),W(6332485)],wheat:W(0xd9b24a),wheat2:W(0xcaa23f),plough:W(8014894),plough2:W(7160617),rape:W(0xe8d040),rock:W(8747628),rock2:W(7760992),snow:W(0xf2f5fa),bed:W(5919814),mesa:[W(0xb8482c),W(0xd8a070),W(0xa03c26),W(0xc65a34),W(0xe6bc8c)],mesaTop:[W(0xd89a62),W(0xd0905a),W(0xdea46c),W(0xc88850)],strata:[W(0xc8703c),W(0xb55c30),W(0xd98c50),W(0x9c4a2a),W(0xe0a468)],sand:W(0xdcc48c),paving:[W(6975608),W(7568002),W(6449264)],lawn:[W(7319112),W(6792514)],pine:[W(3107648),W(3634504),W(2777144),W(4160842)],barrier:[W(0xd8dce0),W(0xc03a30)],deck:W(7370366)},p0=[{x0:-810,x1:-640,z0:100,z1:230,c:[f0.wheat,f0.wheat2]},{x0:-560,x1:-390,z0:230,z1:390,c:[f0.rape,f0.rape]},{x0:-210,x1:-50,z0:200,z1:330,c:[f0.plough,f0.plough2]},{x0:30,x1:230,z0:160,z1:280,c:[f0.wheat,f0.wheat2]},{x0:-60,x1:110,z0:-260,z1:-130,c:[f0.rape,f0.plough]},{x0:-560,x1:-330,z0:-340,z1:-190,c:[f0.wheat,f0.plough2]},{x0:-240,x1:-90,z0:-20,z1:60,c:[f0.rape,f0.rape]}],m0=class{course;tris=[];obstacles=[];grid=new Map;obGrid=new Map;heights;before;roadDist;roadGeo;terrainGeo;pipe=null;constructor(){this.course=Tg();let e=e0.n+1;this.heights=new Float32Array(e*e),this.roadDist=new Float32Array(e*e).fill(1e9),this.makeTerrain(!1),this.before={heights:this.heights.slice(),roadDist:this.roadDist.slice()},this.roadDist.fill(1e9),this.makeTerrain(!0);let t=new T1(this);for(let e of this.course.roads)this.ribbon(t,e);this.roadGeo=t.tiles(),this.terrainGeo=this.terrainMesh()}addTri(e,t,n,r,i,a){let o=t.clone().sub(e),s=n.clone().sub(e),c=o.clone().cross(s);if(c.lengthSq()<1e-10)return;let l=this.tris.push({a:e.clone(),e1:o,e2:s,n:c.normalize(),vn:i,surf:r,frame:a})-1,u=e=>Math.floor(e/C1);for(let r=u(Math.min(e.x,t.x,n.x));r<=u(Math.max(e.x,t.x,n.x));r++)for(let i=u(Math.min(e.z,t.z,n.z));i<=u(Math.max(e.z,t.z,n.z));i++){let e=w1(r,i),t=this.grid.get(e);t?t.push(l):this.grid.set(e,[l])}}addObstacle(e){this.obstacles.push(e);let t=w1(Math.floor(e.x/C1),Math.floor(e.z/C1)),n=this.obGrid.get(t);n?n.push(e):this.obGrid.set(t,[e])}nearObstacles(e,t,n){let r=Math.floor(e/C1),i=Math.floor(t/C1);for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)this.obGrid.get(w1(r+e,i+t))?.forEach(n)}raycast(e,t,n,r,i=!0){let a=n,o=!1,s=e=>Math.floor(e/C1),c=e.x+t.x*n,l=e.z+t.z*n;for(let n=s(Math.min(e.x,c));n<=s(Math.max(e.x,c));n++)for(let i=s(Math.min(e.z,l));i<=s(Math.max(e.z,l));i++){let s=this.grid.get(w1(n,i));if(s)for(let n of s){let i=this.tris[n],{e1:s,e2:c,a:l}=i,u=t.y*c.z-t.z*c.y,d=t.z*c.x-t.x*c.z,f=t.x*c.y-t.y*c.x,p=s.x*u+s.y*d+s.z*f;if(Math.abs(p)<1e-9)continue;let m=1/p,h=e.x-l.x,g=e.y-l.y,_=e.z-l.z,v=(h*u+g*d+_*f)*m;if(v<-1e-5||v>1.00001)continue;let y=g*s.z-_*s.y,b=_*s.x-h*s.z,x=h*s.y-g*s.x,S=(t.x*y+t.y*b+t.z*x)*m;if(S<-1e-5||v+S>1.00001)continue;let C=(c.x*y+c.y*b+c.z*x)*m;C<0||C>=a||(a=C,o=!0,r.surf=i.surf,r.frame=i.frame,r.ground=!1,i.vn?r.n.copy(i.vn[0]).multiplyScalar(1-v-S).addScaledVector(i.vn[1],v).addScaledVector(i.vn[2],S).normalize():r.n.copy(i.n),r.n.dot(t)>0&&r.n.negate())}}if(i){let n=e.y+t.y*a,i=this.height(e.x+t.x*a,e.z+t.z*a,h0);if(n<i){let e=t.dot(h0),s=(i-n)*h0.y;a=H(a+(e<-1e-4?s/e:0),0,a),o=!0,r.surf=x1.soft,r.frame=null,r.ground=!0,r.n.copy(h0)}}return r.t=a,o}inGap(e){return this.course.mesa.jumps.some(t=>{let n=e.x-t.lip.x,r=e.z-t.lip.z,i=n*t.t.x+r*t.t.z;return i>1&&i<2*t.half+2&&Math.abs(n*t.t.z-r*t.t.x)<22&&e.y<t.far.y-3.5})}vh(e,t){let n=e0.n;return this.heights[H(t,0,n)*(n+1)+H(e,0,n)]}height(e,t,n){let{cx:r,cz:i,half:a,cell:o}=e0,s=(e-r+a)/o,c=(t-i+a)/o,l=Math.floor(s),u=Math.floor(c),d=s-l,f=c-u,p=this.vh(l,u),m=this.vh(l+1,u),h=this.vh(l,u+1),g=this.vh(l+1,u+1),_,v,y;return d+f<1?(_=m-p,v=h-p,y=p+_*d+v*f):(_=g-h,v=g-m,y=g-_*(1-d)-v*(1-f)),n?.set(-_/o,1,-v/o).normalize(),y}distToRoad(e,t){let{cx:n,cz:r,half:i,cell:a,n:o}=e0,s=H(Math.round((e-n+i)/a),0,o),c=H(Math.round((t-r+i)/a),0,o);return this.roadDist[c*(o+1)+s]}makeTerrain(e){let{cx:t,cz:n,half:r,cell:i,n:a}=e0,o=a+1,s=new Float32Array(o*o),c=new Float32Array(o*o).fill(1e9),l=new Float32Array(o*o).fill(1e9),u=new Float32Array(o*o),d=new Float32Array(o*o).fill(1e9);for(let f of this.course.roads)for(let p of f.frames){let m=f.name===`mesa`||f.name===`bypass`;if((m||f.name===`pier`||f.name===`works`||f.name===`weir`)&&!e||f.name===`pier`&&p.kind===`deck`)continue;let h=Math.abs(p.p.x-lg.x)<330&&p.p.z<-590&&!m?190:m?175:70,g=p.kind===`deck`,_=(p.p.x-t+r)/i,v=(p.p.z-n+r)/i,y=Math.ceil(h/i);for(let e=Math.max(0,Math.floor(v-y));e<=Math.min(a,v+y);e++)for(let t=Math.max(0,Math.floor(_-y));t<=Math.min(a,_+y);t++){let n=Math.hypot(_-t,v-e)*i,r=e*o+t;m&&!p.gap&&n<d[r]&&(d[r]=n,u[r]=p.ground),m&&n>70||(n<this.roadDist[r]&&(this.roadDist[r]=n),g&&n<17&&(l[r]=Math.min(l[r],p.p.y-1.7)),!g&&n<c[r]&&(c[r]=n,s[r]=p.ground-(f.name===`weir`?.25:0)))}}for(let a=0;a<o;a++)for(let f=0;f<o;f++){let p=t-r+f*i,m=n-r+a*i,h=a*o+f,g=c0(p,m),_=s0(p,m),v=xh(1060,1290,Math.max(Math.abs(p-t),Math.abs(m-n)))*(1-xh(470,640,m)*xh(250,420,p));if(_+=v*(80+170*Math.abs(Eh(p/90,m/90))),e&&u0(p,m)&&d[h]<175){let e=Eh(p/46+3,m/46),t=xh(48,70,c[h])*(xh(.16,.24,e)*13+xh(.34,.42,e)*13);_=bh(u[h]+t,_,xh(120,172,d[h]))}let y=p>-778&&p<-230&&m>-1060&&m<-640;if(_=bh(s[h]-.45,_,y?0:c[h]>1e8?1:xh(22,65,c[h])),e)for(let e of this.course.mesa.jumps){let t=(p-e.x)*e.hx+(m-e.z)*e.hz,n=Math.abs((p-e.x)*e.hz-(m-e.z)*e.hx);Math.abs(t)<e.half&&n<120&&(n<22||c[h]>34)&&(_=Math.min(_,bh(e.far.y-14-e.half*.5,_,xh(70,120,n))))}let b=a0(p,m);b<160&&(_=Math.min(_,bh(-11,_,xh(15,36+90*xh(-380,-600,m),b)))),g>0&&(_=bh(_,-13,g)),t0(p,m)&&(_=bh(_,6,xh(0,35,Math.min(og.hx-Math.abs(p-og.x),m-og.z+og.hz)))),Math.abs(p-n0.x)<6&&Math.abs(m-n0.z)<25&&(_=-3),this.heights[h]=Math.min(_,l[h])}}terrainMesh(){let{cx:e,cz:t,half:n,cell:r,n:i}=e0,a=new T1,o=(i,a)=>new I(e-n+i*r,this.vh(i,a),t-n+a*r),s=new B;for(let e=0;e<i;e++)for(let t=0;t<i;t++){let n=o(t,e),i=o(t+1,e),c=o(t,e+1),l=o(t+1,e+1),u=n.x+r/2,d=n.z+r/2,f=Eh(u/60,d/60),p=p0.find(e=>u>e.x0&&u<e.x1&&d>e.z0&&d<e.z1),m=l0(u,d),h=H(Math.floor((f+1)*2),0,3),g=(e,t,n,i)=>{let o=(e.y+t.y+n.y)/3,c=1-t.clone().sub(e).cross(n.clone().sub(e)).normalize().y;d0(u,d)&&o<150?s.copy(c>.07?f0.mesa[Math.floor(Math.max(0,o+3)/5+i*.3)%5]:f0.mesaTop[h]):m===`pit`?s.copy(c>.05?f0.strata[Math.floor(Math.max(0,o+6)/4.5+i*.4)%5]:f0.strata[(h&1)*2]):o<-3?s.copy(f0.bed):o<.6&&c<.2?s.copy(f0.sand):p?s.copy(p.c[Math.floor(d/r)&1]):o>125+f*25?s.copy(f0.snow):c>.13?s.copy(i?f0.rock:f0.rock2):s.copy(m===`city`?f0.paving[h%3]:m===`fair`?f0.lawn[h&1]:m===`pines`?f0.pine[h]:f0.grass[h]).multiplyScalar(i?1:.97),a.tri(e,t,n,s)};g(n,c,i,0),g(i,c,l,1)}return a.tiles()}laid=new Map;ribbon(e,t){let n=t.frames,r=n.length,i=t.name===`lane`,a=e=>d0(e.p.x,e.p.z)&&t.name!==`main`?f0.mesaTop[0]:f0.skirt,o=e=>Math.floor(e/12),s=e=>{for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++)for(let r of this.laid.get(w1(o(e.x)+t,o(e.z)+n))??[]){let t=e.x-r.p.x,n=e.z-r.p.z;if(Math.abs(t*r.t.x+n*r.t.z)<2.2&&Math.abs(t*r.r.x+n*r.r.z)<r.hw-.6&&Math.abs(e.y-r.p.y)<1.6)return!0}return!1},c=(e,t)=>e.p.clone().addScaledVector(e.r,t);for(let o=0;o<(t.closed?r:r-1);o++){let t=n[o],l=n[(o+1)%r];if(t.gap||l.gap)continue;let u=t.kind===`loop`||l.kind===`loop`?`loop`:t.kind===`ramp`&&l.kind===`ramp`?`ramp`:t.kind===`deck`&&l.kind===`deck`?`deck`:t.kind===`ramp`||t.kind===`deck`?`road`:t.kind,d=e=>[-e.hw,-e.hw+.8,-.15,.15,e.hw-.8,e.hw].map(t=>c(e,t)),f=d(t),p=d(l),m=Math.floor(o/2)&1;for(let n=0;n<5;n++){let r=s(f[n].clone().add(p[n+1]).multiplyScalar(.5));if(r&&(n===0||n===4))continue;let a=i?f0.dirt[o+n&1]:f0.asphalt[m];!i&&!r&&(n===2&&(o&3)<2&&(a=f0.dash),n===0||n===4)&&(a=u===`loop`?f0.loopEdge[m]:u===`ramp`||u===`deck`?f0.concrete:f0.shoulder);let c=i?x1.soft:x1.road;e.tri(f[n],f[n+1],p[n+1],a,c,[t.u,t.u,l.u],t),e.tri(f[n],p[n+1],p[n],a,c,[t.u,l.u,l.u],t)}if(u===`loop`){let n=(e,t)=>e.clone().addScaledVector(t.u,-.6),r=f0.loopBack[m],i=n(f[0],t),a=n(f[5],t),o=n(p[0],l),s=n(p[5],l);e.quad(a,i,o,s,r),e.quad(i,f[0],p[0],o,f0.loopEdge[m]),e.quad(f[5],a,s,p[5],f0.loopEdge[m])}else if(u===`ramp`){let r=e=>new I(e.x,t.ground-14,e.z);e.quad(r(f[0]),f[0],p[0],r(p[0]),f0.concrete,x1.wall),e.quad(f[5],r(f[5]),r(p[5]),p[5],f0.concrete,x1.wall);for(let[t,i]of[[n[o-1],f],[n[o+2],p]])t?.gap&&e.quad(i[0],i[5],r(i[5]),r(i[0]),f0.concreteDark,x1.wall)}else if(u===`deck`){let t=e=>new I(e.x,e.y-1.1,e.z),n=e=>new I(e.x,e.y+.85,e.z);e.quad(t(f[5]),t(f[0]),t(p[0]),t(p[5]),f0.deck,x1.wall);for(let r of[0,5])e.quad(t(f[r]),f[r],p[r],t(p[r]),f0.concrete),e.quad(f[r],n(f[r]),n(p[r]),p[r],f0.barrier[(o>>1)%4?0:1],x1.wall)}else{let n=(e,t,n)=>{let r=i?1.5:Math.min(16,Math.max(4,(e.y-t.ground+.7)*4.5)),a=Math.hypot(t.r.x,t.r.z),o=e.clone();return o.x+=t.r.x/a*n*r,o.z+=t.r.z/a*n*r,o.y=t.ground-.7,o};!s(n(f[0],t,-1))&&!s(f[0])&&e.quad(n(f[0],t,-1),f[0],p[0],n(p[0],l,-1),a(t),x1.soft),!s(n(f[5],t,1))&&!s(f[5])&&e.quad(f[5],n(f[5],t,1),n(p[5],l,1),p[5],a(t),x1.soft)}}for(let e of n)if(e.kind!==`loop`){let t=w1(o(e.p.x),o(e.p.z)),n=this.laid.get(t);n?n.push(e):this.laid.set(t,[e])}}},h0=new I,g0={wait:.1,turn:26,spin:5.5,push:18,spare:.3,soft:.55,lean:.8,hold:3},_0=9,v0=2.5,y0=1/30,b0=.1,x0=50,S0=class{level=0;on=!1;braking=!1;wait=0;sees=!1;n=new I(0,1,0);t=0;off(e){this.on=this.braking=!1,this.wait=0,this.level=Math.max(0,this.level-e*6)}reset(){this.off(1),this.sees=!1}step(e,t,n,r){if(t.airTime<g0.wait)return this.level=Math.max(0,this.level-r*6),!1;(this.wait-=r)<=0&&(this.wait=y0,this.look(e,t.pos,t.vel),this.t+=y0),this.t-=r;let i=0;if(!this.on){let i=t.up.y<.6&&e.raycast(t.pos,ev.copy(t.up).negate(),g0.hold,w0)&&!!w0.frame,a=_0*t.firm+v0-g0.spare;if(E0.copy(t.vel),E0.y-=C0*this.t,this.on=!i&&this.sees&&(t.up.dot(this.n)<g0.lean||-E0.dot(this.n)>a||n),!this.on)return this.level=Math.max(0,this.level-r*6),!1}tv.crossVectors(t.up,this.n);let a=tv.length(),o=Math.atan2(a,t.up.dot(this.n));if(a>.05?tv.multiplyScalar(1/a):o>1&&tv.copy(t.fwd),nv.copy(tv).multiplyScalar(Math.min(g0.spin,Math.sqrt(o*g0.turn),o*9)),o<.8&&(ev.copy(t.vel).addScaledVector(this.n,-t.vel.dot(this.n)),ev.length()>6)){ev.normalize();let e=t.fwd.dot(ev),n=E0.crossVectors(t.fwd,ev).dot(this.n)*(e<0?-1:1);nv.addScaledVector(this.n,n*3)}E0.subVectors(nv,t.ang);let s=E0.length()/r;if(E0.clampLength(0,g0.turn*r),t.ang.add(E0),i=o>.3?.4+.4*H(s/g0.turn,0,1):o>.06?.25:0,this.sees&&t.up.y>.4){let e=-t.vel.y,n=Math.max(.5,this.n.y),a=Math.max(.3,e*this.t+.5*C0*this.t*this.t),o=(_0*t.firm*g0.soft-Math.max(0,-(t.vel.x*this.n.x+t.vel.z*this.n.z)))/n,s=e>o?(e*Math.abs(e)-Math.max(0,o)**2)/(2*a)+C0:0;if(s>g0.push*.75?this.braking=!0:s===0&&(this.braking=!1),this.braking){let e=Math.min(g0.push,s);t.vel.addScaledVector(t.up,e*r),i=Math.max(i,e/g0.push)}}return this.level+=(i-this.level)*Math.min(1,r*25),!0}look(e,t,n){T0.copy(t),E0.copy(n),this.sees=!1;for(let t=0;t<x0;t++){ev.copy(E0).multiplyScalar(b0),ev.y-=.5*C0*b0*b0;let n=ev.length();if(n>1e-4){if(ev.multiplyScalar(1/n),e.raycast(T0,ev,n,w0)){this.sees=!0,this.n.copy(w0.n),this.n.y<.35&&this.n.set(0,1,0),this.t=(t+w0.t/n)*b0;return}T0.addScaledVector(ev,n)}E0.y-=C0*b0}this.n.set(0,1,0),this.t=x0*b0}},C0=9.81,w0=S1(),T0=new I,E0=new I,ev=new I,tv=new I,nv=new I,rv=1/240,iv=1300,av=9.81,ov=.33,sv=.3,cv=.98,lv=32e3,uv=3900,dv=.2,fv=2e5,pv=new I(1/620,1/2150,1/1900),mv=2.55,hv=[3.2,2.12,1.52,1.17,.93],gv=3.6,_v=7e3,vv=[[2.05,-.22,.86],[2.05,-.22,-.86],[-2.05,-.22,.86],[-2.05,-.22,-.86],[2.1,.12,.8],[2.1,.12,-.8],[-2.1,.2,.8],[-2.1,.2,-.8],[0,0,.92],[0,0,-.92],[.4,.72,.6],[.4,.72,-.6],[-.9,.72,.6],[-.9,.72,-.6]].map(e=>new I(...e)),yv=class{pos=new I;vel=new I;quat=new we;ang=new I;prevPos=new I;prevQuat=new we;fwd=new I(1,0,0);up=new I(0,1,0);right=new I(0,0,1);wheels=[[1.3,.8],[1.3,-.8],[-1.25,.8],[-1.25,-.8]].map(([e,t])=>({local:new I(e,sv,t),hit:S1(),contact:!1,comp:0,spin:0,slip:0,load:0}));steer=0;gear=1;rpm=900;manual=!1;assist=!0;shiftT=0;airTime=0;grounded=4;load=0;impact=0;wet=!1;stuckT=0;onLoop=!1;inPipe=!1;touch=0;rampV=0;nose=!1;draft=0;tune={power:1,grip:1,tail:1};jets=new S0;broken=!1;get firm(){return this.tune.firm??1}get noseFrom(){return 31*this.firm}get heavy(){return this.tune.heavy??1}world;constructor(e){this.world=e}get braking(){return this.stopT>0}stopT=0;get speed(){return this.vel.dot(this.fwd)}place(e,t,n,r=0){let i=new I().crossVectors(t,n).normalize(),a=new I().crossVectors(i,t).normalize();for(bv(this.quat,t,a,i),this.pos.copy(e).addScaledVector(a,.6),this.vel.copy(t).multiplyScalar(r),this.ang.set(0,0,0),this.steer=0,this.gear=1,this.airTime=0,this.impact=0,this.stuckT=0,this.wet=!1,this.rampV=0,this.nose=!1,this.draft=0,this.inPipe=!1,this.jets.reset();!this.manual&&this.gear<5&&r>this.gearTop(this.gear)*.8;)this.gear++;this.axes(),this.prevPos.copy(this.pos),this.prevQuat.copy(this.quat)}axes(){this.fwd.set(1,0,0).applyQuaternion(this.quat),this.up.set(0,1,0).applyQuaternion(this.quat),this.right.set(0,0,1).applyQuaternion(this.quat)}gearTop(e){return _v/60*2*Math.PI*ov/(hv[e-1]*gv)}impulse(e,t){this.vel.addScaledVector(e,1/iv),this.ang.add(this.invI(ay.crossVectors(t,e)))}invI(e){return e.applyQuaternion(uy.copy(this.quat).conjugate()).multiply(pv).applyQuaternion(this.quat)}shift(e){let t=H(this.gear+e,-1,5);t!==this.gear&&(this.gear=t===0?this.gear+2*e:t,this.gear=H(this.gear,-1,5),this.shiftT=.16)}step(e){let t=rv,n=this.world;this.prevPos.copy(this.pos),this.prevQuat.copy(this.quat),this.axes();let r=this.speed,i=Math.abs(r);this.stopT=e.brake>.15&&r>1?.3:Math.max(0,this.stopT-t);let a=Math.atan(mv*1.15*av/Math.max(i*i,1))+.13,o=e.steer;this.onLoop=!1;let s=this.wheels.find(e=>e.contact&&e.hit.frame)?.hit.frame??null;if(s&&(this.inPipe=s.kind===`pipe`),s&&s.kind===`loop`&&(this.onLoop=!0,this.assist&&r>5)){let e=this.fwd.dot(s.t)<0?-1:1,t=ay.subVectors(this.pos,s.p).dot(s.r)*e,n=this.fwd.dot(s.r)*e;o=H(o*.45-n*5-t*.35,-1,1)}let c=o*Math.min(.6,a);this.steer+=(c-this.steer)*Sh(14,t);let l=this.gear<0,u=l&&!this.manual?e.brake:e.throttle,d=l&&!this.manual?e.throttle:e.brake;this.manual||(!l&&e.brake>.1&&r<.6&&this.grounded?this.gear=-1:l&&e.throttle>.1&&r>-.6&&(this.gear=1));let f=(this.gear<0?3.2:hv[this.gear-1])*gv,p=i/ov*f*9.549,m=H(1-p/2600,0,1),h=Math.max(this.wheels[2].slip,this.wheels[3].slip)*u*1400,g=Math.max(900,p+m*u*2400+h*(this.gear===1?1:.3),this.grounded?0:u*6200);this.rpm+=(Math.min(g,7200)-this.rpm)*Sh(this.shiftT>0?9:22,t),this.shiftT=Math.max(0,this.shiftT-t),!this.manual&&this.gear>0&&this.shiftT===0&&(this.gear<5&&r>this.gearTop(this.gear)*.93&&this.grounded?(this.gear++,this.shiftT=.14):this.gear>1&&r<this.gearTop(this.gear-1)*(u>.5?.72:.5)&&(this.gear--,this.shiftT=.1));let _=p/1e3,v=p>_v?0:385*this.tune.power*H(.72+.115*_-.0125*_*_,0,1);v*=this.shiftT>0?0:u;let y=u<.05&&this.gear!==0?.35*Math.min(1,i/5)*(6-Math.abs(this.gear))*160:0,b=v*f*.88/ov*(l?-1:1);Sv.set(0,-9.81*iv,0),Cv.set(0,0,0);let x=this.vel.length();Sv.addScaledVector(this.vel,-.78*x*(1-.9*this.draft)),this.grounded=0,this.load=0;for(let a=0;a<4;a++){let o=this.wheels[a],s=a<2;if(Tv.copy(o.local).applyQuaternion(this.quat),ey.addVectors(this.pos,Tv),ty.copy(this.up).negate(),o.contact=n.raycast(ey,ty,cv,o.hit)&&o.hit.n.dot(this.up)>.35&&o.hit.surf!==x1.wall,!o.contact){o.comp=0,o.load=0,o.slip*=.98,o.spin+=r/ov*t;continue}this.grounded++;let c=o.hit.n;o.comp=cv-o.hit.t,Ev.copy(Tv).addScaledVector(ty,o.hit.t),ny.crossVectors(this.ang,Ev).add(this.vel);let l=ny.dot(c);-l>9*this.firm&&(this.impact=Math.max(this.impact,(-l-9*this.firm)*2+4));let f=lv*o.comp-uv*l;o.comp>dv&&(f+=fv*(o.comp-dv)),f=H(f,0,6e4),o.load=f,this.load+=f;let p=s?this.steer:0;ry.copy(this.fwd).multiplyScalar(Math.cos(p)).addScaledVector(this.right,Math.sin(p)),ry.addScaledVector(c,-ry.dot(c)).normalize(),iy.crossVectors(ry,c);let m=ny.dot(ry),h=ny.dot(iy),g=o.hit.surf===x1.soft,_=this.tune.soft??1,v=(g?(this.assist?.8:.72)*_:this.assist?1.28:1.18)*this.tune.grip*(s?1:1.07*this.tune.tail)*f,x=.35*iv*.25/t,S=b*(s?.2:.3),C=d*iv*av*(s?.36:.23)+y+(g?.05/(_*_):.012)*f,w=e.hand&&!s;w&&(C=v),S-=Math.sign(m)*Math.min(C,x*Math.abs(m));let T=v;o.slip=0,w?(S=H(S,-v*.75,v*.75),T=v*.45,o.slip=H(i/8,0,1)):Math.abs(S)>v*(this.assist?.88:1)?(o.slip=this.assist?.15:H(Math.abs(S)/(v+1)-.8,0,1),S=Math.sign(S)*v*(this.assist?.88:.86),T=Math.sqrt(Math.max(0,v*v-S*S))*(this.assist?1:.75)):T=Math.sqrt(v*v-S*S);let E=Math.atan2(h,Math.abs(m)+1.2),D=-T*Math.sin(1.5*Math.atan(12*E));D=H(D,-27299.999999999996*Math.abs(h),x*Math.abs(h)),Math.hypot(m,h)>4&&(o.slip=Math.max(o.slip,H((Math.abs(E)-.11)*5,0,1))),wv.copy(c).multiplyScalar(f).addScaledVector(ry,S).addScaledVector(iy,D),Sv.add(wv),wv.copy(c).multiplyScalar(f),Cv.add(ay.crossVectors(Ev,wv)),wv.copy(ry).multiplyScalar(S).addScaledVector(iy,D),Ev.addScaledVector(this.up,.27),Cv.add(ay.crossVectors(Ev,wv)),o.spin+=((w?0:m)/ov+o.slip*u*20)*t}if(this.grounded===0){this.airTime+=t;let e=H((this.rampV-this.noseFrom)/6,0,1.1);if(xv.set(0,0,0),this.assist&&x>6){let e=oy.copy(this.vel).normalize();xv.addScaledVector(ay.crossVectors(this.fwd,e),5200),this.inPipe&&n.pipe?.landing(this.pos,this.vel,sy)?xv.addScaledVector(ay.crossVectors(this.up,sy),5200).addScaledVector(this.ang,1300):this.up.y>.3&&xv.addScaledVector(ay.crossVectors(this.up,oy.set(0,1,0)),2600),xv.addScaledVector(this.ang,-2600)}e>0&&xv.addScaledVector(this.right,-xv.dot(this.right)+(-.78*e-this.ang.dot(this.right))*7e3),this.broken&&this.jets.off(t),!this.tune.jets||this.broken||this.inPipe&&n.pipe?.landing(this.pos,this.vel,sy)||!this.jets.step(n,this,this.rampV>this.noseFrom,t)?Cv.add(xv):Cv.set(0,0,0)}else{if(this.jets.off(t),this.airTime=0,this.rampV=this.wheels.some(e=>e.contact&&e.hit.frame?.kind===`ramp`)?r:0,Sv.addScaledVector(this.up,-.45*r*r),this.assist&&this.grounded>=3&&i>6){let t=H(r*Math.tan(this.steer)/mv,-(13/i),13/i),n=-this.ang.dot(this.up);Cv.addScaledVector(this.up,(n-t)*5200*(e.hand?.15:1))}Cv.addScaledVector(this.ang,-260)}this.vel.addScaledVector(Sv,t/iv),this.ang.add(this.invI(Cv).multiplyScalar(t)),this.ang.clampLength(0,14),this.collide(),this.pos.addScaledVector(this.vel,t);let S=this.ang;uy.set(S.x*t*.5,S.y*t*.5,S.z*t*.5,0).multiply(this.quat),this.quat.set(this.quat.x+uy.x,this.quat.y+uy.y,this.quat.z+uy.z,this.quat.w+uy.w).normalize(),r0(this.pos)&&(this.wet=!0),this.touch=Math.max(0,this.touch-t),this.stuckT=this.up.y<.35&&this.grounded<2&&(x<4||this.touch>0)?this.stuckT+t:Math.max(0,this.stuckT-t)}collide(){for(let e=0;e<vv.length;e++){let t=vv[e];Tv.copy(t).applyQuaternion(this.quat);let n=Tv.length();if(ty.copy(Tv).multiplyScalar(1/n),!this.world.raycast(this.pos,ty,n,dy))continue;let r=dy.n,i=(n-dy.t)*Math.max(.1,-ty.dot(r)),a=(e<2||e===4||e===5)&&this.fwd.dot(r)<-.45&&this.rampV>this.noseFrom;a&&(this.nose=!0),this.contact(Tv,r,i,.12,dy.surf===x1.wall?1:(a?1.3:.75)/this.firm)}this.world.nearObstacles(this.pos.x,this.pos.z,e=>{if(e.off||this.pos.y-this.world.height(e.x,e.z)>e.h)return;let t=e.x-this.pos.x,n=e.z-this.pos.z;if(t*t+n*n>25)return;let r=H(t*this.fwd.x+n*this.fwd.z,-2.1,2.1),i=H(t*this.right.x+n*this.right.z,-.9,.9);Tv.copy(this.fwd).multiplyScalar(r).addScaledVector(this.right,i);let a=this.pos.x+Tv.x-e.x,o=this.pos.z+Tv.z-e.z,s=Math.hypot(a,o);s>e.r||(s>.01?ly.set(a/s,0,o/s):ly.set(-t,0,-n).normalize(),this.contact(Tv,ly,e.r-s,.1,1))})}contact(e,t,n,r,i){ny.crossVectors(this.ang,e).add(this.vel);let a=ny.dot(t);if(this.pos.addScaledVector(t,Math.min(n,.3)*.25),this.touch=.3,a>=0)return;this.impact=Math.max(this.impact,-a*i);let o=-(1+r)*a/this.effMass(e,t);cy.copy(ny).addScaledVector(t,-a);let s=cy.length();wv.copy(t).multiplyScalar(o),s>.01&&(cy.multiplyScalar(1/s),wv.addScaledVector(cy,-Math.min(.3*o,s/this.effMass(e,cy)))),this.impulse(wv,e)}effMass(e,t){return oy.crossVectors(e,t),sy.copy(oy),1/iv+this.invI(sy).dot(oy)}pose(e,t,n){t.lerpVectors(this.prevPos,this.pos,e),n.slerpQuaternions(this.prevQuat,this.quat,e)}lateralLoad(){return bh(0,1,H(this.load/(iv*av*3),0,1))}};function bv(e,t,n,r){let i=t.x,a=t.y,o=t.z,s=n.x,c=n.y,l=n.z,u=r.x,d=r.y,f=r.z,p=i+c+f;if(p>0){let t=.5/Math.sqrt(p+1);e.set((l-d)*t,(u-o)*t,(a-s)*t,.25/t)}else if(i>c&&i>f){let t=2*Math.sqrt(1+i-c-f);e.set(.25*t,(s+a)/t,(u+o)/t,(l-d)/t)}else if(c>f){let t=2*Math.sqrt(1+c-i-f);e.set((s+a)/t,.25*t,(d+l)/t,(u-o)/t)}else{let t=2*Math.sqrt(1+f-i-c);e.set((u+o)/t,(d+l)/t,.25*t,(a-s)/t)}return e.normalize()}var xv=new I,Sv=new I,Cv=new I,wv=new I,Tv=new I,Ev=new I,ey=new I,ty=new I,ny=new I,ry=new I,iy=new I,ay=new I,oy=new I,sy=new I,cy=new I,ly=new I,uy=new we,dy=S1(),fy=e=>e.at-e.dir*e.v*380/38;function py(e,t,n,r,i,a,o={}){let s=o.room??4.6,c=o.side??4,l=o.lag??.5,u=o.gap??.6,d=.1,f={lane:n,brake:0,hit:0},p=1/0,m=e.filter(e=>{let i=e.s-t;return Math.abs(i)<e.half+2.3&&Math.abs(e.lane-n)<e.wide+.92?!1:i>-12&&i<Math.max(20,(r-e.v)*a+15)});for(let e of[0,.5,1])for(let h=-s;h<=s+.01;h+=s/8){let s=n,g=t,_=r,v=a,y=0;for(let t=d;t<=a;t+=d){_=Math.max(4,_-e*8*d);let n=Math.min(c,_*.16)*d;t>l&&(s+=H(h-s,-n,n)),g+=_*d;let r=!1;for(let e of m){if(Math.abs(e.s+e.v*t-g)-e.half-2.3>0)continue;let n=Math.abs(e.lane-s)-e.wide-.92;if(n<0){r=!0;break}n<u&&(y=Math.max(y,u-n))}if(r){v=t;break}}let b=(v<a?40+(a-v)*20:0)+y*9+e*5+Math.abs(h-n)*.2+Math.abs(h-i)*(o.pull??.1);b<p&&(p=b,f={lane:h,brake:e,hit:v})}return f}var my={half:9,near:6,far:13.5};function hy(e){let t=e.routes.harvest,n=t[t.length-1].s,r=t.find(e=>e.s>=n-34),i=e.routes.harbor,a=i.find(e=>e.s>=i[i.length-1].s-34);return[{name:`farm`,title:`BARN DASH`,lines:[`RACE BUCK`,`TO THE FAIRGROUND`],prize:`WIN: BUCK'S CAR`,f:r,side:1},{name:`mesa`,title:`MESA RUN`,lines:[`7 LEAPS, ONE RUN,`,`ADD UP THE METRES`],prize:`MEDALS FROM 220M`,f:e.mesa.line[0],side:-1},{name:`city`,title:`NIGHT FARE`,lines:[`RACE GUS THROUGH`,`THE NIGHT TRAFFIC`],prize:`WIN: GUS'S TAXI`,f:a,side:1},{name:`pier`,title:`DOCK DROPS`,lines:[`6 DROPS, ONE RUN,`,`LAND ON THE TARGETS`],prize:`MEDALS FROM 380 PTS`,f:e.pier.line[0],side:-1},{name:`pit`,title:`ROCK RUN`,lines:[`STAY AHEAD OF FLINT`,`TO THE DAM`],prize:`WIN: A PLACE IN THE FINAL`,f:e.routes.quarry.find(e=>e.s>=2308),side:-1},{name:`loops`,title:`LOOP THE LOOP`,lines:[`4 LOOPS, ONE RUN,`,`MATCH THE SPEED AT THE TOP`],prize:`MEDALS FROM 200 PTS`,f:e.loops.line[0],side:-1},{name:`pines`,title:`PINE PASS`,lines:[`RACE WADE TO THE FARMS,`,`FIRST INTO EVERY GAP`],prize:`WIN: A PLACE IN THE FINAL`,f:e.main.reduce((e,t)=>Math.hypot(t.p.x+60,t.p.z-507)<Math.hypot(e.p.x+60,e.p.z-507)?t:e),side:1},{name:`final`,title:`GRAND DETOUR`,lines:[`RACE BUCK, GUS AND FLINT`,`DOWN THE GORGE`],prize:`WIN: FLINT'S CAR`,f:e.main.reduce((e,t)=>Math.hypot(t.p.x-522,t.p.z+640)<Math.hypot(e.p.x-522,e.p.z+640)?t:e),side:-1},{name:`herd`,title:`ROUND UP`,lines:[`DRIVE 8 COWS INTO THE PEN`,`IN 75 SECONDS`],prize:`WIN: A FARM PICKUP`,f:t.reduce((e,t)=>Math.hypot(t.p.x+545,t.p.z-59)<Math.hypot(e.p.x+545,e.p.z-59)?t:e),side:1,extra:!0},{name:`fish`,title:`FRESH FISH`,lines:[`12 CRATES TO THE FARMS`,`IN 105 SECONDS`],prize:`WIN: THE FISH VAN`,f:e.main.reduce((e,t)=>Math.hypot(t.p.x-940,t.p.z-165)<Math.hypot(e.p.x-940,e.p.z-165)?t:e),side:1,extra:!0},{name:`bowl`,title:`BOWL OVER`,lines:[`40 GIANT PINS IN 75 SECONDS,`,`A RACK AT ONCE COUNTS DOUBLE`],prize:`WIN: A HOT ROD`,f:e.roads.find(e=>e.name===`farm`).frames.reduce((e,t)=>Math.hypot(t.p.x-315,t.p.z-470)<Math.hypot(e.p.x-315,e.p.z-470)?t:e),side:1,extra:!0},{name:`pipe`,title:`WATERWORKS`,lines:[`6 RIGS IN THE PIPE,`,`PASS THEM UP THE WALL`],prize:`MEDALS FROM 2 MINUTES`,f:e.roads.find(e=>e.name===`works`).frames.at(-30),side:1}]}var gy=[`farm`,`mesa`,`quarry`,`dam`,`city`,`docks`,`fair`,`pines`],_y={farm:`farm`,mesa:`mesa`,city:`city`,pier:`docks`,pit:`quarry`,loops:`fair`,final:`dam`,pines:`fair`,herd:`farm`,fish:`docks`,bowl:`fair`,pipe:`dam`};function vy(e){let t=t=>e.roads.find(e=>e.name===t).frames,n=(e,t,n)=>e.reduce((e,r)=>Math.hypot(r.p.x-t,r.p.z-n)<Math.hypot(e.p.x-t,e.p.z-n)?r:e),r=(e,t)=>e.find(n=>n.s>=e[e.length-1].s-t),i={farm:[`FARM`,r(e.routes.harvest,150)],mesa:[`MESA`,n(t(`mesa`),-905,-840)],quarry:[`QUARRY`,n(t(`quarry`),-560,-1060)],dam:[`DAM`,n(e.main,625,-640)],city:[`CITY`,r(e.routes.harbor,270)],docks:[`DOCKS`,n(t(`harbor`),940,330)],fair:[`FAIRGROUND`,n(e.main,40,430)],pines:[`PINE PASS`,n(e.main,-880,700)]};return gy.map(e=>({name:e,title:i[e][0],f:i[e][1]}))}var yy=(e,t)=>{let n=t.x-e.f.p.x,r=t.z-e.f.p.z,i=n*e.f.t.x+r*e.f.t.z,a=(n*e.f.r.x+r*e.f.r.z)*e.side;return Math.abs(i)<my.half&&a>my.near&&a<my.far&&Math.abs(t.y-e.f.p.y)<3},by=(e,t)=>t===`final`?e.final:t===`pines`?e.pines:e.routes[t],xy={apart:30,way:3.1,from:.5,to:9.5},Sy=(e,t)=>t.flatMap(t=>[0,1].flatMap(n=>{let r=e.find(e=>e.s>=t.at+n*xy.apart),i=n?-t.side:t.side;return Array.from({length:10},(e,t)=>r.p.clone().addScaledVector(r.r,i*(xy.from+.7+t*((xy.to-xy.from-1.4)/9))))})),Cy=(e,t)=>{let n=0;for(let{at:r,side:i}of e){let e=r+xy.apart,a=(e,n)=>{let r=H((t-e)/(n-e),0,1);return r*r*(3-2*r)};n+=-i*xy.way*(a(r-48,r-3)-2*a(r+3,e-3)+a(e+3,e+48))}return n},wy=(e,t=[])=>{if(!t.length)return e;let n=e.map(e=>e.p.clone().addScaledVector(e.r,Cy(t,e.s)));return e.map((e,t)=>{let r=n[Math.max(0,t-1)],i=n[Math.min(n.length-1,t+1)].clone().sub(r).normalize();return{...e,p:n[t],t:i,r:new I().crossVectors(i,e.u).normalize()}})},Ty={farm:{title:`BARN DASH`,route:`harvest`,goal:`THE FAIRGROUND`,prize:`blue`,head:12,from:4,to:1500,gates:[959,1250],rival:{name:`BUCK`,color:2646240,latG:.92,max:52,notice:.4,stick:1.5,wait:.35,nerve:12,slip:.12,open:1.6}},city:{title:`NIGHT FARE`,hint:`CARS AHEAD: PICK YOUR GAP`,route:`harbor`,goal:`THE RIVERSIDE`,prize:`taxi`,head:12,tod:.62,from:4,to:1640,gates:[600,1130],bridge:[880,1085],rival:{name:`GUS`,color:0xf4c010,latG:.86,max:46,notice:.15,stick:.6,wait:.3,nerve:1e9,slip:0,open:0},meets:[{at:260,dir:-1,lane:-4,v:13},{at:365,dir:1,lane:1.6,v:13},{at:470,dir:1,lane:3.6,v:11,lorry:!0},{at:474,dir:1,lane:.3,v:12},{at:575,dir:-1,lane:-3,v:13},{at:745,dir:1,lane:1.2,v:10,lorry:!0},{at:1250,dir:-1,lane:-.8,v:13},{at:1352,dir:1,lane:3.4,v:11},{at:1356,dir:-1,lane:-3.4,v:12},{at:1462,dir:1,lane:.6,v:11},{at:1560,dir:-1,lane:-2.2,v:14}]},pit:{title:`ROCK RUN`,own:`orange`,hint:`HE IS BEHIND YOU: WATCH THE MIRROR`,won:`A PLACE IN THE FINAL`,route:`quarry`,goal:`THE DAM`,head:-20,from:2330,to:4330,gates:[2990,3600],bridge:[3750,3955],leap:[87,118],rival:{name:`FLINT`,color:0xf07018,latG:1.07,max:52,notice:.25,stick:1.5,wait:.3,nerve:1e9,slip:0,open:0,chase:{show:.7,out:3.7,push:.05},tune:{power:1.25,grip:1.14,tail:1}},meets:[{at:2700,dir:1,lane:2.6,v:11,lorry:!0},{at:2900,dir:1,lane:2.4,v:10,lorry:!0},{at:3120,dir:1,lane:-.4,v:11,lorry:!0},{at:3400,dir:1,lane:2.6,v:10,lorry:!0},{at:3620,dir:1,lane:1.6,v:10,lorry:!0},{at:4090,dir:1,lane:2.2,v:10,lorry:!0}]},pines:{title:`PINE PASS`,hint:`FIRST INTO THE GAP - HE BRAKES EARLY`,route:`pines`,won:`A PLACE IN THE FINAL`,quiet:!0,goal:`THE FARMS`,head:12,tod:.3,from:20,to:1500,gates:[291,576,1216],logs:[{at:290,side:1},{at:575,side:-1},{at:1215,side:1}],rival:{name:`WADE`,color:0xf0ead8,latG:1,max:54,brake:4,stung:10,notice:.3,stick:1.5,wait:.2,nerve:1e9,slip:0,open:0,tune:{power:1.3,grip:1.05,tail:1}}},final:{title:`GRAND DETOUR`,hint:`STAY IN THEIR SLIPSTREAM`,route:`final`,goal:`THE FARMS`,prize:`orange`,match:{taxi:1.1,blue:.92,pickup:.94,van:.93,rod:1.02,dare:1.02,comet:1.12},head:24,tod:.3,from:8,to:2130,gates:[470,780,1350],rival:{name:`FLINT`,color:0xf07018,latG:1.05,max:54,notice:.25,stick:1.2,wait:.3,nerve:1e9,slip:0,open:0},pack:[{name:`FLINT`,car:`orange`,habit:`attack`,head:27,lane:2.4,post:14,power:1.04,latG:.9,notice:.25,stick:1.2},{name:`BUCK`,car:`blue`,habit:`block`,head:18,lane:-2.4,post:7,power:1.02,latG:.82,notice:.35,stick:1.4},{name:`GUS`,car:`taxi`,habit:`thread`,head:9,lane:2.4,post:0,power:1,latG:.9,notice:.15,stick:.6}]}},Ey=(e,t,n=e.prize??e.own)=>{let r=n&&(n===t?`red`:n);return r?{...Eg[r],name:r}:{color:e.rival.color}},e2=80,t2=2.4,n2=4.2,r2=28,i2=class{cars=[];plan=0;ease=0;way=0;spec;name;route;way0;car;phase=`grid`;t=-3;win=!1;prize=!1;me;it;gate=0;gates;finish;out=0;calm=0;wrecks=0;passes=0;lane=0;stick=0;heat=0;slip=0;slips=0;pilot;line;seen=[];slow=0;rand;led=!1;nerve;safe;constructor(e,t,n=1){this.name=t;let r=this.spec=Ty[t],i=this.route=by(e.course,r.route);this.rand=Ch(n),this.nerve=r.rival.nerve*(.8+this.rand()*.6),this.car=new yv(e),this.spec.rival.tune&&(this.car.tune={...this.spec.rival.tune}),this.finish=this.at(r.to),this.gates=[...r.gates.map(e=>this.at(e)),this.finish],this.way0=wy(i,this.spec.logs),this.pilot=new h1(this.way0,{latG:r.rival.latG*(.97+this.rand()*.06),max:r.rival.max,brake:r.rival.brake}),this.line=a2(i),this.me={i:this.idx(r.from),s:r.from,lane:-2.4,off:!1},this.it={i:this.idx(r.from+r.head),s:r.from+r.head,lane:2.4,off:!1},this.safe=this.it.i,this.last=this.idx(r.to)+25,this.put(this.car,this.it.i,2.4,0),this.pilot.i=this.it.i,this.lane=this.way=2.4,this.calmly=this.pilot.limits;let a=r.rival;this.stung=a.stung?m1(this.way0,a.latG,a.max,29,a.stung):this.calmly}calmly=[];stung=[];last=0;idx(e){return Math.max(1,this.route.findIndex(t=>t.s>=e))}at(e){return this.route[this.idx(e)]}put(e,t,n,r){let i=this.route[t];e.place(i.p.clone().addScaledVector(i.r,n),i.t,i.u,r)}get gap(){return this.phase===`done`?this.margin:this.me.s-this.it.s}margin=0;get lead(){return this.gap>0}get place(){return this.lead?1:2}get foes(){return[{car:this.car,it:this.it,out:this.out,calm:this.calm,name:this.spec.rival.name}]}drives(e,t){return[this.drive(e,t)]}get missed(){let e=this.gates[this.gate];return!!e&&this.route[this.me.i].s>e.s+12}locate(e,t,n=1/0){let r=this.route,i=this.last,a=1/0,o=e.i,s=(e,n,s)=>{for(let c=Math.max(0,e);c<Math.min(i,n);c+=s){let e=r[c].p.distanceToSquared(t.pos);e<a&&(a=e,o=c)}};s(e.i-8,e.i+18,1),a>196&&s(0,i,3);let c=r[o],l=l2.subVectors(t.pos,c.p);e.i=o,e.s=Math.min(n,c.s+H(l.dot(c.t),-3,3)),e.lane=l.dot(c.r),e.off=Math.abs(e.lane)>c.hw+.6}update(e,t,n){let r=[],i=this.t,a=this.car;if(this.phase!==`done`&&(this.t+=e),this.phase===`grid`){if(this.t<0)return Math.ceil(-i)!==Math.ceil(-this.t)&&r.push(`light`),r;this.phase=`race`,this.t=0,r.push(`go`)}let o=this.gates[this.gate];if(this.locate(this.me,t,o?o.s:1/0),this.locate(this.it,a),o&&n){let e=l2.subVectors(t.pos,o.p),n=e.dot(o.t);n>=0&&n<9&&Math.abs(e.dot(o.r))<9&&t.vel.dot(o.t)>0&&(this.gate++,o!==this.finish&&r.push(`gate`))}if(this.tow(e,t),this.phase===`done`)return r;let s=a.impact>9||a.wet||a.stuckT>1.2;if(this.slow=a.vel.length()<3||this.it.off&&Math.abs(this.it.lane)>40?this.slow+e:0,this.out>0){if((this.out-=e)<=0){this.out=0,this.safe=this.clear(this.safe),this.slow=0;let e=Math.abs(this.route[this.safe].s-this.me.s)<12;this.put(a,this.safe,e?this.me.lane>0?-3.4:3.4:0,12),this.pilot.i=this.safe}}else s||this.slow>2.5?(this.out=2.6,this.calm=1.2,this.wrecks++,r.push(`wreck`)):this.safe=this.it.i;this.out===0&&(this.calm=Math.max(0,this.calm-e));let c=this.gap>1;c!==this.led&&Math.abs(this.gap)>1&&(this.led=c,r.push(c?`pass`:`passed`),c&&this.passes++);let l=this.gate>=this.gates.length,u=this.it.s>=this.finish.s;return(l||u)&&(this.margin=this.gap,this.phase=`done`,this.win=l&&(!u||this.margin>0),r.push(`finish`)),r}tow(e,t){let n=(t,n)=>{let r=l2.subVectors(n.pos,t.pos),i=r.dot(t.fwd),a=Math.abs(r.dot(t.right)),o=this.out===0&&i>3&&i<26&&a<1.7&&n.speed>15?1-Math.max(0,i-14)/12:0;t.draft+=(o-t.draft)*Sh(o>t.draft?2.5:1.2,e)};n(t,this.car),n(this.car,t)}narrow(e,t=60){let n=this.spec.logs?.find(n=>e>n.at-t&&e<n.at+xy.apart+30);return n?n.at-e:null}clear(e){let t=this.route[e].s,n=this.spec.logs?.find(e=>t>e.at-40&&t<e.at+xy.apart+6);return n?this.idx(t>n.at+xy.apart/2+14?n.at+xy.apart+8:n.at-40):e}get jump(){let e=this.spec.bridge,t=this.me.s;return e&&t>e[0]-60&&t<e[0]+108?{min:this.spec.leap?.[0]??80,max:this.spec.leap?.[1]??118}:null}drive(e,t){let n=this.car,r=this.route,i=this.spec.rival,a=this.pilot;if(this.phase===`grid`)return o2;if(this.phase===`done`&&this.it.s>this.spec.to)return s2;if(this.out>0)return c2;for(this.seen.push({t:this.t,lane:this.me.lane,gap:this.gap,v:t.speed});this.seen.length>1&&this.seen[1].t<=this.t-i.notice;)this.seen.shift();let o=this.seen[0],s=this.gap,c=this.line[Math.min(r.length-1,this.it.i+6)];if(this.stick-=e,this.spec.meets)return this.thread(e,t,c);a.limits=s>0?this.stung:this.calmly;let l=c,u=this.it.s<this.spec.from+this.spec.head+e2;if(Math.abs(s)<5.8)l=(this.me.lane>this.it.lane?-1:1)<0?Math.min(c,this.me.lane-2.6):Math.max(c,this.me.lane+2.6),this.stick=0;else if(u)l=this.lane=t2,this.stick=0;else if(o.gap<0&&o.gap>-30&&o.v>n.speed-3)this.stick<=0&&Math.abs(o.lane-this.lane)>1.2&&(this.lane=H(o.lane,-4.2,n2),this.stick=i.stick),l=this.lane;else if(o.gap>0&&o.gap<32){let e=n.speed-t.speed;this.stick<=0&&(this.lane=o.gap>11&&e<2?o.lane:o.lane>0?o.lane-3.3:o.lane+3.3,this.stick=.8),l=this.lane}else this.lane=c;let d=this.narrow(this.it.s);d!==null&&(l=0);let f=a.limits[Math.min(r.length-1,this.it.i+8)]<44,p=f?2.8:n2;l=H(l,-p,p);let m=(d===null?f?2.4:4.5:4)*e;a.lane+=H(l-a.lane,-m,m),this.heat=s<-3&&s>-16&&n.speed>20?this.heat+e:Math.max(0,this.heat-e*.5),this.slip=Math.max(0,this.slip-e);let h=Math.sign(this.line[Math.min(r.length-1,this.it.i+4)]);this.heat>this.nerve&&a.limits[this.it.i]<40&&Math.abs(c)>1.5&&this.slip===0&&(this.heat=0,this.nerve=i.nerve*(.8+this.rand()*.6),this.slip=1.6,this.slips++),this.slip>0&&(a.lane+=H(-h*i.open-a.lane,-7*e,7*e)),a.pace=1-i.wait*H((-s-9)/30,0,1)+.07*H((s-4)/25,0,1),this.slip>0&&this.slip<1.3&&(a.pace*=1-i.slip),d===null&&(a.pace*=1-.14*H((Math.abs(this.it.lane)-4)/3,0,1)),a.ahead=this.it.off?8:0;let g=a.drive(n),_=l2.subVectors(t.pos,n.pos),v=_.dot(n.fwd),y=Math.abs(_.dot(n.right));return v>2&&v<5.5+Math.max(0,n.speed-t.speed)*.9&&y<2&&(g.throttle=Math.min(g.throttle,t.speed>n.speed?.5:0),g.brake=Math.max(g.brake,H((n.speed-t.speed)*.25,0,1))),d!==null&&d>-xy.apart&&s>0&&s<6&&(g.throttle=0,g.brake=Math.max(g.brake,.6)),g}act=`tow`;attack(e,t){let n=this.spec.rival.chase;if(this.stick>0)return this.lane;if(e.gap>17||this.act===`go`)return this.act=`tow`,this.lane=H(e.lane,-2.5,2.5),this.stick=.35+this.rand()*.5,this.lane;if(this.act===`tow`)return this.act=`show`,this.lane=(this.rand()<.5?-1:1)*2,this.stick=n.show*(.75+this.rand()*.6),this.lane;this.act=`go`;let r=Math.abs(e.lane)>.7?-Math.sign(e.lane):Math.sign(t)||1;return this.lane=r*n.out,this.stick=this.spec.rival.stick,this.lane}thread(e,t,n){let r=this.car,i=this.route,a=this.spec.rival,o=this.pilot,s=this.it,c=this.gap,l=r.speed;this.plan-=e;let u=i[Math.min(i.length-1,s.i+14)].kind===`ramp`||i[s.i].kind===`ramp`||r.airTime>.05,d=o.limits[Math.min(i.length-1,s.i+8)]<36,f=Math.abs(c)<30?[...this.cars,{s:this.me.s,lane:this.me.lane,v:t.speed,half:2.1,wide:.9}]:this.cars,p=Math.abs(c)<5.8,m=this.seen[0],h=!!a.chase&&m.gap>0&&m.gap<34,g=a.chase&&Math.abs(n)>.9?Math.sign(n):0;if(h||(this.act=`tow`),this.plan<=0){this.plan=a.notice;let e=s.s<this.spec.from+this.spec.head+e2?t2:h?this.attack(m,n):n*.6;g&&e*g<-1.4&&(e=-1.4*g);let t=py(f,s.s,s.lane,l,e,3.4,h?{pull:.9}:{});this.way=t.lane,this.ease=t.brake}let _=u?H(o.lane,-2.4,2.4):this.way;p&&(_=(this.me.lane>s.lane?-1:1)<0?Math.min(_,this.me.lane-2.4):Math.max(_,this.me.lane+2.4)),_=H(_,-4.6,4.6);let v=(u?1:d?3:5)*e;o.lane+=H(_-o.lane,-v,v),o.ahead=s.off?8:0,o.pace=1-a.wait*H((-c-9)/30,0,1)+.07*H((c-4)/25,0,1),u&&(o.pace=Math.min(1,o.pace+.1)),a.chase&&(u?o.pace=1:o.pace+=g&&o.lane*g<-1?-.05:this.act===`go`?a.chase.push:0,o.pace=Math.min(o.pace,Math.sqrt(1.06*r.tune.grip/a.latG)),o.pace*=1-.2*H((Math.abs(s.lane)-3.8)/3,0,1));let y=o.drive(r);return this.ease&&!u&&(y.throttle=0,y.brake=Math.max(y.brake,this.ease*.8)),y}flat(e){let t=this.route,n=e=>t[e]?.kind===`ramp`,r=e;for(;r<e+r2&&!n(r);)r++;if(!n(r))return e;for(;n(r-1);)r--;let i=r,a=-1;for(;n(i);)t[i].gap&&(a=i),i++;return a>=0&&e>a?i+1:r-r2}back(e){let t=this.gates[this.gate];return H(this.flat(this.clear(e)),2,t?this.idx(t.s)-12:this.idx(this.spec.to)-12)}};function a2(e){let t=e.map((t,n)=>{let r=e[Math.max(0,n-4)],i=e[Math.min(e.length-1,n+4)];return Math.atan2(r.t.x*i.t.z-r.t.z*i.t.x,r.t.x*i.t.x+r.t.z*i.t.z)/Math.max(1,i.s-r.s)});return Float32Array.from(e,(n,r)=>{let i=0,a=0;for(let n=-14;n<=14;n++)if(e[r+n]){let e=1-Math.abs(n)/15;i+=t[r+n]*e,a+=e}return H(i/a*420,-3.2,3.2)})}var o2={steer:0,throttle:0,brake:0,hand:!0},s2={steer:0,throttle:0,brake:.8,hand:!1},c2={steer:0,throttle:0,brake:.25,hand:!1},l2=new I,u2=class{spec;car;it;out=0;calm=0;wrecks=0;time=0;pilot;safe;slow=0;hold=0;stick=0;plan=0;way;ease=0;constructor(e,t,n,r,i){this.spec=t,this.car=new yv(e);let{grip:a,tail:o}=Eg[t.car];this.car.tune={power:t.power,grip:a,tail:o},this.it={i:n,s:r,lane:t.lane,off:!1},this.safe=i.i=n,this.pilot=i,this.way=i.lane=t.lane}get name(){return this.spec.name}get own(){return this.spec.car}},d2=[1440,1590],f2=2.6,p2=50,m2=class extends i2{racers;was=0;mine=0;constructor(e,t,n=1,r=`red`){super(e,t,n);let i=this.spec,a=i.match?.[r]??1;this.last=this.route.length-2,this.racers=i.pack.map(t=>{let n=this.idx(i.from+t.head),r=new u2(e,{...t,latG:t.latG*a},n,i.from+t.head,new h1(this.route,{latG:t.latG*a*(.98+this.rand()*.04),max:i.rival.max}));return this.put(r.car,n,t.lane,0),r}),this.was=this.place,this.look()}before(e){return e.time?!this.mine||e.time<this.mine:!this.mine&&e.it.s>this.me.s}get place(){return 1+this.racers.filter(e=>this.before(e)).length}get order(){if(this.result)return this.result;let e=[...this.racers].sort((e,t)=>(e.time||1e9)-(t.time||1e9)||t.it.s-e.it.s);return e.splice(this.place-1,0,{name:`YOU`}),e}result=null;get foes(){return this.racers}look(){let e=(e,t)=>Math.abs(e.it.s-this.me.s)<Math.abs(t.it.s-this.me.s)?e:t,t=this.racers.filter(e=>this.before(e)),n=this.focus=(t.length?t:this.racers).reduce(e);this.car=n.car,this.it=n.it,this.out=n.out}focus;update(e,t,n){let r=[],i=this.t;if(this.phase!==`done`&&(this.t+=e),this.phase===`grid`){if(this.t<0)return Math.ceil(-i)!==Math.ceil(-this.t)&&r.push(`light`),r;this.phase=`race`,this.t=0,r.push(`go`)}let a=this.gates[this.gate],o=this.spec.to;this.locate(this.me,t,a?a.s:1/0);for(let e of this.racers)e.out<=0&&this.locate(e.it,e.car);if(a&&n){let e=h2.subVectors(t.pos,a.p),n=e.dot(a.t);n>=0&&n<9&&Math.abs(e.dot(a.r))<9&&t.vel.dot(a.t)>0&&(this.gate++,a!==this.finish&&r.push(`gate`))}if(this.tows(e,t),this.phase===`done`)return r;for(let t of this.racers){let n=t.car,i=n.impact>9||n.wet||n.stuckT>1.2;if(t.slow=!t.time&&(n.vel.length()<3||t.it.off&&Math.abs(t.it.lane)>40)?t.slow+e:0,t.out>0){if((t.out-=e)<=0){t.out=t.slow=0;let e=this.route[t.safe].s,r=n=>Math.min(...[this.me,...this.racers.filter(e=>e!==t&&e.out<=0).map(e=>e.it)].map(t=>Math.abs(t.s-e)>14?9:Math.abs(t.lane-n)));this.put(n,t.safe,[0,3.4,-3.4].reduce((e,t)=>r(t)>r(e)+.5?t:e),14),t.pilot.i=t.it.i=t.safe,t.way=t.pilot.lane=0,t.stick=0}}else i||t.slow>2.5?(t.out=f2,t.calm=1.2,t.wrecks++,this.wrecks++,this.fallen=t,r.push(`wreck`)):(t.safe=t.it.i,t.calm=Math.max(0,t.calm-e));!t.time&&t.it.s>=o&&(t.time=this.t)}this.gate>=this.gates.length&&(this.mine=this.t),this.look();let s=this.place;return s!==this.was&&(s<this.was&&this.passes++,r.push(s<this.was?`pass`:`passed`),this.was=s),(this.mine||this.racers.every(e=>e.time))&&(this.margin=this.me.s-this.it.s,this.result=this.order,this.phase=`done`,this.win=!!this.mine&&s===1,r.push(`finish`)),r}fallen=null;tows(e,t){let n=[t,...this.racers.filter(e=>e.out<=0).map(e=>e.car)];for(let t of n){let r=0;for(let e of n){if(e===t||e.speed<15)continue;let n=h2.subVectors(e.pos,t.pos),i=n.dot(t.fwd);i>3&&i<26&&Math.abs(n.dot(t.right))<1.7&&(r=Math.max(r,1-Math.max(0,i-14)/12))}t.draft+=(r-t.draft)*Sh(r>t.draft?2.5:1.2,e)}}drives(e,t){return this.racers.map(n=>this.steer(n,e,t))}steer(e,t,n){let r=e.car,i=this.route,a=e.pilot,o=e.it,s=e.spec,c=r.speed;if(this.phase===`grid`)return o2;if(e.out>0)return c2;if(e.time)return o.s>i[i.length-1].s-60?s2:(a.lane+=H((o.lane>0?3.6:-3.6)-a.lane,-2*t,2*t),a.pace=.45,a.drive(r));e.stick-=t,e.plan-=t;let l=e=>Math.min(i.length-1,o.i+e),u=o.s>d2[0]&&o.s<d2[1],d=a.limits[l(8)]<40,f=a.limits[l(14)]>46,p=this.line[l(6)],m=o.s-this.me.s;if(e.plan<=0){e.plan=s.notice;let t=[{s:this.me.s,lane:this.me.lane,v:n.speed,half:2.1,wide:.9},...this.racers.filter(t=>t!==e&&t.out<=0).map(e=>({s:e.it.s,lane:e.it.lane,v:e.car.speed,half:2.1,wide:.9}))],i=(e,t)=>Math.abs(e.s-o.s)<Math.abs(t.s-o.s)?e:t,a=t.filter(e=>e.s>o.s+3&&e.s<o.s+34),l=t.filter(e=>e.s<o.s-3&&e.s>o.s-24),u=a.length?a.reduce(i):null,d=l.length?l.reduce(i):null,m=p*.7,h=.1;if(o.s<this.spec.from+s.head+p2)m=s.lane;else if(s.habit===`block`&&d&&d.v>c-2)e.stick<=0&&Math.abs(d.lane-e.hold)>1.2&&(e.hold=H(d.lane,-3.4,3.4),e.stick=s.stick),m=e.hold,h=.5;else if(u&&f){let t=u.s-o.s;e.stick>0?m=e.hold:t>(s.habit===`attack`?8:7)||r.draft<.8&&c<u.v+1?m=u.lane:(e.hold=H(u.lane>0?u.lane-3.3:u.lane+3.3,-4.2,4.2),e.stick=s.stick,m=e.hold),h=.5}let g=py(t.filter(e=>e.s>o.s-(s.habit===`block`?4.5:7)),o.s,o.lane,c,m,s.habit===`thread`?3:2.4,{pull:h});e.way=g.lane,e.ease=g.brake}let h=e.way;for(let t of[this.me,...this.racers.filter(t=>t!==e&&t.out<=0).map(e=>e.it)])Math.abs(t.s-o.s)<5&&(h=t.lane>o.lane?Math.min(h,t.lane-2.4):Math.max(h,t.lane+2.4));h=H(h,d?-3.6:-4.6,d?3.6:4.6);let g=(r.airTime>.05||u?0:d?2.6:4.5)*t;a.lane+=H(h-a.lane,-g,g),a.ahead=o.off?8:0,a.pace=1-this.spec.rival.wait*H((m-s.post-6)/34,0,1)+.07*H((s.post-12-m)/30,0,1),a.pace=Math.min(a.pace,Math.sqrt(1.06*r.tune.grip/s.latG))*(1-.18*H((Math.abs(o.lane)-3.8)/3,0,1));let _=a.drive(r);return e.ease&&(_.throttle=0,_.brake=Math.max(_.brake,e.ease*.8)),u&&c>50.5&&(_.throttle=0,_.brake=Math.max(_.brake,.2)),_}},h2=new I,g2={tall:2.5,r:.42,mass:95,bounce:.35,clash:.7,drag:6.5,lift:.011,tip:1.1},_2={time:75,once:2.5,medals:[36,52,66],start:{x:291,z:512,way:Math.PI}},v2=(e,t,n,r)=>r.map(([r,i])=>[e+Math.cos(n)*r-Math.sin(n)*i,t+Math.sin(n)*r+Math.cos(n)*i]),y2=(e,t)=>Array.from({length:e},(e,n)=>Array.from({length:n+1},(e,r)=>[n*t*.87,(r-n/2)*t])).flat(),b2=[{name:`TEN PINS`,pins:v2(232,512,Math.PI,y2(4,2.6))},{name:`THE LINE`,pins:v2(166,462,-Math.PI/2-.35,Array.from({length:7},(e,t)=>[t*2.6,0]))},{name:`THE SPLIT`,pins:v2(206,408,0,[-1,1].flatMap(e=>[[0,e*2.1],[1.7,e*1.9],[1.7,e*3.6]]))},{name:`THE BOW`,pins:Array.from({length:7},(e,t)=>{let n=-Math.PI/2+.25+t*.19;return[258+Math.cos(n)*17,424+Math.sin(n)*17]})},{name:`LAST TEN`,pins:v2(236,468,Math.PI,y2(4,2.8))}],x2={x0:138,x1:302,z0:386,z1:530},S2=new I,C2=new I,w2=new I,T2=new we,E2=class{name=`bowl`;phase=`grid`;t=-3;pins;record=!1;first=!1;since=b2.map(()=>null);strikes=b2.map(()=>!1);clear=b2.map(()=>!1);ground;struck=[];constructor(e,t){this.ground=t;let n=0;this.pins=b2.flatMap((t,r)=>t.pins.map(([t,i])=>({prop:e[n++],rack:r,x:t,z:i,y:0,vx:0,vz:0,vy:0,lean:0,spin:0,way:0,down:!1,still:!0})));for(let e of this.pins)this.pose(e)}get left(){return Math.max(0,_2.time-Math.max(0,this.t))}get down(){return this.pins.filter(e=>e.down).length}get score(){return this.pins.reduce((e,t)=>e+(t.down?this.strikes[t.rack]?2:1:0),0)}static get most(){return b2.reduce((e,t)=>e+t.pins.length*2,0)}get medal(){return _2.medals.filter(e=>this.score>=e).length}put(e){if(e)for(let e of this.pins)e.prop.pos.copy(e.prop.home)}step(e,t){let n=this.pins;if(this.phase!==`grid`){for(let r of n){r.still||this.move(r,t);let n=r.x-e.pos.x,i=r.z-e.pos.z;if(n*n+i*i>12||r.y>1.5||e.pos.y-.6>this.ground(r.x,r.z)+g2.tall)continue;let a=Math.hypot(e.fwd.x,e.fwd.z)||1,o=e.fwd.x/a,s=e.fwd.z/a,c=n*o+i*s,l=-n*s+i*o,u=H(c,-2.1,2.1),d=H(l,-.9,.9),f=c-u,p=l-d,m=Math.hypot(f,p),h=this.reach(r);if(m>h)continue;m<1e-4?(2.1-Math.abs(c)<.9-Math.abs(l)?(f=Math.sign(c)||1,p=0):(f=0,p=Math.sign(l)||1),m=0):(f/=m,p/=m);let g=f*o-p*s,_=f*s+p*o;C2.set(u*o-d*s,0,u*s+d*o),r.x+=g*(h-m),r.z+=_*(h-m);let v=e.vel.x-e.ang.y*-C2.z,y=e.vel.z-e.ang.y*C2.x,b=(v-r.vx)*g+(y-r.vz)*_;if(b<=0)continue;let x=C2.x*_-C2.z*g,S=(1+g2.bounce)*b/(1/g2.mass+(1/iv+x*x/2150)/e.heavy);e.impulse(S2.set(-g*S,0,-_*S).multiplyScalar(1/e.heavy),C2),b>1.5&&!r.down&&this.struck.push(new I(r.x,this.ground(r.x,r.z)+1.2,r.z)),this.shove(r,g*S/g2.mass,_*S/g2.mass,b)}for(let e=0;e<n.length;e++)for(let t=0;t<e;t++){let r=n[e],i=n[t];if(r.still&&i.still)continue;let a=i.x-r.x,o=i.z-r.z,s=this.reach(r)+this.reach(i),c=a*a+o*o;if(c>s*s||Math.abs(r.y-i.y)>1.6)continue;let l=Math.sqrt(c)||.01,u=a/l,d=o/l,f=(r.vx-i.vx)*u+(r.vz-i.vz)*d;if(r.down&&i.down&&f<1)continue;let p=(s-l)/2;if(r.down&&i.down||(r.x-=u*p,r.z-=d*p,i.x+=u*p,i.z+=d*p),f<=0)continue;let m=f*(1+g2.clash)/2;f>3&&!(r.down&&i.down)&&this.struck.push(new I((r.x+i.x)/2,this.ground(r.x,r.z)+1.2,(r.z+i.z)/2)),this.shove(r,-u*m,-d*m,0),this.shove(i,u*m,d*m,f*.5)}}}reach(e){return g2.r+.3*Math.abs(Math.sin(e.lean))}shove(e,t,n,r){e.vx+=t,e.vz+=n,e.still=!1;let i=Math.hypot(e.vx,e.vz);if(r&&(e.vy=Math.max(e.vy,r*r*g2.lift)),!e.down&&i>g2.tip){e.down=!0,e.way=Math.atan2(e.vz,e.vx),e.spin=3+i*.45;let t=e.rack;this.since[t]??=this.t}}move(e,t){let n=e.y>0||e.vy>0;if(n)e.vy-=14*t,e.y+=e.vy*t,e.y<=0&&(e.y=0,e.vy=e.vy<-4?-e.vy*.25:0);else{let n=Math.hypot(e.vx,e.vz),r=Math.max(0,1-g2.drag*t/Math.max(n,1e-6));e.vx*=r,e.vz*=r}e.x+=e.vx*t,e.z+=e.vz*t;let r=Math.PI/2;if(e.down&&(e.lean+=e.spin*t,!n)){let n=r+Math.max(0,Math.round(e.lean/Math.PI-.5))*Math.PI;e.lean>=n-.05?(e.lean+=(n-e.lean)*Math.min(1,14*t),e.spin=0):e.spin=Math.max(e.spin,4)}!n&&Math.hypot(e.vx,e.vz)<.05&&e.vy===0&&(!e.down||e.spin===0)&&(e.vx=e.vz=0,e.still=!0,e.down&&(e.lean=r+Math.round(e.lean/Math.PI-.5)*Math.PI)),this.pose(e)}pose(e){let t=Math.abs(Math.cos(e.lean)),n=g2.tall/2*t+g2.r*Math.abs(Math.sin(e.lean));e.prop.pos.set(e.x,this.ground(e.x,e.z)+e.y+n,e.z),e.prop.quat.copy(T2.setFromAxisAngle(w2.set(Math.sin(e.way),0,-Math.cos(e.way)),e.lean))}update(e){let t=[],n=this.t;if(this.phase===`done`)return t;if(this.t+=e,this.phase===`grid`){if(this.t<0)return Math.ceil(-n)!==Math.ceil(-this.t)&&t.push(`light`),t;this.phase=`run`,this.t=0,t.push(`go`)}return b2.forEach((n,r)=>{!this.clear[r]&&this.pins.every(e=>e.rack!==r||e.down)&&(this.clear[r]=!0,this.strikes[r]=this.t-this.since[r]<=_2.once+e,t.push({rack:r,pins:n.pins.length,strike:this.strikes[r]}))}),(this.left<=0||this.clear.every(Boolean))&&(this.phase=`done`,t.push(`finish`)),t}},e4={crates:12,time:105,medals:[6,9,12],swing:5.2,damp:.42,bears:.66,lower:.028,slip:.05,seat:.6,land:5,loss:.7},t4=class{n=e4.crates;side=0;long=0;vs=0;vl=0;over=0;was=new I;set=!1;air=0;fall=0;down=-1;thud=0;settle(){this.set=!1,this.side=this.long=this.vs=this.vl=this.over=this.air=0,this.down=-1}get strain(){return Math.hypot(this.side,this.long)/this.bears}get bears(){return e4.bears+(e4.crates-this.n)*e4.lower}update(e,t){this.set||=(this.was.copy(e.vel),!0),n4.subVectors(e.vel,this.was),this.was.copy(e.vel);let n=0;e.grounded?(this.air>.25&&(this.down=0),this.air=0):(this.air+=t,this.fall=e.vel.y),this.down>=0&&(this.down+=t)>.15&&(this.down=-1,this.thud=e.vel.y-this.fall,this.thud>e4.land&&(n+=Math.ceil((this.thud-e4.land)*e4.loss))),n4.multiplyScalar(1/(t*9.81)),n4.clampLength(0,3);let r=e.fwd.x,i=e.fwd.z,a=Math.hypot(r,i)||1,o=(n4.x*-i+n4.z*r)/a,s=(n4.x*r+n4.z*i)/a,c=s>0?s*e4.seat:s,l=e4.swing;this.vs+=((-o-this.side)*l*l-this.vs*2*e4.damp*l)*t,this.side+=this.vs*t,this.vl+=((-c-this.long)*l*l-this.vl*2*e4.damp*l)*t,this.long+=this.vl*t;let u=Math.hypot(this.side,this.long)-this.bears;return this.over=u>0?this.over+u*t:Math.max(0,this.over-t*.1),this.over>e4.slip&&(this.over=0,n++),n=H(n,0,this.n),this.n-=n,n}},n4=new I,r4=(e,t,n)=>e.reduce((e,r,i)=>{let a=(r.p.x-t)**2+(r.p.z-n)**2;return a<e.d?{d:a,i}:e},{d:1/0,i:0}).i,i4=e=>[...e].reverse().map(e=>({...e,t:e.t.clone().negate(),r:e.r.clone().negate()})),a4=e=>{let t=0;return e.map((n,r)=>({...n,s:r?t+=n.p.distanceTo(e[r-1].p):0}))},o4=(e,t,n=.4)=>{let r=e.p.distanceTo(t.p)*n,i=new Co(e.p,e.p.clone().addScaledVector(e.t,r),t.p.clone().addScaledVector(t.t,-r),t.p),a=Math.round(i.getLength()/3);return Array.from({length:a-1},(t,n)=>{let r=i.getTangentAt((n+1)/a).setY(0).normalize();return{...e,p:i.getPointAt((n+1)/a),t:r,u:new I(0,1,0),r:new I(-r.z,0,r.x),kind:`dirt`}})},s4=[-838,104],c4={from:[390,600],to:[315,470]};function l4(e,t=c4){let n=t=>e.roads.find(e=>e.name===t).frames,r=e.main,i=n(`harbor`),a=n(`farm`),[o,s]=[940,180],[c,l]=s4,u=n(`river`),d=i4(a),f=r4(d,c,l),p=t.via?[...i.slice(r4(i,o,s),r4(i,470,600)),...u.slice(1,r4(u,...t.from))]:i.slice(r4(i,o,s),r4(i,...t.from)),m=d.slice(r4(d,...t.to),f);return{coast:a4([...p,...o4(p.at(-1),m[0]),...m]),county:a4([...r.slice(r4(r,o,s)),...r.slice(1,r4(r,-857,275)),...a.slice(r4(a,-853,250),r4(a,c,l)+1)])}}var u4=class{name=`fish`;phase=`grid`;t=-3;stack=new t4;arrived=!1;record=!1;first=!1;since=99;lost=0;ways;start;goal;fell=0;constructor(e){this.ways=l4(e),this.start=this.ways.coast[2],this.goal=this.ways.county.at(-2)}get left(){return Math.max(0,e4.time-Math.max(0,this.t))}get count(){return this.stack.n}get medal(){return this.arrived?e4.medals.filter(e=>this.count>=e).length:0}step(e,t){this.phase===`run`&&(this.fell+=this.stack.update(e,t))}crashed(){if(this.phase!==`run`)return;let e=Math.ceil(this.stack.n/2);this.stack.n-=e,this.fell+=e}update(e,t,n){let r=[],i=this.t;if(this.phase===`done`)return r;if(this.t+=e,this.since+=e,this.phase===`grid`){if(this.t<0)return Math.ceil(-i)!==Math.ceil(-this.t)&&r.push(`light`),r;this.phase=`run`,this.t=0,r.push(`go`)}this.fell&&(this.lost=this.fell,this.fell=0,this.since=0,r.push(`fell`));let a=this.goal;return n4.subVectors(t.pos,a.p),n&&Math.abs(n4.dot(a.t))<5&&Math.abs(n4.dot(a.r))<9&&(this.arrived=!0),(this.arrived||this.left<=0||!this.count)&&(this.phase=`done`,r.push(`finish`)),r}},d4={mesa:{title:`MESA RUN`,road:`mesa`,noun:`LEAPS`,unit:`M`,seconds:100,medals:[220,300,350],brief:[`ADD UP THE METRES`,`EVERY JUMP HAS ITS OWN SPEED`]},pier:{title:`DOCK DROPS`,road:`pier`,noun:`LEAPS`,unit:`PTS`,seconds:85,medals:[380,480,570],brief:[`LAND ON THE TARGETS`,`NEARER THE MIDDLE PAYS MORE`]},loops:{title:`LOOP THE LOOP`,road:`loops`,noun:`LOOPS`,unit:`PTS`,seconds:90,medals:[200,280,350],brief:[`MATCH THE SPEED AT THE TOP`,`THROUGH BOTH, TURN ROUND, AND BACK`]}},f4=1.5;function p4(e,t,n){let r={pts:0,note:``,full:!1,off:1/0};for(let i of e.targets??[]){let e=t-i.d,a=n-i.lane,o=Math.hypot(e,a),s=o>=i.r?0:o<=1.5?i.pts:Math.round(i.pts*(1-(o-f4)/(i.r-f4)));(s>r.pts||s===r.pts&&o<r.off)&&(r={pts:s,off:o,full:o<=f4,note:o<=1.5?`DEAD CENTRE!`:Math.abs(e)>=Math.abs(a)?`${Math.abs(e).toFixed(1)}M ${e>0?`LONG`:`SHORT`}`:`${Math.abs(a).toFixed(1)}M ${a>0?`RIGHT`:`LEFT`}`})}return r}function m4(e,t){let n=t-e,r=Math.abs(n),i=r<=2;return{pts:i?100:Math.max(0,Math.round(100*(1-(r-2)/13))),full:i,note:i?`SPOT ON!`:`${Math.round(r)} TOO ${n>0?`FAST`:`SLOW`}`}}var h4=class{spec;name;jumps;line;phase=`grid`;t=-3;left;marks;last=null;spot=null;record=!1;air=null;held=null;ride=null;i=0;fold;was=new Map;end=0;out=[];constructor(e,t){this.fold=t.loops.fold,this.name=e,this.spec=d4[e],this.jumps=t[this.spec.road].jumps,this.line=t[this.spec.road].line,this.left=this.spec.seconds,this.marks=Array(1+Math.max(...this.jumps.map(e=>e.slot))).fill(null)}get total(){return Math.round(this.marks.reduce((e,t)=>e+(t??0),0)*10)/10}get medal(){return this.spec.medals.filter(e=>this.total>=e).length}get slot(){let e=this.marks.indexOf(null);return e<0?this.marks.length:e}ahead(e){let t=this.jumps.filter(e=>e.slot===this.slot),n=t.find(e=>e.alt);if(n){let{a:t,side:r}=this.at(n,e);if(t>-110&&t<60&&Math.abs(r)<14)return n}return t.find(e=>!e.alt)??null}get turn(){return this.spec.road===`loops`&&this.slot===2&&!this.pending&&this.i<this.fold}side(e,t){return this.spec.road===`loops`&&this.slot===2&&!this.pending&&this.line[e].t.dot(t.fwd)<-.2?e<this.fold?2*this.fold-e:Math.max(this.jumps[1].at[1],Math.min(this.fold-1,2*this.fold-e)):e}get pending(){return!!this.air||!!this.held||!!this.ride}at(e,t){let n=t.x-e.lip.x,r=t.z-e.lip.z;return{a:n*e.t.x+r*e.t.z,side:r*e.t.x-n*e.t.z}}step(e,t){if(this.phase===`run`){if(this.spec.road===`loops`)return this.loops(e,t);if(this.held){if((this.held.t+=t)>.35){let e=this.held;this.held=null,e.jets&&!e.k.targets?this.miss(e.k.slot,`THRUSTERS FIRED`):this.judge(e.k,e.dist,e.side,e.kph)}}else if(this.air){e.jets.on&&(this.air.jets=!0);let{k:t,kph:n,jets:r}=this.air,{a:i,side:a}=this.at(t,e.pos),o=this.at(t,t.far).a;if(e.grounded===0||i<o-1.5)return;this.air=null,e.up.y>.6?this.held={k:t,t:0,dist:i,side:a,kph:n,jets:r}:this.miss(t.slot)}else for(let t of this.jumps){let{a:n,side:r}=this.at(t,e.pos),i=this.was.get(t)??0;if(this.was.set(t,n),!(this.marks[t.slot]!==null||Math.abs(r)>25)){if(i<0&&i>-4&&n>=0&&Math.abs(r)<(t.targets?10:8)){this.air={k:t,kph:e.speed*3.6,jets:!1};return}n>60&&n<90&&i>0&&this.miss(t.slot)}}}}loops(e,t){let n=this.ride,r=e=>this.marks[e.slot]===null;if(n){if(!n.over&&e.up.y<-.6&&e.vel.y<=0){n.over=!0;let t=e.speed*3.6,r=m4(n.k.top,t);r.pts?this.mark(n.k.slot,r.pts,t,r.note,r.full):this.miss(n.k.slot,`${r.note}  ${Math.round(t)} KPH`)}n.off=e.onLoop||e.grounded<3||e.up.y<.8?0:n.off+t,n.off<.12||(this.ride=null,n.over||(this.miss(n.k.slot,`NEVER GOT OVER`),this.fell=!0))}else{let t=e.onLoop&&this.jumps.find(t=>r(t)&&t.lip.distanceTo(e.pos)<13&&t.t.dot(e.fwd)>.5);if(t)this.ride={k:t,over:!1,off:0};else for(let e of this.jumps)r(e)&&this.i>e.at[1]+6&&this.miss(e.slot,`WENT ROUND IT`)}}fell=!1;judge(e,t,n,r){if(this.spot={a:t,side:n},!e.targets)return this.mark(e.slot,t,r);let i=p4(e,t,n);i.pts?this.mark(e.slot,i.pts,r,i.note,i.full):(this.last={dist:0,kph:Math.round(r),slot:e.slot},this.miss(e.slot,i.note))}mark(e,t,n,r,i){t=Math.round(t*10)/10,this.skip(e),this.marks[e]=t,this.last={dist:t,kph:Math.round(n),slot:e},this.out.push({e:`leap`,dist:t,kph:n,slot:e,total:this.total,note:r,full:i})}miss(e,t){this.skip(e),this.marks[e]=0,this.out.push({e:`miss`,slot:e,note:t})}skip(e){for(let t=0;t<e;t++)this.marks[t]??=0}crashed(){let e=(this.air??this.held??this.ride)?.k;this.air=this.held=this.ride=null,e&&this.phase===`run`&&this.miss(e.slot,e.top?`FELL OFF`:void 0)}back(e){let t=this.line,n=this.slot,r=this.jumps.filter(e=>e.at&&e.slot<n).at(-1);if(this.spec.road===`loops`){let i=this.jumps[n]?.at;return Math.max(r?r.at[1]+3:2,Math.min(e,i?i[0]-22:t.length-2))}let i=this.jumps.filter(e=>e.slot<n&&!e.alt).at(-1),a=this.jumps.find(e=>e.slot===n&&!e.alt),o=e=>t.reduce((n,r,i)=>r.p.distanceToSquared(e)<t[n].p.distanceToSquared(e)?i:n,0),s=i?o(i.far)+8:2,c=a?o(a.lip)-34:t.length-2;return Math.max(s,Math.min(e,c))}update(e,t){let n=this.t;if(this.t+=e,this.phase===`grid`)this.t<0?Math.ceil(-n)!==Math.ceil(-this.t)&&this.out.push({e:`light`}):(this.phase=`run`,this.out.push({e:`go`}));else if(this.phase===`run`&&t){this.left=Math.max(0,this.left-e);let t=this.slot===this.marks.length;t&&(this.end+=e),(t&&this.end>1.2||this.left===0&&!this.pending)&&(this.phase=`done`,this.out.push({e:`done`}))}return this.out.splice(0)}get clock(){return H(this.left/this.spec.seconds,0,1)}},g4={x:-690,z:8},_4={x:-84,z:-336},v4={x0:-620,x1:-470,z0:92,z1:160},y4=[[-720,165,0],[-130,265,Math.PI/2],[130,220,0],[10,-195,.3],[-440,-265,0],[30,690,0],[800,560,0]],b4=e=>Math.atan2(-e.t.z,e.t.x),G=e=>new B(e);function K(e,t,n,r=0,i=0,a=0,o=1,s=1,c=1){return new vt().compose(new I(e,t,n),new we().setFromEuler(new en(a,r,i,`YXZ`)),new I(o,s,c))}var x4=new _o(1,1,1),S4=(e,t,n,r=8)=>new vo(e,t,n,r);function C4(e){let t=new T1(e),n=new T1,r=x1.wall,i=Ch(11),a=[],o=(e,n,r,i,a,o,s,c=-1,l=0)=>t.geo(x4,K(e,n,r,l,0,0,i,a,o),G(s),c),s=(e,n,r,i,a=t)=>{let o=n.clone().sub(e),s=new vt().compose(e.clone().add(n).multiplyScalar(.5),new we().setFromUnitVectors(new I(1,0,0),o.clone().normalize()),new I(o.length(),r,r));a.geo(x4,s,G(i))},c=(t,n,r,i)=>e.addObstacle({x:t,z:n,r,h:i,kind:`post`}),l=(e,n,r,i,a,o,s=8,c=-1)=>t.geo(new yo(i,a,s),K(e,n,r),G(o),c),u=(e,n,r,i,a,o,s=6,c=-1)=>t.geo(S4(i,i,a,s),K(e,n+a/2,r),G(o),c),d=(n,i,a,c,l,u,d)=>{let f=e.height(n,i),p=a/2,m=l/2;o(n,f+c/2,i,a,c,l,u,r);let h=[[-p-.6,c-.4],[-p*.62,c+3],[0,c+4.6],[p*.62,c+3],[p+.6,c-.4]],g=(e,t)=>new I(n+h[e][0],f+h[e][1],t);for(let e=0;e<4;e++)t.quad(g(e,i-m-.6),g(e,i+m+.6),g(e+1,i+m+.6),g(e+1,i-m-.6),G(e%2?d:d+657930),r);for(let e of[-1,1])for(let n=1;n<4;n++)t.tri(g(0,i+e*m),g(n,i+e*m),g(n+1,i+e*m),G(u),r);for(let e of[-1,1]){let t=i+e*(m+.06),r=2.6,a=4.4;o(n,f+a/2,t,r*2,a,.08,7282458);for(let i of[-2.6,0,r])o(n+i,f+a/2,t+e*.06,.28,a,.1,0xf2ede2);for(let r of[.1,a])o(n,f+r,t+e*.06,5.48,.28,.1,0xf2ede2);for(let i of[-1,1])for(let o of[-1,1])s(new I(n+i*.1,f+(o>0?.2:a),t+e*.08),new I(n+i*r,f+(o>0?a:.2),t+e*.08),.2,0xf2ede2);o(n,f+c+1.2,t,2,1.8,.1,0xf2ede2)}for(let e of[-1,1])for(let t of[-1,1])o(n+e*p,f+c/2,i+t*m,.4,c,.4,0xf2ede2)};d(g4.x,g4.z,14,6.5,20,0xb3261e,5519404),d(-300,95,12,5.5,18,0xc9bfa8,8010540),d(-420,-140,12,5.5,16,0xa8322a,4869976);for(let[n,i,a]of[[-672,2,15],[-667,10,12],[-318,90,13]]){let o=e.height(n,i);u(n,o,i,2.6,a,0xb9c2c9,10,r),l(n,o+a+1,i,2.8,2,9062970,10);for(let e=3;e<a;e+=3)t.geo(S4(2.68,2.68,.25,10),K(n,o+e,i),G(8358548))}{let i=-640,a=e.height(i,8);o(i,a+2.6,8,11,5.2,8,0xeee6d2,r);let s=(e,t,n)=>new I(i+e*6,a+n,8+t);for(let e of[-1,1]){t.quad(s(-1,e*4.6,4.9),s(1,e*4.6,4.9),s(1,0,8.4),s(-1,0,8.4),G(e>0?4153210:4877191),r),t.tri(s(e*.92,-4,5.2),s(e*.92,4,5.2),s(e*.92,0,8.3),G(0xeee6d2));for(let t of[-3.4,3.4])n.geo(x4,K(i+t,a+3,8+e*4.03,0,0,0,1.6,1.6,.1),G(0xffd890));o(i,a+1.2,8+e*4.03,1.3,2.4,.1,8010540)}o(-637,a+8,9,1,3,1,0x9a4a38)}let f=new I(-430,e.height(-430,6),6);t.geo(S4(1.7,3.1,15,8),K(f.x,f.y+7.5,f.z),G(0xe8e2d2),r),l(f.x,f.y+16.3,f.z,2.2,2.6,8010540),t.geo(S4(.3,.3,2.4,6),K(f.x,f.y+14.4,f.z-2,0,0,Math.PI/2),G(5519404));{let i=e.course.roads.find(e=>e.name===`farm`).frames.reduce((e,t)=>Math.hypot(t.p.x-205,t.p.z-110)<Math.hypot(e.p.x-205,e.p.z-110)?t:e),o=b4(i),s=K(i.p.x,i.p.y,i.p.z,o),c=(e,t,n)=>new I(e,t,n).applyMatrix4(s),l=(e,n,r,i,a,o,c,l=-1)=>t.geo(x4,new vt().multiplyMatrices(s,K(e,n,r,0,0,0,i,a,o)),G(c),l);for(let e of[-1,1]){l(0,3.5,e*9.2,30,8,.6,0xa8281e,r);for(let t=-15;t<=15;t+=7.5)l(t,3.5,e*8.7,.5,8,.5,0xf2ede2);for(let[n,i,a,o,s]of[[10.2,7,6,11.4,5913646],[6,11.4,0,13.4,6965304]])t.quad(c(-16,i,e*n),c(16,i,e*n),c(16,o,e*a),c(-16,o,e*a),G(s),r);let n=e*15;t.quad(c(n,7.5,-9.2),c(n,7.5,9.2),c(n,11.4,6),c(n,11.4,-6),G(0xa8281e)),t.tri(c(n,11.4,-6),c(n,11.4,6),c(n,13.4,0),G(0xa8281e)),l(n,7.5,0,.7,.5,18.4,0xf2ede2),l(n+e*.2,10,0,.3,2,2.4,0xf2ede2)}for(let e=-10;e<=10;e+=10)l(e,7.4,0,.4,.5,18,8017464),n.geo(x4,new vt().multiplyMatrices(s,K(e,6.9,0,0,0,0,.5,.4,.5)),G(0xffe0a0));a.push([i.p.x,i.p.z,30])}let p=e.course.roads.find(e=>e.name===`harbor`).frames,m=e.course.roads.find(e=>e.name===`quarry`).frames,h=e=>{let t=e.findIndex(e=>e.gap),n=e.findLastIndex(e=>e.gap);return[e[t-1],e[n+1]]};h(p).forEach((e,i)=>{let a=i?1:-1,l=(t,n,r)=>e.p.clone().addScaledVector(e.t,t*a).add(new I(0,n,r));for(let e of[-1,1]){let i=l(9,15,e*7.6);t.geo(S4(.8,1.4,i.y+14,6),K(i.x,(i.y-14)/2,i.z),G(4882310),r),c(i.x,i.z,1.2,40),s(i,l(0,.4,e*6),.25,0xd9dde2),s(i,l(36,-4,e*6),.25,0xd9dde2),n.geo(x4,K(i.x,i.y+.6,i.z,0,0,0,1,1,1),G(16724e3))}s(l(9,14,-7.6),l(9,14,7.6),1,4882310),o(e.p.x+(i?-.1:.1)*0,e.p.y-.3,e.p.z,.2,.5,12,0xe8b52b)});let g=p.filter(e=>e.kind===`loop`);for(let[t,n]of dg.map((e,t)=>[t,e.z]))for(let r of[20,30,42,52]){let i=g[t*72+r],a=(r<36?1:-1)>0?n+6.6:n-17.8,o=e.height(i.p.x,a)-1;u(i.p.x,o,a,.45,i.p.y-o,t?3829952:0xc03a50),c(i.p.x,a,.7,i.p.y),s(new I(i.p.x,i.p.y-.4,a),i.p.clone().addScaledVector(i.u,-.7),.35,0xd0d4d8)}g.forEach((e,t)=>{if(t%4==0)for(let r of[-1,1]){let i=e.p.clone().addScaledVector(e.r,r*(e.hw+.25));n.geo(x4,K(i.x,i.y,i.z,0,0,0,.4,.4,.4),G(t%8?0xffe040:0xff50a0))}});let _=new I(262,e.height(262,690)+30,690);for(let e of[-1,1])for(let t of[-1,1])s(_.clone().add(new I(0,0,e*3.4)),new I(_.x+t*12,_.y-31,_.z+e*5),.8,0xe8e8ee);a.push([262,690,34]);for(let[i,o,s,c,l]of[[60,640,12,0xd83a3a,0xf4efe2],[110,660,9,3829952,0xf4efe2],[180,665,11,0xe8a020,0xc03a50],[10,530,9,9063088,0xf4efe2],[240,545,8,3119722,0xf4efe2],[120,535,8,0xd83a3a,0xffe060]]){let d=e.height(i,o),f=(e,t,n)=>new I(i+Math.cos(e*Math.PI/6)*t,d+n,o+Math.sin(e*Math.PI/6)*t);for(let e=0;e<12;e++){let i=G(e%2?c:l);t.quad(f(e,s,-1),f(e,s,4),f(e+1,s,4),f(e+1,s,-1),i,r),t.tri(f(e,s+.8,3.8),f(e,0,4+s*.75),f(e+1,s+.8,3.8),i,r),n.geo(x4,K(f(e,s+.9,0).x,d+3.9,f(e,s+.9,0).z,0,0,0,.4,.4,.4),G(0xffe890))}u(i,d+4+s*.75,o,.12,3,0xffffff),a.push([i,o,s+6])}{let i=sg.y-.8,a=-648,s=-632,c=-604,l=Array.from({length:18},(e,t)=>112+t*20);l.slice(0,-1).forEach((e,n)=>{let u=l[n+1],d=G(n%2?0xb4b0a4:0xa8a498),f=n>=6&&n<=9?G(n%2?0x9fd0ea:0xc4e4f4):d;t.quad(new I(e,i,s),new I(e,-12,c),new I(u,-12,c),new I(u,i,s),f,r),t.quad(new I(e,-12,a),new I(e,i,a),new I(u,i,a),new I(u,-12,a),d,r),f===d&&o(e,16,-620,1.4,38,1.6,9999498)});for(let e of[212,352]){o(e,30,-655,12,22,10,0xc4c0b2,r),o(e,42,-655,14,1.4,12,5930890);for(let t of[-3,0,3])n.geo(x4,K(e+t,37.5,-649.9,0,0,0,1.6,2,.1),G(0xffe0a0))}let u=-585;o(355,e.height(355,u)+5,u,22,12,12,0xc4c0b2,r)}h(m).forEach((e,t)=>{for(let n of[-1,1])o(e.p.x+(t?1:-1),e.p.y+1,e.p.z+n*6.4,.4,2,.4,0xf0c020)});for(let[n,i,a]of[[-520,-800,.4],[-350,-790,2.2],[-590,-720,1.2]]){let o=K(n,e.height(n,i),i,a),s=(e,n,r,i,a,s,c,l=-1)=>t.geo(x4,new vt().multiplyMatrices(o,K(e,n,r,0,0,0,i,a,s)),G(c),l);s(0,2.6,0,9,1.4,4,3159098,r),s(-1,4.8,0,7,3,5,0xe8b020,r),s(3.6,4.4,-1,2,2.4,2.4,0xf0c840),s(2.6,6.4,0,3,.4,5,0xe8b020);for(let e of[-3,3])for(let n of[-1,1])t.geo(new vo(1.6,1.6,1.2,9),new vt().multiplyMatrices(o,K(e,1.6,n*2.4,0,0,0)).multiply(new vt().makeRotationX(Math.PI/2)),G(1842722))}{let t=-470,n=-745,i=e.height(t,n);o(t,i+7,n,14,16,10,0x9a9e9a,r),o(t,i+16,n,16,2,12,0xb05030),s(new I(-464,i+12,n),new I(-400,e.height(-400,n)+2,-769),1.8,6975608),l(-394,e.height(-394,-771)+4,-771,13,10,0xe0a468,8,r),l(-600,e.height(-600,-840)+4,-840,15,11,0xc8703c,7,r)}for(let n=0;n<90;n++){let a=-760+i()*560,o=-1040+i()*400,s=.8+i()*3.2;e.distToRoad(a,o)<17||e.distToRoad(a,o)>60||t.geo(new wo(s,0),K(a,e.height(a,o)+s*.25,o,i()*6,i(),0,1,.75,1),G([0xb55c30,0xd98c50,0x9c4a2a][n%3]),r)}let v=[9067082,5923952,0xb0a48c,4610672,0x9a8f86,6967130,4082264,0xc0b8a8],y=[0xffe29a,0xffd070,0xfff0c8,0x9ad8ff];for(let t=606;t<=1010;t+=42)for(let a=-140;a<=570;a+=42){let s=t+(i()-.5)*6,c=a+(i()-.5)*6,l=22+i()*10,d=22+i()*10;if(e.distToRoad(s,c)<29||y4.some(([e,t])=>Math.hypot(s-e,c-t)<40))continue;let f=Math.exp(-(((s-800)/130)**2)-((c-130)/190)**2),p=Math.round((9+i()*12+f*(30+i()*62))/3.6)*3.6,m=Math.min(...[-1,1].flatMap(t=>[-1,1].map(n=>e.height(s+t*l/2,c+n*d/2)))),h=v[Math.floor(i()*8)];o(s,m+p/2-1,c,l,p+2,d,h,r),o(s,m+p+.4,c,l+1,.8,d+1,3817544),i()<.5&&o(s+4,m+p+2.5,c-3,6,4,6,8028296),p>60&&(u(s,m+p,c,.3,14,0xd0d4d8),n.geo(x4,K(s,m+p+14,c,0,0,0,1,1,1),G(16724e3))),p<26&&i()<.5&&n.geo(x4,K(s,m+p+3,c,0,0,0,l*.7,3.4,d*.7+.5),G([0xff3a80,3203327,0xffb020,6356848][Math.floor(i()*4)]));for(let e=3;e<p-2;e+=3.6)for(let[t,r,a]of[[0,1,l],[0,-1,l],[1,0,d],[-1,0,d]])for(let o=-a/2+3;o<a/2-2;o+=5.2)i()<.42&&n.geo(x4,K(s+(t?t*(l/2+.04):o),m+e,c+(r?r*(d/2+.04):o),0,0,0,t?.08:2.8,1.8,r?.08:2.8),G(y[Math.floor(i()*4)]))}for(let t of e.course.roads)(t.name===`main`||t.name===`harbor`)&&t.frames.forEach((r,i)=>{if(i%11||r.kind===`loop`||r.kind===`ramp`||l0(r.p.x,r.p.z)!==`city`||t.name===`harbor`&&r.p.z<330)return;let a=i/11%2?1:-1,o=r.p.clone().addScaledVector(r.r,a*8.2);e.distToRoad(o.x,o.z)<4||(u(o.x,o.y-1,o.z,.12,9,5265504,5),s(new I(o.x,o.y+7.9,o.z),new I(o.x-r.r.x*a*3,o.y+8.2,o.z-r.r.z*a*3),.14,5265504),n.geo(x4,K(o.x-r.r.x*a*3,o.y+8.05,o.z-r.r.z*a*3,0,0,0,1,.2,1),G(0xffe8b0)))});for(let t=0;t<46;t++){let n=640+t%23*13,a=632+Math.floor(t/23)*9,s=1+Math.floor(i()*3),c=e.height(n,a),l=Math.abs(n-905)<15;for(let e=0;e<s;e++){let t=[0xc0452e,3107496,0xe0a030,4164186,9080726][Math.floor(i()*5)];l||o(n,c+1.3+e*2.6,a,11.5,2.5,2.6,t,r)}}for(let e of[690,810]){for(let t of[-7,7])for(let n of[-6,6])o(e+t,16,648+n,1.2,30,1.2,0xd04a30,r);o(e,30,648,16,2,14,0xd04a30),o(e,33,662,3,2.4,70,0xe06a40),o(e,40,648,1.4,14,1.4,0xd04a30),s(new I(e,47,648),new I(e,34,694),.4,0xd0d4d8),n.geo(x4,K(e,47.5,648,0,0,0,1,1,1),G(16724e3))}t.quad(new I(684,5,714),new I(808,5,714),new I(808,5,736),new I(684,5,736),G(8010288));for(let e of[-1,1])t.quad(new I(684,6,725+e*11),new I(688,-8,725+e*9),new I(808,-8,725+e*9),new I(808,6,725+e*11),G(2310238)),t.tri(new I(808,6,725+e*11),new I(808,-8,725+e*9),new I(828,8,725),G(2310238));t.quad(new I(684,6,714),new I(684,6,736),new I(688,-8,734),new I(688,-8,716),G(1848400)),o(698,12,725,14,14,18,0xe8e4da),o(698,22,725,5,7,5,0xc0452e);for(let e=0;e<6;e++)n.geo(x4,K(705.1,15,717.5+e*3,0,0,0,.1,1.4,1.8),G(0xffe29a));for(let e=0;e<14;e++)o(716+Math.floor(e/2)*13,8.5,725+(e%2?5:-5),12,6,8,[0xc0452e,3107496,0xe0a030,4164186][Math.floor(i()*4)]);{let i=e.height(372,668);for(let e=0;e<4;e++)t.geo(S4(2.6-e*.35-.35,2.6-e*.35,5.5,8),K(372,i+2.7+e*5.5,668),G(e%2?0xc0302a:0xf0ece2),r);n.geo(S4(1.3,1.3,2.4,8),K(372,i+23.2,668),G(0xfff0b0)),l(372,i+25.6,668,1.9,2.2,0xc0302a)}{let n=Ch(77),i=[0xb8482c,0xd8a070,0xa03c26,0xe6bc8c];for(let t of e.course.mesa.jumps){let e=new I(-t.t.z,0,t.t.x);for(let[n,r]of[[t.lip,0xf0c020],[t.far,0xf4f0e8]])for(let i of[-1,1]){let a=n.clone().addScaledVector(e,i*6.5);o(a.x,a.y+.6,a.z,.5,2.6,.5,r),n===t.lip&&(u(a.x,a.y,a.z,.09,7,0xf4f0e8,5),o(a.x-t.t.x*.9,a.y+6.3,a.z-t.t.z*.9,t.t.x?1.8:.08,1.1,t.t.z?1.8:.08,0xe02818))}}let a=(n,a,o)=>{let s=e.height(n,a)-1;for(let e=0;e<5;e++){let c=o/5,l=[2.6,1.9,1.5,1.7,2.7][e]*(o/18);t.geo(S4(l*.92,l,c,7),K(n,s+c/2,a,e),G(i[e%4]),r),s+=c}};for(let t=0,r=0;t<900&&r<64;t++){let t=-1275+n()*350,i=-1290+n()*1950,o=9+n()*15,s=e.distToRoad(t,i);!u0(t,i)||s<19||s>75||e.course.mesa.jumps.some(e=>Math.hypot(t-e.x,i-e.z)<34)||(a(t,i,o),r++)}for(let a=0;a<130;a++){let o=-1280+n()*360,s=-1290+n()*1950,c=.7+n()*2.4,l=e.distToRoad(o,s);!u0(o,s)||l<14||l>70||t.geo(new wo(c,0),K(o,e.height(o,s)+c*.2,s,n()*6,n(),0,1,.75,1),G(i[a%3]),r)}{let n=e.course.mesa.line.find(e=>e.p.x<-1249&&e.p.z>-662);for(let e=0;e<9;e++){let a=e/8*Math.PI,o=Math.cos(a)*15,s=Math.sin(a)*15;t.geo(new wo(4.6-Math.sin(a)*1.2,0),K(n.p.x+o,n.p.y+s-.5,n.p.z,e,e,0,1,1,1.3),G(i[e%3]),r)}}{let t=-960,n=-1105,i=e.height(t,n);for(let[i,a,s]of[[0,0,0xf4f0e8],[0,12,0xe0a030],[4,-13,3107496]])o(t+i,e.height(t+i,n+a)+1.9,n+a,3,2.8,8,s,r),o(t+i-1.6,e.height(t+i,n+a)+2.3,n+a,.1,.9,5,2635848);u(-948,i,n,.12,12,0xf4f0e8,5),o(-948,i+11,-1103.4,.08,1.8,3,0xe02818)}}for(let[n,i]of[[-930,-330],[-950,-200],[-945,-60],[900,-560],[960,-480]]){let a=e.height(n,i);t.geo(S4(.7,1.4,34,7),K(n,a+16,i),G(0xf0f2f4),r),o(n,a+33.5,i,4,1.8,1.8,0xe0e4e8);for(let e=0;e<3;e++){let t=e*2.094+n;s(new I(n+2.4,a+33.5,i),new I(n+2.4,a+33.5+Math.cos(t)*17,i+Math.sin(t)*17),.8,0xf0f2f4)}}for(let[i,s]of[[-660,670],[-690,690],[-880,640],[-450,640],[-900,520]]){let c=e.height(i,s);if(e.distToRoad(i,s)<20)continue;o(i,c+1.6,s,9,5,7,8016434,r);let l=(e,t,n)=>new I(i+e,c+t,s+n);for(let e of[-1,1])t.quad(l(-5.5,3.6,e*4.4),l(5.5,3.6,e*4.4),l(5.5,8,0),l(-5.5,8,0),G(3824200),r),t.tri(l(e*4.5,4,-3.5),l(e*4.5,4,3.5),l(e*4.5,7.6,0),G(8016434));n.geo(x4,K(i,c+2.6,s+3.55,0,0,0,2,1.6,.1),G(0xffd070)),a.push([i,s,12])}for(let t of e.course.roads)t.frames.forEach((t,n)=>{if(t.kind!==`deck`||n%9||Math.abs(t.p.z-sg.z)<3)return;let r=e.height(t.p.x,t.p.z);if(!(t.p.y-r<4||e.course.roads.some(e=>e.frames.some(e=>e.p.y<t.p.y-4&&Math.hypot(e.p.x-t.p.x,e.p.z-t.p.z)<15))))for(let n of[-1,1]){let i=t.p.clone().addScaledVector(t.r,n*3.6),a=Math.min(r,e.height(i.x,i.z))-2;u(i.x,a,i.z,.9,t.p.y-1-a,0xa8aeb4,7),c(i.x,i.z,1,t.p.y-2-r)}});let b=(e,t)=>{let n=b4(e),r=e.p.y;for(let i of[-1,1]){let a=e.p.clone().addScaledVector(e.r,i*8.4);o(a.x,r+3,a.z,.5,9,.5,t,-1,n),c(a.x,a.z,.5,9)}o(e.p.x,r+7.2,e.p.z,.6,.6,17.3,t,-1,n)};for(let t of Object.values(e.course.routes))b(t[0],0xd2392e);for(let t of[...e.course.forks,...e.course.side])b(t.f,2911045);b(e.course.mesa.line[8],0xd2392e),b(e.course.pier.line[8],0xd2392e),b(e.course.loops.line.find(e=>e.p.x<228),0xd2392e);for(let n of e.course.pier.jumps){let r=new I(-n.t.z,0,n.t.x),i=e.course.pier.line,a=(e,t,i)=>new I(n.lip.x+n.t.x*e+r.x*t,i,n.lip.z+n.t.z*e+r.z*t),o=n.far.clone().sub(n.lip).dot(n.t);t.quad(a(0,-9,n.lip.y-.9),a(0,9,n.lip.y-.9),a(o,9,n.far.y),a(o,-9,n.far.y),G(8620431),x1.road),t.quad(a(0,-9,n.lip.y),a(0,9,n.lip.y),a(0,9,n.lip.y-1),a(0,-9,n.lip.y-1),G(0xf0c020));let c=e=>{let t=a(e,0,0),r=0,o=1/0;i.forEach((e,n)=>{let i=(e.p.x-t.x)**2+(e.p.z-t.z)**2;i<o&&(o=i,r=n)});let s=i[r],c=(t.x-s.p.x)*n.t.x+(t.z-s.p.z)*n.t.z,l=i[r+(c<0?-1:1)],u=Math.abs((l.p.x-s.p.x)*n.t.x+(l.p.z-s.p.z)*n.t.z);return s.p.y+(l.p.y-s.p.y)*(Math.abs(c)/u)};for(let e of n.targets){let r=e.pts>100?[[e.r,1580068],[e.r*.68,0xffd020],[e.r*.36,1580068],[f4,0xffd020]]:[[e.r,0xe03020],[e.r*.72,0xf4f0e8],[e.r*.44,0xe03020],[f4,0xf4f0e8]];r.forEach(([n,r],i)=>{let o=.05+i*.02;for(let i=0;i<40;i++)for(let s=0;s<4;s++){let l=(t,r)=>{let i=n*r/4,s=H(e.lane+Math.sin(t/40*6.2832)*i,-8.8,8.8),l=e.d+Math.cos(t/40*6.2832)*i;return a(l,s,c(l)+o)};t.quad(l(i,s),l(i+1,s),l(i+1,s+1),l(i,s+1),G(r))}});let i=n.lip.y+9.5,o=a(e.d,e.lane,i),l=Math.atan2(-n.t.z,n.t.x);r.forEach(([n,r],i)=>t.geo(S4(n/e.r*3,n/e.r*3,.2+i*.12,20),new vt().makeRotationY(l).multiply(new vt().makeRotationZ(Math.PI/2)).setPosition(o),G(r)));let d=a(e.d,-10.4,i+3),f=a(e.d,10.4,i+3.6);s(d,f,.35,0xd8dce0);for(let e of[d,f])u(e.x,-12,e.z,.35,e.y- -6+6,0xd8dce0,6);s(new I(o.x,i+3.6,o.z),o,.12,0xd8dce0)}}for(let n of hy(e.course)){let{f:e,side:r}=n,i=(t,n,i=0)=>{let a=e.p.clone().addScaledVector(e.t,t).addScaledVector(e.r,n*r);return a.y+=i,a},a=-.03,o=my.half,s=my.near-.6,c=my.far,l=(e,n,r,o,s,c)=>t.quad(i(e,r,s),i(e,o,s),i(n,o,s),i(n,r,s),G(c),s>a?-1:x1.road);l(-o,o,s,c,a,4870748);for(let e of[-1,1])t.quad(i(e*o,s,a),i(e*o,c,a),i(e*(o+6),c+1,-.9),i(e*(o+6),s,-.35),G(4870748),x1.road);t.quad(i(-o,c,a),i(o,c,a),i(o+6,c+4,-1.2),i(-o-6,c+4,-1.2),G(0x9a5a2c),x1.soft);for(let[e,t,n,r]of[[-o+.3,o-.3,c-.5,c-.2],[-o+.3,o-.3,s+.7,s+1],[-o+.3,-o+.6,s+.7,c-.2],[o-.6,o-.3,s+.7,c-.2]])l(e,t,n,r,-.0049999999999999975,0xffd020)}{let{x:i,z:o}=_4,s=e.height(i,o);t.geo(S4(17,18,1.2,14),K(i,s-.2,o),G(3096442),x1.road),t.geo(S4(1.4,2.6,22,6),K(i,s+11,o),G(0x9fd84a),r),l(i,s+24,o,3,5,0xc8f27a,6);for(let e=0;e<6;e++)t.geo(S4(.2,1,3,4),K(i+Math.cos(e*1.047)*15,s+2,o+Math.sin(e*1.047)*15),G(0x9fd84a)),n.geo(x4,K(i+Math.cos(e*1.047)*15,s+3.7,o+Math.sin(e*1.047)*15,0,0,0,.6,.6,.6),G(0xc8ff80));a.push([i,o,28])}for(let[n,i,o]of y4){let s=e.height(n,i)-.15,c=Math.cos(o),l=Math.sin(o),u=(e,t,r)=>new I(n+e*c+r*l,s+t,i-e*l+r*c);a.push([n,i,28]),t.quad(u(-7,0,-2.6),u(-7,0,2.6),u(0,.75,2.6),u(0,.75,-2.6),G(0xd98a2b),x1.road),t.quad(u(0,.75,-2.6),u(0,.75,2.6),u(6,2,2.6),u(6,2,-2.6),G(0xe8a040),x1.road),t.quad(u(6,2,-2.6),u(6,2,2.6),u(6,-.5,2.6),u(6,-.5,-2.6),G(9067051),r);for(let e of[-2.6,2.6])t.quad(u(-7,0,e),u(0,.75,e),u(6,2,e),u(6,-.5,e),G(9067051),r)}let x=[],S=[],C=v4;a.push([g4.x+25,g4.z,50],[-300,95,24],[-420,-140,20],[f.x,f.z,12],[355,-585,22]);let w={heights:e.heights,roadDist:e.roadDist};Object.assign(e,e.before);let T=(t,n,r)=>e.distToRoad(t,n)>r&&!p0.some(e=>t>e.x0-4&&t<e.x1+4&&n>e.z0-4&&n<e.z1+4)&&!(t>C.x0-10&&t<C.x1+10&&n>C.z0-10&&n<C.z1+10)&&!a.some(([e,r,i])=>Math.hypot(t-e,n-r)<i)&&!(Math.abs(t-og.x)<og.hx+6&&Math.abs(n-og.z)<og.hz+8),E=new I,D={pines:-.6,hills:.05,farm:.12,fair:.3,pit:.3,city:9};for(let t=0;t<26e3&&x.length<3200;t++){let t=-1240+i()*2420,n=-1320+i()*2420,r=l0(t,n);if(Eh(t/110+7,n/110)<D[r]||!T(t,n,r===`pines`?19:24))continue;let a=.75+i()*.8,o=e.height(t,n,E);o>95||o<1||E.y<.86||r===`pit`&&o<38||x.push({x:t,y:o,z:n,s:a,yaw:i()*6.28,kind:r===`pines`||r!==`fair`&&Eh(t/200,n/200+3)<0?0:1,tint:i()})}for(let t=0,n=0;t<9e3&&n<1100;t++){let t=-1080+i()*960,r=400+i()*520,a=e.height(t,r,E),o=e.distToRoad(t,r);if(l0(t,r)!==`pines`||o>70||E.y<.8||!T(t,r,17))continue;let s=.9+i()*.9;x.push({x:t,y:a,z:r,s,yaw:i()*6.28,kind:0,tint:i()}),n++}for(let t=0;t<5e4&&S.length<11e3;t++){let t=-1050+i()*2e3,n=-700+i()*1550,r=l0(t,n);if(r===`city`||r===`pit`||!T(t,n,13))continue;let a=e.height(t,n);e.distToRoad(t,n)>60&&i()<.75||a<1||S.push({x:t,y:a,z:n,s:.6+i()*.9,c:i()})}Object.assign(e,w);let ee=(t,n)=>!d0(t.x,t.z)&&e.distToRoad(t.x,t.z)>n,te=x.filter(e=>ee(e,16)),O=S.filter(e=>ee(e,12));for(let t of[...te,...O])t.y=e.height(t.x,t.z);for(let t of te)e.addObstacle({x:t.x,z:t.z,r:.45*t.s,h:6,kind:`tree`});return{geo:t.tiles(),lights:n.tiles(),spin:{ferris:_,mill:f},trees:te,tufts:O}}var w4={x0:-616,x1:-594,z0:114,z1:138,gate:[119,133]},T4=[-540,146],E4=[-486,106],e3={cows:8,near:5,time:75,medals:[4,6,8],start:{x:-582,z:104}},t3=5,n3=8.5,r3=e=>e-Math.round(e/6.2832)*6.2832,i3=class{name=`herd`;phase=`grid`;t=-3;beasts;record=!1;first=!1;scatters=0;rand;was;constructor(e,t=1){this.rand=Ch(t*977+5),this.was=e.map(e=>({cow:e,at:{...e}}));let n=e.slice(0,e3.cows);for(let t of e.slice(e3.cows))t.x=v4.x1+30+this.rand()*30,t.z=v4.z0+20+this.rand()*40,t.home=[t.x,t.z,8],t.state=`graze`;this.beasts=n.map((e,t)=>{let[n,r]=t<e3.near?T4:E4;return e.x=n+(this.rand()-.5)*18,e.z=r+(this.rand()-.5)*16,e.heading=this.rand()*6.28,e.state=`graze`,e.t=9,{cow:e,v:0,wild:0,way:0,go:0,in:!1}})}get left(){return Math.max(0,e3.time-Math.max(0,this.t))}get count(){return this.beasts.filter(e=>e.in).length}get medal(){return e3.medals.filter(e=>this.count>=e).length}has(e){return this.beasts.find(t=>t.cow===e)}restore(){for(let{cow:e,at:t}of this.was)Object.assign(e,t)}update(e){let t=this.news.splice(0),n=this.t;if(this.phase===`done`)return t;if(this.t+=e,this.phase===`grid`){if(this.t<0)return Math.ceil(-n)!==Math.ceil(-this.t)&&t.push(`light`),t;this.phase=`run`,this.t=0,t.push(`go`)}for(let e of this.beasts)!e.in&&e.cow.state!==`air`&&e.cow.x<w4.x1-1.5&&e.cow.x>w4.x0&&e.cow.z>w4.z0&&e.cow.z<w4.z1&&(e.in=!0,e.wild=0,t.push(`in`));return(this.left<=0||this.count===e3.cows)&&(this.phase=`done`,t.push(`finish`)),t}news=[];scare(e,t,n){e.wild<=0&&(this.scatters++,this.news.includes(`scatter`)||this.news.push(`scatter`)),e.wild=1.6+this.rand()*.8,e.way=Math.atan2(n,t)+(this.rand()-.5)*2.4}horn(e){for(let t of this.beasts){let n=t.cow.x-e.pos.x,r=t.cow.z-e.pos.z,i=Math.hypot(n,r);t.in||i>38||(i<13?this.scare(t,n,r):(n*e.fwd.x+r*e.fwd.z)/i>.6&&(t.go=2.2,t.way=Math.atan2(r,n)))}}move(e,t,n){let r=e.cow;if(r.state===`air`){e.wild=.01;return}if(e.in){let t=(w4.x0+w4.x1)/2-3,i=(w4.z0+w4.z1)/2,a=Math.hypot(t-r.x,i-r.z)>6.5;this.walk(e,a?Math.atan2(i-r.z,t-r.x):r.heading,a?1.6:0,n);return}let i=r.x-t.pos.x,a=r.z-t.pos.z,o=Math.hypot(i,a),s=t.vel.length(),c=(t.vel.x*i+t.vel.z*a)/Math.max(1,o);if(this.phase!==`grid`&&s>1.2&&(o<5||o<6+c*.8&&c>8.5)&&this.scare(e,i,a),e.wild>0){e.wild-=n,e.wild<=0&&(e.go=.4),this.walk(e,e.way,n3,n);return}let l=H(10+s*.8,10,19),u=s>.8&&o<l?1-o/l:0,d=0,f=0,p=0;u>0?(d=i/o,f=a/o,p=.55+u,e.go=1.2,e.way=Math.atan2(a,i)):e.go>0&&(e.go-=n,d=Math.cos(e.way),f=Math.sin(e.way),p=.5);let m=0,h=0,g=0,_=0,v=0,y=0;for(let t of this.beasts){if(t===e||t.in||t.wild>0||t.cow.state===`air`)continue;let n=t.cow.x-r.x,i=t.cow.z-r.z,a=Math.hypot(n,i);a>20||(a<3.2&&(d-=n/Math.max(.5,a)*.9,f-=i/Math.max(.5,a)*.9),g++,m+=n,h+=i,t.v>1.5&&(y++,_+=Math.cos(t.cow.heading),v+=Math.sin(t.cow.heading)))}if(g&&(p>0||y)){let e=Math.hypot(m,h)||1,t=Math.min(1,e/g/8)*.55;d+=m/e*t,f+=h/e*t}if(y){let e=Math.hypot(_,v)||1;d+=_/e*.45,f+=v/e*.45,!p&&y>=1&&(p=.45)}let b=(w4.gate[0]+w4.gate[1])/2,x=w4.x1-4-r.x;if(p>0&&x<0&&x>-22&&Math.abs(r.z-b)<13){let e=Math.hypot(x,b-r.z);d+=x/e*.7,f+=(b-r.z)/e*.7}this.walk(e,p>0?Math.atan2(f,d):r.heading,t3*Math.min(1,p),n)}walk(e,t,n,r){let i=e.cow;e.v+=(n-e.v)*Sh(n>e.v?4:2,r),e.v<.15&&(e.v=n?e.v:0),i.heading+=r3(t-i.heading)*Sh(e.wild>0?8:4.5,r),i.state=e.v>4.4?`flee`:e.v>.3?`walk`:`graze`;let a=i.x+Math.cos(i.heading)*e.v*r,o=i.z+Math.sin(i.heading)*e.v*r;a=H(a,v4.x0+1.5,v4.x1-1.5),o=H(o,v4.z0+1.5,v4.z1-1.5);let s=w4,c=(e,t)=>e>s.x0&&e<s.x1&&t>s.z0&&t<s.z1;c(i.x,i.z)?(a=H(a,s.x0+1,s.x1-1),o=H(o,s.z0+1,s.z1-1)):c(a,o)&&!(i.x>=s.x1&&o>s.gate[0]&&o<s.gate[1])&&(i.x>=s.x1||i.x<=s.x0?a=i.x:o=i.z),i.x=a,i.z=o}},a3=()=>{let e=w4,t=[],n=(e,n,r,i)=>{let a=Math.max(1,Math.round(Math.hypot(r-e,i-n)/2));for(let o=0;o<=a;o++)t.push([e+(r-e)*o/a,n+(i-n)*o/a])};return n(e.x0,e.z0,e.x1,e.z0),n(e.x0,e.z1,e.x1,e.z1),n(e.x0,e.z0+2,e.x0,e.z1-2),n(e.x1,e.z0+2,e.x1,e.gate[0]),n(e.x1,e.gate[1],e.x1,e.z1-2),t},o3={r:6.5,open:60,shut:125,time:150,medals:[120,90,70]},s3={r:14,rise:72*Math.PI/180,ease:50,kph:125},c3={long:130,ease:.35,cup:.12,curl:35,hw:6.5,kph:95,back:72},l3={room:115,half:.7,deep:2.2,long:2.3,v:7,wake:120},u3=Math.PI/180,d3=[{s:185,at:0},{s:275,at:65*u3},{s:365,at:0},{s:455,at:-60*u3},{s:545,at:60*u3},{s:630,at:-10*u3}],f3=[{...hg.from},{x:930,z:-980,r:90},{x:700,z:-980,r:90},{x:700,z:-1150,r:80},{x:500,z:-1150,r:70},{x:500,z:-705,r:50},{x:600,z:-705,r:50},{...hg.to}],p3={high:9,drag:.75},m3=new I,h3=new I,g3=new I,_3=new I,v3=new I,y3=new I,b3=new I,x3=class{line;mid;length;guide=new Map;to;bend;twist;constructor(e){let t=tg(f3,!1).filter((e,t,n)=>!t||Math.hypot(e.x-n[t-1].x,e.z-n[t-1].z)>.5),n=[0];for(let e=1;e<t.length;e++)n.push(n[e-1]+Math.hypot(t[e].x-t[e-1].x,t[e].z-t[e-1].z));this.length=n.at(-1);let r=(e,r)=>n[t.reduce((n,i,a)=>Math.hypot(i.x-e,i.z-r)<Math.hypot(t[n].x-e,t[n].z-r)?a:n,0)];this.to=r(500,-1075),this.bend=[r(500,-755),r(600,-755)];let i=r(600,-833);this.twist=[i,i+c3.long];let a=e=>bh(35.2,46,xh(140,640,e))-4*xh(this.to,this.bend[0],e);this.line=t.map((e,t)=>({p:new I(e.x,a(n[t]),e.z),t:new I,u:new I,r:new I,hw:6,ground:a(n[t]),kind:n[t]>o3.open&&n[t]<this.to+o3.shut-o3.open?`pipe`:`road`,gap:!1,s:n[t]})),this.line.forEach((e,t,n)=>{e.t.subVectors(n[Math.min(n.length-1,t+1)].p,n[Math.max(0,t-1)].p).normalize(),e.r.crossVectors(e.t,new I(0,1,0)).normalize(),e.u.crossVectors(e.r,e.t).normalize()}),this.mid=this.line.map(e=>e.p.clone().addScaledVector(e.u,o3.r));let o=this.line.flatMap((e,t)=>this.inTwist(e.s)?[{i:t,...this.wall(t,this.turn(e.s)*o3.r)}]:[]);o.forEach((e,t)=>{let n=this.line[e.i],r=o[Math.max(0,t-1)].p,i=o[Math.min(o.length-1,t+1)].p.clone().sub(r).normalize(),a=i.clone().cross(e.n).normalize();this.guide.set(e.i,{...n,p:e.p,t:i,r:a,u:a.clone().cross(i),hw:c3.hw,kind:`loop`})}),this.dig(e)}near(e){let[t,n]=this.twist;return xh(t-c3.curl,t,e)*(1-xh(n,n+c3.curl,e))}inTwist(e){return e>this.twist[0]&&e<this.twist[1]}turn(e){let t=H((e-this.twist[0])/c3.long,0,1),n=c3.ease,r=t<n?t*t/(2*n):t<1-n?t-n/2:1-n-(1-t)*(1-t)/(2*n);return Math.min(1,t>=1-n?1-n-(1-t)**2/(2*n):r)/(1-n)*Math.PI*2}shape(e){let t=(o3.open+o3.shut)/2,n=Math.min(e,this.to+o3.shut-e);if(n>o3.open){let e=bh(6,Math.PI*o3.r,xh(t-18,o3.shut,n));return{k:xh(o3.open,t,n)/o3.r,lo:-e,hi:e,from:-99}}let[r,i]=this.bend,a=xh(r-s3.ease,r,e)*(1-xh(i,i+s3.ease,e));if(a>0)return{k:a/s3.r,lo:-6,hi:bh(6,s3.rise*s3.r,a),from:0};let o=this.near(e),s=this.turn(e)*o3.r,c=bh(6,c3.hw,o);return o>0?{k:o/o3.r,lo:(this.inTwist(e)?s:0)-c,hi:(this.inTwist(e)?s:0)+c,from:-99}:{k:0,lo:-6,hi:6,from:-99}}wet(e){let[t,n]=this.bend,r=n+60;return e<t-25||e>r?-99:e<n-15?bh(-6,p3.high,xh(t-25,t+12,e)):bh(p3.high,-6,xh(n-15,r,e))}across(e,t,n){let r=this.guide.get(n.i);if(r)return m3.subVectors(e,r.p),{o:m3.dot(r.r),yaw:Math.atan2(t.dot(r.r),t.dot(r.t))};this.at(n.s,n.i);let i=this.shape(n.s);m3.subVectors(e,this.c);let a=m3.dot(this.r),o=i.from===0?1/i.k:0,s=o&&a>0?Math.atan2(a,Math.max(.1,o-m3.dot(this.u)-o3.r)):0;return{o:s?s*o:a,yaw:Math.atan2(t.dot(this.r)*Math.cos(s)+t.dot(this.u)*Math.sin(s),t.dot(this.t))}}wall(e,t){let n=this.line[e],{k:r,from:i}=this.shape(n.s),a=i>-99?Math.min(t,i):0,o=(t-a)*r,s=a+(r?Math.sin(o)/r:t-a),c=r?(1-Math.cos(o))/r:0,l=n.p.clone().addScaledVector(n.r,s).addScaledVector(n.u,c),u=n.u.clone().multiplyScalar(Math.cos(o)).addScaledVector(n.r,-Math.sin(o)),d=this.near(n.s)*c3.cup;if(!d)return{p:l,n:u,a:o};let f=t-(this.inTwist(n.s)?this.turn(n.s)*o3.r:0),p=n.r.clone().multiplyScalar(Math.cos(o)).addScaledVector(n.u,Math.sin(o)),m=d*f*f/2;return{p:l.addScaledVector(u,m),n:u.multiplyScalar(1-m*r).addScaledVector(p,-d*f).normalize(),a:o}}get end(){return this.twist[1]+10}dig(e){let{cx:t,cz:n,half:r,cell:i,n:a}=e0;for(let o=0;o<=a;o++)for(let s=0;s<=a;s++){let c=t-r+s*i,l=n-r+o*i;if(c<360||l>-600)continue;let u=1e9,d=0;for(let e of this.line){let t=(e.p.x-c)**2+(e.p.z-l)**2;t<u&&(u=t,d=e.p.y)}if((u=Math.sqrt(u))>60)continue;let f=o*(a+1)+s,p=u>9?1-xh(14,34,e.roadDist[f]):0;e.heights[f]=bh(d-.5,e.heights[f],Math.max(xh(20,60,u),p)),e.roadDist[f]=Math.min(e.roadDist[f],u)}}build(e,t){let n=new T1(e),r=new T1,i=e=>new B(e),a=this.line,o=[i(4869976),i(4343632)],s=[i(5212822),i(4685450)],c=[i(0xc4ccd0),i(0xb4bec4)],l=[i(0xd8582c),i(0xe8e0d0)],u=[i(4168672),i(5812462)],d=i(0xe0a020),f=i(8029324),p=i(0xfff2c0),m=i(0xf0c020);for(let e=0;e<a.length-1;e++){let t=a[e],i=a[e+1],h=e=>{let{lo:t,hi:n}=this.shape(a[e].s);return Array.from({length:33},(r,i)=>this.wall(e,t+(n-t)*i/32))},g=h(e),_=h(e+1),v=e>>1&1,y=t.kind===`pipe`||i.kind===`pipe`,b=this.guide.has(e)&&this.guide.has(e+1),x=t.s>this.bend[0]-s3.ease&&t.s<this.bend[1]+s3.ease,S=b?this.guide.get(e):y&&t.kind!==`pipe`?i:t;for(let r=0;r<32;r++){let i=y?Math.abs((2*r+1)/32-1)*Math.PI:0,a=!this.closed(t.s),p=i<.62?o[v]:i<2.1?s[v]:c[v];if(a&&(r===0||r===31)&&(p=d),r!==15&&r!==16||e%4!=0||y||(p=m),x&&r!==31){let e=(r+.5)/32,n=this.shape(t.s).hi/(s3.rise*s3.r);p=e<.3?o[v]:o[v].clone().lerp(e<.6?s[v]:e<.86?c[v]:l[v],xh(.36,.7,n))}if(this.wet(t.s)>bh(this.shape(t.s).lo,this.shape(t.s).hi,(r+.5)/32)&&(p=u[e+r&1]),b&&(p=r===0||r===31?d:r===16||r===15?e>>1&1?m:o[v]:c[v]),e%5==0&&i>=.62&&!a&&(p=f),n.tri(g[r].p,g[r+1].p,_[r+1].p,p,x1.road,[g[r].n,g[r+1].n,_[r+1].n],S),n.tri(g[r].p,_[r+1].p,_[r].p,p,x1.road,[g[r].n,_[r+1].n,_[r].n],S),b){let e=e=>e.p.clone().addScaledVector(e.n,-.5);n.quad(e(g[r+1]),e(g[r]),e(_[r]),e(_[r+1]),s[v]),r===0&&n.quad(g[0].p,e(g[0]),e(_[0]),_[0].p,d),r===31&&n.quad(e(g[32]),g[32].p,_[32].p,e(_[32]),d)}if(e%5==0&&y){let e=(e,t)=>e.p.clone().addScaledVector(e.n,-t),t=_.map((e,t)=>({p:g[t].p.clone().lerp(e.p,.25),n:e.n}));n.quad(e(g[r],.4),e(g[r+1],.4),e(t[r+1],.4),e(t[r],.4),f);for(let i of[g,t])n.quad(i[r].p,i[r+1].p,e(i[r+1],.4),e(i[r],.4),f)}}if(this.closed(t.s)&&this.closed(i.s))for(let t of[-2.35,2.35]){let n=(e,n)=>{let r=this.wall(e,(t+n)*o3.r);return r.p.addScaledVector(r.n,.04)};e%5>0&&r.quad(n(e,-.05),n(e,.05),n(e+1,.05),n(e+1,-.05),p)}}e.terrainGeo=e.terrainMesh(),e.roadGeo.push(...n.tiles()),t.lights.push(...r.tiles());let h=(e,t)=>this.line.some(n=>(n.p.x-e)**2+(n.p.z-t)**2<225);t.trees=t.trees.filter(e=>!h(e.x,e.z));for(let n of t.trees)n.x>360&&n.z<-600&&(n.y=e.height(n.x,n.z));for(let t of e.obstacles)t.kind===`tree`&&h(t.x,t.z)&&(t.off=!0)}closed(e){return e>=o3.shut&&e<=this.to}locate(e,t=-1){let n=this.mid,r=this.line,i=t,a=t=>m3.subVectors(e,n[t]).dot(r[t].t);if(i<0||n[i].distanceToSquared(e)>900){i=0;let t=1e9;n.forEach((n,r)=>{let a=n.distanceToSquared(e);a<t&&(t=a,i=r)})}for(i=Math.min(i,n.length-2);i<n.length-2&&a(i+1)>0;)i++;for(;i>0&&a(i)<0;)i--;let o=a(i),s=a(i+1),c=H(o/Math.max(1e-6,o-s),0,1),l=bh(r[i].s,r[i+1].s,c);return this.at(l,i),m3.subVectors(e,this.c),{s:l,a:Math.atan2(m3.dot(this.r),-m3.dot(this.u)),rho:Math.hypot(m3.dot(this.r),m3.dot(this.u)),i}}c=new I;t=new I;u=new I;r=new I;at(e,t=0){let n=this.line,r=H(t,0,n.length-2);for(;r<n.length-2&&n[r+1].s<e;)r++;for(;r>0&&n[r].s>e;)r--;let i=H((e-n[r].s)/(n[r+1].s-n[r].s),0,1);return this.c.lerpVectors(this.mid[r],this.mid[r+1],i),this.t.lerpVectors(n[r].t,n[r+1].t,i).normalize(),this.u.lerpVectors(n[r].u,n[r+1].u,i).normalize(),this.r.crossVectors(this.t,this.u),r}spot=null;idle=0;follow(e,t){let n=e.pos;if(n.x<440||n.x>1e3||n.z>-640||n.z<-1220){this.spot=null;return}if(!this.spot&&this.idle++%24)return;let r=this.locate(n,this.spot?.i??-1);this.spot=r.rho<30?r:null,this.spot&&this.soak(e,r,t)}soak(e,t,n){let r=this.wet(t.s),i=e.grounded>1&&r>-99&&this.across(e.pos,e.fwd,t).o<r;return i&&e.vel.multiplyScalar(1-p3.drag*n),i}get banked(){let[e,t]=this.bend;return!!this.spot&&this.spot.s>e-s3.ease&&this.spot.s<t+s3.ease}get twisting(){let[e,t]=this.twist;return!!this.spot&&this.spot.s>e-80&&this.spot.s<t+30}get road(){return this.line.map((e,t)=>this.guide.get(t)??e)}frames=null;on(e){return(this.frames??=new Set(this.road)).has(e)}hint=0;landing(e,t,n){let r=this.locate(e,this.hint);if(this.hint=r.i,!this.closed(r.s)||r.rho>o3.r)return!1;this.at(r.s,r.i),m3.subVectors(e,this.c);let i=m3.dot(this.r),a=m3.dot(this.u),o=t.dot(this.u),s=t.dot(this.r),c=.04;for(let e=0;e<60&&i*i+a*a<(o3.r-.6)**2;e++)o-=9.81*c,i+=s*c,a+=o*c;return n.copy(this.r).multiplyScalar(-i).addScaledVector(this.u,-a).normalize(),!0}},S3=e=>o3.medals.filter(t=>e<=t).length,C3=-999,w3=[2.1,0,-2.1].flatMap(e=>[-.9,.9].flatMap(t=>[-.15,.55].map(n=>new I(e,n,t)))),T3=new we,E3=class{name=`pipe`;phase=`grid`;t=-3;rigs;spot;wrecks=0;arrived=!1;record=!1;most=0;high=0;wet=!1;over=!1;rolled=!1;cleared=!1;tube;constructor(e,t){this.tube=e,this.rigs=d3.map((e,n)=>({prop:t[n],past:!1,s:e.s,a:e.at,v:0,awake:!1,i:0}));for(let e of this.rigs)this.pose(e);this.spot={s:6,a:0,rho:o3.r,i:0}}get takes(){let e=this.tube,t=this.spot.s;return this.phase===`done`||t<e.to+40||t>e.twist[0]+10?null:t<e.bend[1]?[0,s3.kph]:[c3.kph,999]}get left(){return Math.max(0,o3.time-Math.max(0,this.t))}get medal(){return this.arrived?S3(this.t):0}get passed(){return this.rigs.filter(e=>e.past).length}pose(e){let t=this.tube;e.i=t.at(e.s,e.i),y3.copy(t.u).multiplyScalar(Math.cos(e.a)).addScaledVector(t.r,-Math.sin(e.a)),b3.crossVectors(t.t,y3),e.prop.pos.copy(t.c).addScaledVector(y3,-o3.r),bv(T3,t.t,y3,b3),e.prop.quat.copy(T3)}away(){for(let e of this.rigs)e.prop.pos.copy(e.prop.home);this.tube.spot=null}step(e,t,n=!0){let r=this.tube;if(r.spot=this.spot=r.locate(e.pos,this.spot.i),this.phase!==`grid`){e.grounded&&r.closed(this.spot.s)&&(this.high=Math.max(this.high,Math.abs(this.spot.a))),this.wet=r.soak(e,this.spot,t),!this.cleared&&this.spot.s>r.twist[0]-c3.back&&this.spot.s<r.twist[0]&&e.grounded>1&&(this.cleared=!0),n&&e.grounded>1&&e.onLoop&&r.inTwist(this.spot.s)&&(e.up.y<-.7&&(this.over=!0),this.over&&r.turn(this.spot.s)>Math.PI*1.75&&(this.rolled=!0));for(let n of this.rigs){if(n.s===C3)continue;let i=n.s-this.spot.s;if(!n.awake&&this.phase===`run`&&i<l3.wake&&(n.awake=!0),n.v=n.awake&&n.s<r.to-8?Math.min(l3.v,n.v+6*t):Math.max(0,n.v-6*t),n.v>0&&(n.s+=n.v*t,this.pose(n)),!(Math.abs(i)>l3.long+3))for(let t of w3){g3.copy(t).applyQuaternion(e.quat);let i=r.locate(v3.addVectors(e.pos,g3),this.spot.i),a=i.s-n.s,o=Math.atan2(Math.sin(i.a-n.a),Math.cos(i.a-n.a)),s=o3.r-i.rho;if(Math.abs(a)>l3.long||Math.abs(o)>l3.half||s>l3.deep)continue;r.at(i.s,i.i);let c=l3.long-Math.abs(a),l=(l3.half-Math.abs(o))*i.rho,u=l3.deep-s,d=c;c<=l&&c<=u?h3.copy(r.t).multiplyScalar(Math.sign(a)||-1):l<=u?(d=l,h3.copy(r.r).multiplyScalar(Math.cos(i.a)).addScaledVector(r.u,Math.sin(i.a)).multiplyScalar(Math.sign(o)||1)):(d=u,h3.copy(r.u).multiplyScalar(Math.cos(i.a)).addScaledVector(r.r,-Math.sin(i.a))),_3.copy(r.t).multiplyScalar(n.v),e.vel.sub(_3),e.contact(g3,h3,d,.12,1),e.vel.add(_3)}}}}update(e,t){let n=[],r=this.t;if(this.phase===`done`)return n;if(this.t+=e,this.phase===`grid`){if(this.t<0)return Math.ceil(-r)!==Math.ceil(-this.t)&&n.push(`light`),n;this.phase=`run`,this.t=0,n.push(`go`)}if(t&&this.spot.rho<o3.r+.5)for(let e of this.rigs)this.spot.s>e.s+l3.long+4&&this.spot.s<e.s+40&&(e.past=!0);return this.passed>this.most&&(this.most=this.passed,n.push(`passed`)),t&&(this.spot.s>this.tube.to+5&&this.passed<this.rigs.length||this.spot.s>this.tube.twist[1]+5&&!this.rolled)?(n.push(`missed`),n):(this.arrived=t&&this.spot.s>this.tube.end,(this.arrived||this.left<=0)&&(this.phase=`done`,n.push(`finish`)),n)}back(){this.rigs.forEach((e,t)=>{e.past||(e.s=d3[t].s,e.v=0,e.awake=!1,this.pose(e))}),this.over=!1;let e=this.tube,t=this.cleared?e.twist[0]-c3.back:e.to+75;if(this.spot.s>t&&this.passed===this.rigs.length)return e.line.findLast(e=>e.s<=(this.rolled?this.spot.s:t));let n=this.rigs.find(e=>!e.past),r=Math.max(6,Math.min(this.spot.s-10,n?n.s-l3.room:1/0));for(let e of this.rigs)e.past&&e.s>r-90&&(e.s=C3,e.prop.pos.copy(e.prop.home));return this.tube.line.findLast(e=>e.s<=r)??this.tube.line[2]}},e6=26,t6=_4,n6=g4,r6={laps:2,most:3,qualify:1.22,rival:1.05,step:.96,slack:[1.5,1.36,1.02]},i6=[...Object.keys(d4),`pipe`],a6=class{world=new m0;statics=C4(this.world);car=new yv(this.world);mode=`drive`;modeT=0;time=0;traffic=[];cows=[];props=[];race=null;events=[];demo=!1;timed=!1;laps=0;over=!1;finished=null;noseDive=!1;climb={v:0,over:!1,told:!1};stalled=!1;score=0;bests=Object.fromEntries(t_.map(e=>[e,{}]));get best(){return this.bests[this.carName]}rivalWins=l6();course=`harvest`;par={};turn=null;lost=0;rival=null;duel=null;get duelBest(){return this.records[this.carName].duels}leap=null;get leapBest(){return this.records[this.carName].leaps}get leapMarks(){return this.records[this.carName].marks}records=Object.fromEntries(t_.map(e=>[e,{duels:{},leaps:{},marks:{}}]));carName=`red`;places=vy(this.world.course);bays=hy(this.world.course);stop=null;stopT=0;get leapLead(){let e=this.leap,t=e&&this.leapMarks[e.name];return!e||!t||!e.slot?null:e.marks.slice(0,e.slot).reduce((e,n,r)=>e+(n??0)-(t[r]??0),0)}duelGates={};duelPosts={};history=[];replayI=0;crashPos=new I;signs=b1(this.world.course).map(e=>({...e,down:!1,age:0}));cps={};cpI={};posts={};safe=0;ring;ri=0;acc=0;snapT=0;airPeak=0;loopRide=0;armed=!0;lastRoad=null;rivalT={};mainLen;grace=0;prevA={};nearMiss=new Map;constructor(){let{main:e,routes:t}=this.world.course,n=0;this.ring=[...e,e[0]].map((e,t,r)=>(t&&(n+=e.p.distanceTo(r[t-1].p)),{...e,s:n})),this.mainLen=n;for(let e of wg){let n=t[e],r=n[n.length-1].s,i=this.timeline(n,48),a=i[i.length-1],o=Math.round(r/1e3),s=e=>n.slice(e-6,e+30).every(e=>e.kind===`road`||e.kind===`deck`)&&n[e].kind===`road`&&c6(this.world.course,n[e]),c=Array.from({length:o-1},(e,t)=>{let i=n.findIndex(e=>e.s>=r*(t+1)/o);for(;!s(i);)i++;return i});this.cps[e]=c.map(e=>n[e]),this.cpI[e]=c,this.posts[e]=this.cps[e].flatMap(e=>[-1,1].map(t=>{let n=e.p.clone().addScaledVector(e.r,t*s6),r={x:n.x,z:n.z,r:.45,h:8,kind:`post`,off:!0};return this.world.addObstacle(r),r})),this.rivalT[e]=i.map(e=>e/a),this.par[e]={qualify:Math.round(a*r6.qualify),rival:a*r6.rival,legs:[0,...c].map((e,t)=>(c[t]===void 0?a:i[c[t]])-i[e])}}this.penPosts=a3().map(([e,t])=>{let n={x:e,z:t,r:.35,h:1.4,kind:`post`,off:!0};return this.world.addObstacle(n),n});for(let e of Object.keys(Ty)){let t=Ty[e],n=by(this.world.course,t.route);this.duelGates[e]=[...t.gates,t.to].map(e=>n.find(t=>t.s>=e)),this.duelPosts[e]=this.duelGates[e].flatMap(e=>[-1,1].map(t=>{let n=e.p.clone().addScaledVector(e.r,t*s6),r={x:n.x,z:n.z,r:.45,h:8,kind:`post`,off:!0};return this.world.addObstacle(r),r}));for(let r of Sy(n,t.logs??[])){let t={x:r.x,z:r.z,r:.7,h:2.2,kind:`post`,off:!0};this.world.addObstacle(t),this.duelPosts[e].push(t)}}this.spawnTraffic(),this.spawnCows(),this.spawnProps(),this.layPipe(),this.spawn()}emit(e){this.events.push(e),e.type===`prop`&&this.mode!==`replay`&&this.hits.push(e.pos)}hits=[];spawn(e=45){let t=this.world.course.routes[this.course],n=t[t.length-1].s;this.ri=this.safe=t.findIndex(t=>t.s>n-e);let r=t[this.ri];this.car.place(r.p.clone().addScaledVector(r.r,2.8),r.t,r.u),this.lastRoad=null,this.mode=`drive`,this.race=null,this.prevA={},this.armed=!0}newGame(e={}){this.last=null,this.stop=null,this.stopT=0,this.endHerd(),this.fish=null,this.endPipe(),this.endBowl(),this.demo=!!e.demo,this.timed=!!e.timed,this.duel=null,this.leap=null,this.laps=0,this.over=!1,this.finished=null,this.noseDive=!1,this.course=e.course??this.course,this.score=0,this.rival=null,this.rivalWins=l6(),this.turn=null,this.lost=0,this.spawn(e.back),this.setMode(`drive`),this.history.length=0,this.hits.length=0,this.events.length=0,this.crashAge=0,this.grace=2;for(let e of this.traffic)this.unstage(e),e.knocked=0,e.pos.distanceTo(this.car.pos)<60&&(e.s+=140*e.dir),this.placeTraffic(e);this.timed&&(this.race={t:0,left:30,cp:0,route:this.course,duel:null,crashes:0,pre:!0})}startDuel(e,t=1+Math.floor(Math.random()*1e6)){let n=Ty[e];this.newGame({course:n.route===`final`?`quarry`:n.route===`pines`?`harvest`:n.route});let r=this.duel=n.pack?new m2(this.world,e,t,this.carName):new i2(this.world,e,t);this.grace=0,r.put(this.car,r.me.i,r.me.lane,0),this.ri=this.safe=r.me.i,this.stage(r),this.tidy()}stage(e){let t=e.spec.meets;if(!t)return;let n=this.traffic.slice();for(let r of t){let t=n.findIndex(e=>e.kind===2==!!r.lorry);if(t<0)continue;let i=n.splice(t,1)[0];i.way={R:e.route,lane:r.lane,home:i.s,dir:i.dir,go:r.at-380,end:e.spec.bridge?r.at<e.spec.bridge[0]?r.dir>0?e.spec.bridge[0]:-1/0:r.dir<0?e.spec.bridge[1]:1/0:r.dir*(1/0)},i.dir=r.dir,i.cruise0=i.cruise,i.cruise=r.v,i.v=r.v,i.knocked=0,i.s=fy(r),this.placeTraffic(i)}for(let t of n)for(let n=0;n<12&&t.pos.distanceTo(e.route[10].p)<420;n++)t.s+=120*t.dir,this.placeTraffic(t)}unstage(e,t=0){if(e.way){e.s=e.way.home,e.dir=e.way.dir,e.way=void 0,e.cruise=e.cruise0,e.v=e.cruise,e.knocked=0,this.placeTraffic(e);for(let n=0;n<20&&e.pos.distanceTo(this.car.pos)<t;n++)e.s+=150,this.placeTraffic(e)}}tidy(){for(let e of this.signs)e.down=!1;for(let e of this.props)e.live=!1,e.t=0,e.pos.copy(e.home),e.quat.copy(e.homeQ)}startLeap(e){this.newGame();let t=(this.leap=new h4(e,this.world.course)).line[2];this.car.place(t.p.clone(),t.t,t.u),this.ri=this.safe=2,this.grace=0,this.tidy()}needs(e){return e===`final`&&!this.done(`final`)?Object.keys(Ty).filter(e=>e!==`final`&&!this.done(e)):[]}herdBest=null;herd=null;penPosts=[];startHerd(e=1+Math.floor(Math.random()*1e6)){this.newGame({course:`harvest`}),this.tidy(),this.herd=new i3(this.cows.slice(1,13),e),this.herdSpot(),this.grace=0}herdSpot(){let{x:e,z:t}=e3.start;this.putBack({...this.world.course.routes.harvest[0],p:new I(e,this.groundY(e,t)+.1,t),t:new I(.87,0,.5).normalize(),r:new I(-.5,0,.87).normalize(),u:new I(0,1,0),kind:`dirt`},1)}endHerd(){this.herd?.restore(),this.herd=null}fishBest=null;fish=null;startFish(){this.newGame({course:`harbor`}),this.tidy(),this.fish=new u4(this.world.course),this.putBack(this.fish.start,1),this.grace=0}updateFish(e){let t=this.fish;for(let n of t.update(e,this.car,this.mode===`drive`))if(this.emit({type:`fish`,now:n}),n===`light`&&this.emit({type:`light`}),n===`go`&&(this.emit({type:`start`}),this.emit({type:`msg`,text:`GO!`,sub:`TO THE FARMS, EITHER WAY`,tone:`info`})),n===`finish`){let e=this.fishBest;t.first=!this.done(`fish`)&&t.medal>0,t.first&&(this.fresh=`van`),t.record=t.arrived&&t.count>0&&(!e||t.count>e.n||t.count===e.n&&t.t<e.t),t.record&&(this.fishBest={n:t.count,t:t.t}),this.emit({type:`finish`,win:t.medal>0})}}bowlBest=null;bowl=null;startBowl(){this.newGame({course:`harvest`}),this.tidy(),this.bowl=new E2(this.props.filter(e=>e.kind===`pin`),(e,t)=>this.world.height(e,t)),this.bowlSpot(_2.start.x,_2.start.z,_2.start.way),this.grace=0}bowlSpot(e,t,n){let r=new I(Math.cos(n),0,Math.sin(n));this.putBack({...this.world.course.routes.harvest[0],p:new I(e,this.groundY(e,t)+.1,t),t:r,r:new I(-r.z,0,r.x),u:new I(0,1,0),kind:`dirt`},1)}endBowl(){this.bowl?.put(!0),this.bowl=null}updateBowl(e){let t=this.bowl;for(let n of t.update(e))if(n===`light`)this.emit({type:`light`});else if(n===`go`)this.emit({type:`start`}),this.emit({type:`msg`,text:`GO!`,sub:`A WHOLE RACK AT ONCE COUNTS DOUBLE`,tone:`info`});else if(n===`finish`){let e=Math.min(t.t,_2.time),n=this.bowlBest;t.first=!this.done(`bowl`)&&t.medal>0,t.first&&(this.fresh=`rod`),t.record=t.score>0&&(!n||t.score>n.n||t.score===n.n&&e<n.t),t.record&&(this.bowlBest={n:t.score,t:e}),this.emit({type:`finish`,win:t.medal>0})}else this.emit({type:`rack`,strike:n.strike}),this.emit({type:`msg`,text:n.strike?`STRIKE!`:`ALL DOWN`,sub:n.strike?`${b2[n.rack].name}: ${n.pins} X 2`:`${b2[n.rack].name}: ${n.pins}`,tone:n.strike?`good`:`info`})}tube;pipe=null;pipeBests={};get pipeBest(){return this.pipeBests[this.carName]??null}layPipe(){let e=this.tube=new x3(this.world);e.build(this.world,this.statics),this.world.pipe=e;for(let e of d3){this.prop(`rig`,0,0,0);let e=this.props.at(-1);e.home.y=e.pos.y=-900}}startPipe(){this.newGame({course:`quarry`}),this.tidy(),this.pipe=new E3(this.tube,this.props.filter(e=>e.kind===`rig`)),this.pipeSpot(this.tube.line[2]),this.grace=0}pipeSpot(e){this.putBack(e,1),this.car.place(e.p.clone(),e.t,e.u),this.pipe.spot=this.tube.locate(this.car.pos)}endPipe(){this.pipe?.away(),this.pipe=null}updatePipe(e){let t=this.pipe;for(let n of t.update(e,this.mode===`drive`)){if(n===`light`&&this.emit({type:`light`}),n===`go`&&this.emit({type:`start`}),n===`passed`&&this.emit({type:`passed`,ahead:!0}),n===`missed`){this.pipeSpot(t.back());break}n===`finish`&&(t.record=t.arrived&&(this.pipeBest===null||t.t<this.pipeBest),t.record&&(this.pipeBests[this.carName]=t.t),this.emit({type:`finish`,win:t.medal>0}))}}startEvent(e){e===`pipe`?this.startPipe():e===`bowl`?this.startBowl():e===`fish`?this.startFish():e===`herd`?this.startHerd():e in Ty?this.startDuel(e):this.startLeap(e)}get eventName(){return(this.duel??this.leap??this.herd??this.fish??this.bowl??this.pipe)?.name??null}last=null;leaveEvent(){let e=this.eventName;if(e){if(this.last=e,this.mode!==`drive`&&this.respawn(),this.endHerd(),this.fish=null,this.endPipe(),this.endBowl(),this.duel?.spec?.quiet)for(let e of this.traffic)this.placeTraffic(e),e.pos.distanceTo(this.car.pos)<160&&(e.s+=320*e.dir,this.placeTraffic(e));this.duel=null,this.leap=null,this.race=null,this.lastRoad=null,this.lost=0,this.armed=!1,this.grace=2,this.fresh&&this.setCar(this.fresh),this.fresh=null}}fresh=null;known=new Set;get canTravel(){return this.free&&this.mode===`drive`}travel(e){let t=this.places.find(t=>t.name===e);return!this.canTravel||!this.known.has(e)?!1:(this.putBack(t.f,1),this.last=null,this.lastRoad=null,this.lost=0,this.stop=null,this.stopT=0,!0)}find(){let e=this.car.pos;for(let t of this.places)!this.known.has(t.name)&&Math.hypot(e.x-t.f.p.x,e.z-t.f.p.z)<14&&Math.abs(e.y-t.f.p.y)<6&&(this.known.add(t.name),this.emit({type:`place`,title:t.title}))}get canSwap(){return this.mode===`drive`&&(this.free||this.eventPhase===`done`)}won(e){let t=Eg[e].from;return!t||(t===`stunts`?this.medals===i6.length:t===`all`?this.bays.every(e=>this.done(e.name)):this.done(t)>0)}get medals(){return i6.filter(e=>this.done(e)).length}gifts=[];had=null;give(){let e=t_.filter(e=>[`stunts`,`all`].includes(Eg[e].from??``)&&this.won(e));this.eventPhase===null?(this.had=null,this.gifts=[]):this.eventPhase===`done`?this.had&&(this.gifts=e.filter(e=>!this.had.includes(e)),this.had=null,this.gifts.length&&(this.fresh=this.gifts.at(-1))):(this.had=e,this.gifts=[])}lent=new Set;owns(e){return this.lent.has(e)||this.won(e)}get garage(){return t_.filter(e=>this.owns(e))}setCar(e){this.carName=this.owns(e)?e:`red`,this.car.tune=n_(this.carName)}swapCar(e){let t=this.garage,n=this.carName;return t.length>1&&(this.fresh=null),this.setCar(t[(t.indexOf(n)+e+t.length)%t.length]),this.carName!==n}done(e){return e===`pipe`?Math.max(...t_.map(e=>S3(this.pipeBests[e]??1/0))):e===`bowl`?_2.medals.filter(e=>(this.bowlBest?.n??0)>=e).length:e===`herd`?e3.medals.filter(e=>(this.herdBest?.n??0)>=e).length:e===`fish`?e4.medals.filter(e=>(this.fishBest?.n??0)>=e).length:Math.max(...t_.map(t=>{let n=this.records[t];if(e in Ty)return n.duels[e]===void 0?0:1;let r=n.leaps[e]??0;return d4[e].medals.filter(e=>r>=e).length}))}get eventPhase(){return this.duel?.phase??this.leap?.phase??this.herd?.phase??this.fish?.phase??this.bowl?.phase??this.pipe?.phase??null}updateLeap(e){let t=this.leap;if(this.mode===`drive`){this.follow(t.line,e);let n=t.side(this.ri,this.car);n!==this.ri&&(this.safe===this.ri&&(this.safe=n),this.ri=n),t.i=n}t.fell&&(t.fell=!1,this.mode===`drive`&&this.respawn());for(let n of t.update(e,this.mode===`drive`))this.emit(n.e===`light`?{type:`light`}:{type:`leap`,now:n}),n.e===`go`&&(this.emit({type:`start`}),this.emit({type:`msg`,text:`GO!`,sub:t.spec.unit===`M`?`${t.marks.length} ${t.spec.noun} - EVERY METRE COUNTS`:t.spec.brief[0],tone:`info`})),n.e===`miss`&&this.emit({type:`msg`,text:n.note?`MISSED`:`NO LEAP`,sub:n.note??`JUMP ${n.slot+1}: 0${t.spec.unit}`,tone:`bad`}),n.e===`leap`&&this.emit({type:`msg`,text:t.spec.unit===`M`?`${n.dist.toFixed(1)}M`:`+${n.dist}`,sub:n.note?`${n.note}  ${Math.round(n.kph)} KPH`:`TAKE-OFF ${Math.round(n.kph)} KPH`,tone:`good`}),n.e===`done`&&(t.total>(this.leapBest[t.name]??0)&&(this.leapBest[t.name]=t.total,this.leapMarks[t.name]=t.marks.map(e=>e??0),t.record=!0),this.emit({type:`msg`,text:``,tone:`info`}),this.emit({type:`finish`,win:t.medal>0}))}updateHerd(e){let t=this.herd;for(let n of t.update(e)){if(this.emit({type:`herd`,now:n}),n===`light`&&this.emit({type:`light`}),n===`go`&&(this.emit({type:`start`}),this.emit({type:`msg`,text:`GO!`,sub:`DRIVE THEM INTO THE PEN`,tone:`info`})),n===`in`&&this.emit({type:`passed`,ahead:!0}),n===`finish`){let e=Math.min(t.t,e3.time),n=this.herdBest;t.first=!this.done(`herd`)&&t.medal>0,t.first&&(this.fresh=`pickup`),t.record=t.count>0&&(!n||t.count>n.n||t.count===n.n&&e<n.t),t.record&&(this.herdBest={n:t.count,t:e})}n===`finish`&&this.emit({type:`finish`,win:t.medal>0})}}updateDuel(e){let t=this.duel;for(let n of t.update(e,this.car,this.mode===`drive`)){if(n===`light`&&this.emit({type:`light`}),n===`go`&&(this.emit({type:`start`}),this.emit({type:`msg`,text:`GO!`,sub:t.spec.head<0?`STAY AHEAD TO ${t.spec.goal}`:`BEAT ${t.spec.pack?`THEM ALL`:t.spec.rival.name} TO ${t.spec.goal}`,tone:`info`})),n===`gate`&&this.emit({type:`checkpoint`}),(n===`pass`||n===`passed`)&&this.emit({type:`passed`,ahead:n===`pass`}),n===`wreck`){let e=t instanceof m2?t.fallen:t.foes[0];this.emit({type:`wreck`,pos:e.car.pos.clone(),own:e.own}),this.emit({type:`msg`,text:`${e.name} IS OFF!`,tone:`good`})}if(n===`finish`){let e=t.spec.prize;t.prize=t.win&&!!e&&!this.won(e),t.prize&&(this.fresh=e),t.win&&(this.duelBest[t.name]=Math.min(t.t,this.duelBest[t.name]??1/0)),this.emit({type:`msg`,text:``,tone:`info`}),this.emit({type:`finish`,win:t.win})}}this.mode===`drive`&&!t.me.off&&this.car.grounded>=2&&(this.safe=t.me.i),this.lost=t.me.off&&Math.abs(t.me.lane)>60?this.lost+e:0}hitRivals(e){let t=e.foes;if(this.grace<=0)for(let e of t)e.out<=0&&this.collide(this.car,e.car,!0);for(let e=0;e<t.length;e++)for(let n=0;n<e;n++)t[e].out<=0&&t[n].out<=0&&t[e].calm<=0&&t[n].calm<=0&&this.collide(t[e].car,t[n].car,!1)}collide(e,t,n){let r=g6.subVectors(e.pos,t.pos);if(r.lengthSq()>30||Math.abs(r.y)>1.6||!f6(e.pos,e.fwd,2.08,.9,t.pos,t.fwd,2.08,.9,y6))return;e.pos.addScaledVector(y6,.012),t.pos.addScaledVector(y6,-.012);let i=-v6.subVectors(e.vel,t.vel).dot(y6);if(i<=0)return;let a=e.heavy,o=t.heavy,s=b6.copy(y6).multiplyScalar(i*(1.2*a*o/(a+o))*iv),c=_6.subVectors(t.pos,e.pos).multiplyScalar(.25);c.y=0,e.impulse(g6.copy(s).multiplyScalar(1/a),c),t.impulse(s.multiplyScalar(-1/o),c.negate()),n&&(i>9*a&&this.mode===`drive`?this.crash(i):i>.6&&this.emit({type:`bump`,force:i*1.5}))}legTime(e,t){return Math.round(this.par[e].legs[t]*r6.slack[Math.min(this.laps,r6.slack.length-1)])+(t?0:6)}get missedGate(){let e=this.race;if(!e||e.pre||this.over)return!1;let t=this.world.course.routes[e.route].length-1,n=(this.ri-(this.cpI[e.route][e.cp]??t)+t)%t;return n>4&&n<t/3}get lapsDue(){return Math.min(r6.most,r6.laps+this.rivalWins[this.course])}timeline(e,t){let n=m1(e,.75,t,27),r=new Float32Array(e.length),i=25;for(let t=1;t<e.length;t++){let a=e[t].s-e[t-1].s;i=Math.min(n[t],Math.sqrt(i*i+10*a)),r[t]=r[t-1]+a/i}return r}spawnTraffic(){let e=Ch(7),t=[4026321,4168535,0xe8e2d2,0xd98a2b,8145576,4961220,9187129,0xf0c93c];for(let n=0;n<e6;n++){let r=[0,1,0,2][n%4];this.traffic.push({kind:r,color:t[n%t.length],dir:n%2?-1:1,s:160+n/e6*(this.mainLen-220),v:0,cruise:(r===2?17:21)+e()*5,hl:r===2?3.6:2.2,pos:new I,quat:new we,fwd:new I(1,0,0),vel:new I,ang:new I,knocked:0,stop:0})}this.traffic.forEach(e=>{e.v=e.cruise,this.placeTraffic(e)})}placeTraffic(e){if(e.way?.gone){e.pos.y=-90;return}let t=e.way?.R??this.ring,n=t[t.length-1].s;e.s=(e.s%n+n)%n;let r=Math.floor(e.s/n*(t.length-1));for(;r>0&&t[r].s>e.s;)r--;for(;r<t.length-2&&t[r+1].s<e.s;)r++;let i=t[r],a=t[r+1],o=(e.s-i.s)/(a.s-i.s),s=g6.lerpVectors(i.t,a.t,o).normalize(),c=_6.lerpVectors(i.u,a.u,o),l=v6.crossVectors(s,c).normalize();e.pos.lerpVectors(i.p,a.p,o).addScaledVector(l,e.way?e.way.lane:2.9*e.dir),e.dir<0&&(s.negate(),l.negate()),e.fwd.copy(s),bv(e.quat,s,c.crossVectors(l,s).normalize(),l),e.vel.copy(s).multiplyScalar(e.v)}spawnCows(){let e=Ch(21),t=(t,n,r,i=!1)=>this.cows.push({x:t,z:n,y:0,hx:1,hz:0,vx:0,vy:0,vz:0,heading:e()*6.28,home:[t,n,r],t:e()*5,state:`graze`,mooT:2+e()*8,callT:0,phase:e()*6,golden:i});t(n6.x-16,n6.z-14,4);for(let n=0;n<12;n++)t(bh(v4.x0+12,v4.x1-12,n%4/3+e()*.08),bh(v4.z0+12,v4.z1-12,Math.floor(n/4)/2),14);for(let n=0;n<5;n++)t(-120+e()*70,-230+e()*50,16);t(t6.x+7,t6.z+7,3,!0)}prop(e,t,n,r){let i={bale:.75,fence:.6,cone:.35,sign:1.1,pin:0,rig:0}[e],a=this.groundY(t,n)+i,o=new we().setFromAxisAngle(new I(0,1,0),r),s=new I(t,a,n);this.props.push({kind:e,pos:s,quat:o,vel:new I,ang:new I,live:!1,home:s.clone(),homeQ:o.clone(),r:{bale:.9,fence:1.6,cone:.35,sign:.6,pin:.4,rig:3}[e],t:0,rest:i})}groundY(e,t,n=40){g6.set(e,this.world.height(e,t)+n,t);let r=this.world.raycast(g6,m6,n+.5,h6,!1)?g6.y-h6.t:-1e9;return Math.max(r,this.world.height(e,t))}spawnProps(){let{x0:e,x1:t,z0:n,z1:r}=v4;for(let i=e+2;i<t;i+=4)this.prop(`fence`,i,n,0),this.prop(`fence`,i,r,0);for(let i=n+2;i<r;i+=4)this.prop(`fence`,e,i,Math.PI/2),this.prop(`fence`,t,i,Math.PI/2);let i=Ch(5);for(let[e,t,n]of[[-725,165,12],[130,220,12],[-445,-265,10],[-475,310,7]])for(let r=0;r<n;r++)this.prop(`bale`,e+(i()-.5)*120,t+(i()-.5)*100,i()*3);for(let e=0;e<8;e++)this.prop(`cone`,650+e*9,e%2?607.8:592.2,0);for(let e=0;e<8;e++)this.prop(`cone`,-520-e*8,e%2?-922:-938,0);for(let e=0;e<6;e++)this.prop(`cone`,240-e*9,e%2?591.8:608.2,0);for(let e=0;e<4;e++)this.prop(`sign`,142-e*40,-262-e*26,0);for(let e of b2.flatMap(e=>e.pins)){this.prop(`pin`,0,0,0);let e=this.props.at(-1);e.home.y=e.pos.y=-90}}update(e,t){if(e=Math.min(e,.1),this.time+=e,this.modeT+=e,this.mode!==`replay`&&(this.updateCows(e),this.updateProps(e)),this.mode===`replay`){let t=this.history.length-1-this.crashAge,n=this.replayI;this.replayI+=e*60*.85;for(let e=Math.floor(n)+1;e<=Math.min(this.replayI,this.history.length-1);e++)for(let t of this.history[e].hits)this.emit({type:`prop`,pos:t});n<t&&this.replayI>=t&&this.emit({type:`boom`,pos:this.crashPos.clone()}),this.replayI>=this.history.length-1&&this.respawn();return}this.updateTraffic(e);let n=this.duel;n?.spec.meets&&(n.cars=this.traffic.filter(e=>e.way&&!e.way.gone&&e.knocked<=0).map(e=>({s:e.s,lane:e.way.lane,v:e.v*e.dir,half:e.hl,wide:e.kind===2?1.1:.92})));let r=n?.drives(e,this.car);for(this.acc+=e;this.acc>=rv;){this.acc-=rv;let e=this.mode===`crash`?p6:this.eventPhase===`done`?{...t,throttle:0,brake:this.car.speed>1?.8:0,hand:this.car.speed<=1}:this.eventPhase===`grid`?{...t,throttle:0,brake:0,steer:0,hand:!0}:t,i=this.car.airTime,a=this.car.onLoop;if(this.car.broken=this.mode===`crash`,this.car.step(e),this.grace=Math.max(0,this.grace-rv),this.hitTraffic(this.car),n&&(n.foes.forEach((e,t)=>e.car.step(r[t])),this.hitRivals(n),n.spec.meets&&n.out===0&&n.calm===0&&this.hitTraffic(n.car)),this.pipe?this.pipe.step(this.car,rv,this.mode===`drive`):this.tube.follow(this.car,rv),this.mode===`drive`&&this.rules(i,a),this.leap&&this.mode===`drive`&&this.leap.step(this.car,rv),this.mode===`drive`&&this.fish?.step(this.car,rv),this.bowl){this.bowl.step(this.car,rv);for(let e of this.bowl.struck.splice(0))this.emit({type:`prop`,pos:e})}this.car.impact=0}if(this.snapT+=e,this.snapT>=1/60&&(this.snapT%=1/60,this.record()),this.herd)this.updateHerd(e);else if(this.fish)this.updateFish(e);else if(this.bowl)this.updateBowl(e);else if(this.pipe)this.updatePipe(e);else if(this.leap)this.updateLeap(e);else if(n){this.updateDuel(e);for(let e of n.foes)e.car.impact=0}else this.mode===`drive`&&this.updateRace(e);this.give(),this.mode===`crash`&&this.modeT>1.3&&this.setMode(`replay`);let i=this.free&&this.mode===`drive`&&Math.abs(this.car.speed)<1.2?this.bays.find(e=>yy(e,this.car.pos))??null:null;this.stopT=i?this.stopT+e:0,this.stop=this.stopT>.25?i:null,this.free&&this.mode===`drive`&&this.find()}get free(){return!this.demo&&!this.timed&&!this.duel&&!this.leap&&!this.herd&&!this.fish&&!this.bowl&&!this.pipe}get gates(){return this.duel||this.leap||this.herd||this.fish||this.bowl||this.pipe?null:this.race?.route??(this.timed?this.course:null)}get alpha(){return this.acc/rv}setMode(e){this.mode=e,this.modeT=0,e===`replay`&&(this.replayI=Math.max(0,this.history.length-330))}crashAge=0;get exploded(){return this.mode===`crash`||this.mode===`replay`&&this.replayI>=this.history.length-1-this.crashAge}record(){this.mode===`crash`&&this.crashAge++;let e=this.history.at(-1);this.history.push({props:this.props.map((t,n)=>{let r=e?.props[n];return r&&r.p.equals(t.pos)&&r.q.equals(t.quat)?r:{p:t.pos.clone(),q:t.quat.clone()}}),cows:this.cows.map(e=>({...e})),signs:this.signs.map(e=>e.down),hits:this.hits.splice(0),car:{p:this.car.pos.clone(),q:this.car.quat.clone(),stop:this.car.braking},jets:this.car.jets.level,steer:this.car.steer,spin:this.car.wheels[0].spin,v:this.car.speed,traffic:this.traffic.map(e=>({p:e.pos.clone(),q:e.quat.clone(),stop:e.stop>0})),foes:this.duel?this.duel.foes.map(e=>({p:e.car.pos.clone(),q:e.car.quat.clone(),stop:e.car.braking})):[]}),this.history.length>420&&this.history.shift()}rules(e,t){let n=this.car,r=n.wheels.find(e=>e.contact);n.nose&&n.impact>9&&(this.noseDive=!0);let i=this.climb;if(n.onLoop&&(!t&&!i.over&&(i.v=n.speed,i.told=!1),n.up.y<.6&&(i.over=!0)),r&&n.up.y>.8&&(i.over=!1),i.over&&i.v<this.overKph/3.6&&!this.leap&&(n.impact>9?this.stalled=!0:n.onLoop&&!i.told&&n.vel.dot(n.fwd)<-1&&(i.told=!0,this.tooSlow())),this.world.inGap(n.pos)){this.crash(12);return}if(n.wet){this.crash(12),this.emit({type:`splash`,pos:n.pos.clone()});return}if(n.impact>9||n.stuckT>1.2){this.crash(n.impact);return}if(n.impact>1.5&&this.emit({type:`bump`,force:n.impact}),r?.hit.frame&&n.up.y>.8&&r.hit.frame.kind!==`ramp`&&r.hit.frame.kind!==`loop`&&this.noteRoad(r.hit.frame),n.airTime>0?this.airPeak=Math.max(this.airPeak,n.airTime):e>0&&(this.airPeak>.25&&this.emit({type:`land`,force:this.airPeak}),this.airPeak>.7&&this.addScore(`JUMP ${this.airPeak.toFixed(1)} SEC`,Math.round(this.airPeak*100)*5),this.airPeak=0),n.onLoop&&n.up.y<-.85&&(this.loopRide=1),this.loopRide&&!n.onLoop&&!t&&n.up.y>.95&&n.grounded===4&&(this.loopRide=0,this.addScore(`LOOP`,1e3)),n.airTime>.5&&(this.loopRide=0),!this.timed)return;let a=this.course,o=this.world.course.routes[a][0],s=g6.subVectors(n.pos,o.p),c=s.dot(o.t),l=this.prevA[a],u=Math.abs(s.dot(o.r))<9&&Math.abs(s.y)<5,d=s.length()>40;u&&l<0&&l>-6&&c>=0&&c<6&&this.armed&&this.crossLine(a),this.prevA[a]=u?c:NaN,d&&(this.armed=!0)}fastest(e){return t_.reduce((t,n)=>{let r=this.bests[n][e];return r!==void 0&&(!t||r<t.t)?{t:r,car:n}:t},null)}wonBy(e){let t=Eg[e].from;if(t===`stunts`)return`A MEDAL IN EVERY STUNT IN FREE`;if(t===`all`)return`ALL EVENTS AND EXTRAS IN FREE`;let n=t&&this.bays.find(e=>e.name===t);return n?`${n.extra?`MEDAL AT`:`WIN`} ${n.title} IN FREE`:``}addScore(e,t){this.timed&&!this.over&&(this.score+=t,this.emit({type:`score`,text:e,pts:t}))}roadIndex=new Map;lanesOf=null;get lanes(){if(!this.lanesOf){let e=this.world.course.roads,t=t=>e.find(e=>e.name===t).frames,n=[`works`,`weir`];this.lanesOf=[...e.filter(e=>!n.includes(e.name)),{frames:[...t(`works`),...this.tube.road,...t(`weir`)]}]}return this.lanesOf}noteRoad(e){if(!this.roadIndex.size)for(let e of this.lanes)e.frames.forEach((t,n)=>this.roadIndex.set(t,{frames:e.frames,i:n}));let t=this.roadIndex.get(e);t&&(this.lastRoad={...t,dir:this.car.fwd.dot(e.t)>=0?1:-1})}crash(e){this.mode===`drive`&&this.eventPhase!==`done`&&(this.crashPos.copy(this.car.pos),this.crashAge=0,this.race&&this.race.crashes++,this.leap?.crashed(),this.fish?.crashed(),this.pipe&&this.pipe.wrecks++,this.emit({type:`crash`,pos:this.car.pos.clone(),force:e}),this.setMode(`crash`))}respawn(){if(this.herd)return this.herdSpot();if(this.pipe)return this.pipeSpot(this.pipe.back());if(this.bowl){let{x:e,z:t}=this.car.pos,n=this.car.fwd,r=x2;return this.bowlSpot(H(e,r.x0,r.x1),H(t,r.z0,r.z1),Math.atan2(n.z,n.x))}if(this.leap){let e=this.leap;if(this.mode===`drive`&&e.pending)return;let t=this.ri=this.safe=e.back(this.safe),n=e.line[t];this.lost=0,this.putBack(n,1),this.car.place(n.p.clone(),n.t,n.u,12);return}if(this.duel){let e=this.duel,t=this.safe=e.back(this.safe);this.lost=0,this.putBack(e.route[t],1),this.grace=.8,e.me.i=t;let n=e.route[t].s;for(let e of this.traffic)e.way&&(e.knocked>0||e.s>n-15&&e.s<n+70)&&(e.way.gone=!0,e.knocked=0,this.placeTraffic(e));return}let e=this.race;if(e){let t=this.world.course.routes[e.route],n=t.length-1,r=this.cpI[e.route],i=this.safe;!e.pre&&e.cp>=r.length&&i<n/2&&(i=n),e.pre?i<n/2&&(i=t.findIndex(e=>e.s>t[n].s-45)):i=H(i,2,(r[e.cp]??n)-12);let a=e=>{let r=t[Math.min(e,n)];return r.kind===`ramp`||r.kind===`loop`};for(;i>2&&Array.from({length:28},(e,t)=>i+t).some(a);)i--;return this.ri=this.safe=i,this.lost=0,this.putBack(t[i],1)}let t=this.lastRoad;if(!t||t.frames[t.i].p.distanceTo(this.car.pos)>250){let e=1/0;for(let n of this.lanes)n.frames.forEach((r,i)=>{let a=r.p.distanceToSquared(this.car.pos);a<e&&r.kind!==`ramp`&&r.kind!==`loop`&&(e=a,t={frames:n.frames,i,dir:this.car.fwd.dot(r.t)>=0?1:-1})})}let{frames:n,dir:r}=t,i=t.i,a=n.length,o=()=>{i=H(i-r,0,a-1)},s=e=>{let t=n[e];return!!t&&(t.kind===`ramp`||t.kind===`loop`||t.gap)};for(;(s(i)||Array.from({length:28},(e,t)=>i+t*r).some(s))&&i>0&&i<a-1;)o();(n[i-r]?.gap||n[i-2*r]?.gap)&&(i=H(i+3*r,0,a-1)),this.putBack(n[i],r)}get overKph(){return this.tube.twisting?c3.kph:100}tooSlow(){this.emit({type:`msg`,text:`TOO SLOW!`,sub:this.tube.twisting?`${this.overKph} KPH OR MORE`:`LOOPS: 100 KPH OR MORE`,tone:`bad`})}putBack(e,t){this.fish?.stack.settle();let n=e.kind===`dirt`||this.tube.on(e)?0:2.8,r=e.t.clone().multiplyScalar(t),i=e.r.clone().multiplyScalar(t);this.car.place(e.p.clone().addScaledVector(i,n),r,e.u);for(let e of this.traffic)!e.way&&e.pos.distanceTo(this.car.pos)<40&&(e.s+=140*e.dir,this.placeTraffic(e));this.grace=2,this.history.length=0,this.hits.length=0,this.airPeak=0,this.loopRide=0,this.prevA={},this.setMode(`drive`),this.emit({type:`respawn`}),this.noseDive&&(this.noseDive=!1,this.emit({type:`msg`,text:`TOO FAST!`,sub:`TAKE JUMPS UNDER ${this.car.firm>1?140:120} KPH`,tone:`bad`})),this.climb.over=!1,this.stalled&&(this.stalled=!1,this.tooSlow())}crossLine(e){if(this.armed=!1,this.demo||this.over)return;let t=this.race;if(t){if(!t.pre&&t.cp>=this.cps[e].length){this.laps++,this.addScore(`LAP BONUS`,Math.round(this.world.course.routes[e].at(-1).s)+Math.floor(t.left)*100);let n=t.t,r=this.best[e],i=t.duel===e&&n<this.rivalTime(e),a=n<=this.par[e].qualify;if((r===void 0||n<r)&&(this.best[e]=n),t.duel===e?(i&&(this.rivalWins[e]++,this.addScore(`CHALLENGER BEATEN`,5e3)),this.emit({type:`finish`,win:i}),i&&this.laps<this.lapsDue&&this.emit({type:`msg`,text:`EXTRA LAP!`,sub:`${o6(n)}  THE NEXT ONE IS FASTER`,tone:`good`})):(this.emit({type:`finish`,win:a}),this.emit({type:`msg`,text:a?`QUALIFIED!`:`FINAL LAP`,sub:a?`${o6(n)}  RACE THE CHALLENGER`:`${o6(n)}  NOT QUALIFIED`,tone:a?`good`:`info`})),this.laps>=this.lapsDue){this.over=!0,this.finished=n;return}this.race={t:0,left:this.legTime(e,0),cp:0,route:e,duel:a?e:null,crashes:0}}else(t.pre||t.t>20)&&(this.race={t:0,left:t.pre?this.legTime(e,0):t.left,cp:0,route:e,duel:null,crashes:0},this.course=e,this.ri=this.safe=0,this.emit({type:`start`}),this.emit({type:`msg`,text:`GO!`,sub:u6[e],tone:`info`}))}}follow(e,t){let n=1/0,r=this.ri;for(let t=Math.max(0,this.ri-20);t<Math.min(e.length,this.ri+60);t++){let i=e[t].p.distanceToSquared(this.car.pos);i<n&&(n=i,r=t)}this.ri=r;let i=e[r],a=g6.subVectors(this.car.pos,i.p);this.car.grounded>=2&&Math.abs(a.dot(i.r))<i.hw+1&&Math.abs(a.dot(i.u))<2.5&&(this.safe=r),this.lost=n>5625?this.lost+t:0}navigate(e,t){let n=this.world.course.routes[t],r=n.length-1,i=e=>n[e].p.distanceToSquared(this.car.pos),a=1/0,o=this.ri,s=(e,t,n)=>{for(let s=e;s<t;s+=n){let e=(s%r+r)%r,t=i(e);t<a&&(a=t,o=e)}};s(this.ri-6,this.ri+16,1),a>2025&&s(0,r,4),this.ri=o;let c=n[o],l=g6.subVectors(this.car.pos,c.p);this.car.grounded>=2&&Math.abs(l.dot(c.r))<c.hw+1&&Math.abs(l.dot(c.u))<2.5&&(this.safe=o),this.lost=a>3600?this.lost+e:0;let u=n[r].s;this.turn=null;for(let e of this.world.course.turns[t]){let t=(e.s-n[o].s+u)%u;t<170?this.turn={way:e.way,dist:t}:t>u-25&&(this.turn={way:e.way,dist:0})}}get lead(){let e=this.race;if(!e?.duel)return null;let t=this.world.course.routes[e.duel],n=this.rivalT[e.duel],r=t.length-1,i=t[r].s,a=this.rivalTime(e.duel),o=t[this.ri],s=this.car.pos.clone().sub(o.p),c=o.s+H(s.dot(o.t),-6,6);!e.cp&&c>i/2?c-=i:e.cp>=this.cps[e.duel].length&&c<i/2&&(c+=i);let l=(e,t)=>{let n=0,i=r;for(;i-n>1;){let r=n+i>>1;e[r]<=t?n=r:i=r}return[n,i,H((t-e[n])/(e[i]-e[n]||1),0,1)]},[u,d,f]=l(t.map(e=>e.s),c),p=e.t/a,[m,h,g]=l(n,p);return{sec:(n[u]+(n[d]-n[u])*f)*a-e.t,m:p<1?c-(t[m].s+(t[h].s-t[m].s)*g):null,side:-1.8-s.dot(o.r)}}rivalTime(e){return this.par[e].rival*r6.step**this.rivalWins[e]}updateRace(e){let t=this.race;if(this.rival=null,!t||this.over){this.turn=null,this.lost=0;return}t.t+=e,t.left-=e;let n=t.route,r=this.cps[n][t.cp];if(this.navigate(e,n),r&&!t.pre){let e=g6.subVectors(this.car.pos,r.p),i=e.dot(r.t);if(i>-2&&i<8&&Math.abs(e.dot(r.r))<14&&Math.abs(e.y)<9&&this.car.vel.dot(r.t)>0){t.cp++;let e=this.legTime(n,t.cp);t.left+=e,this.addScore(`CHECKPOINT`,500),this.emit({type:`checkpoint`}),this.emit({type:`msg`,text:`EXTENDED TIME`,sub:`+${e} SEC`,tone:`good`})}}if(t.left<=0)t.left=0,this.over=!0,this.emit({type:`timeup`});else if(t.duel){let e=this.world.course.routes[t.duel],n=this.rivalT[t.duel],r=t.t/this.rivalTime(t.duel);if(r<1){let t=0,i=n.length-1;for(;i-t>1;){let e=t+i>>1;n[e]<=r?t=e:i=e}let a=e[t],o=e[i],s=(r-n[t])/(n[i]-n[t]||1),c={pos:new I().lerpVectors(a.p,o.p,s),quat:new we,gap:0},l=g6.lerpVectors(a.t,o.t,s).normalize(),u=_6.lerpVectors(a.u,o.u,s),d=v6.crossVectors(l,u).normalize();bv(c.quat,l,u.crossVectors(d,l).normalize(),d),c.pos.addScaledVector(u,.02).addScaledVector(d,-1.8),this.rival=c}}}updateTraffic(e){for(let t of this.traffic){if(t.knocked>0){t.knocked-=e,t.vel.y-=9.8*e,t.pos.addScaledVector(t.vel,e);let n=this.groundY(t.pos.x,t.pos.z,3);if(t.pos.y<n){t.pos.y=n,t.vel.y=Math.abs(t.vel.y)*.25;let r=1-Sh(1.8,e);t.vel.x*=r,t.vel.z*=r,t.ang.multiplyScalar(r)}x6.setFromAxisAngle(g6.set(0,1,0),t.ang.y*e),t.quat.premultiply(x6),t.knocked<=0&&t.pos.distanceTo(this.car.pos)<160&&(t.knocked=.5),t.knocked<=0&&(t.v=t.cruise,t.way&&(t.way.gone=!0),this.placeTraffic(t));continue}if(t.way&&!this.duel&&t.pos.distanceTo(this.car.pos)>260&&this.unstage(t,260),t.way){if(t.way.gone)continue;let e=this.duel;if(e&&Math.max(e.me.s,e.it.s)<t.way.go)continue}let n=t.way&&Number.isFinite(t.way.end)?Math.min(t.cruise,Math.max(0,(t.way.end-t.s)*t.dir)*.5):t.cruise,r=(e,r)=>{let i=g6.subVectors(e,t.pos),a=i.dot(t.fwd);a>0&&a<10+t.v*1.3&&Math.abs(i.x*-t.fwd.z+i.z*t.fwd.x)<2&&(n=Math.min(n,Math.max(0,r+(a-9)*.6)))};for(let e of this.traffic)e!==t&&e.dir===t.dir&&!e.knocked&&!e.way==!t.way&&r(e.pos,e.v);r(this.car.pos,Math.max(0,this.car.vel.dot(t.fwd))),this.duel&&t.way&&r(this.duel.car.pos,Math.max(0,this.duel.car.vel.dot(t.fwd)));let i=t.v;t.v+=H(n-t.v,-9*e,3*e),t.stop=i-t.v>1.5*e||t.v<.5&&n<.5?.25:Math.max(0,t.stop-e),t.s+=t.v*t.dir*e,this.placeTraffic(t),(this.duel?.spec.quiet||(this.duel?.spec.meets||this.duel?.spec.pack)&&!t.way&&t.pos.distanceToSquared(this.duel.route[60].p)<420**2)&&(t.pos.y=-90)}}hitTraffic(e){let t=e===this.car;for(let n of this.traffic){g6.subVectors(n.pos,e.pos);let r=g6.lengthSq();if(r>64){let r=t?this.nearMiss.get(n):void 0;r!==void 0&&(this.nearMiss.delete(n),this.mode===`drive`&&r<2.6&&!n.knocked&&_6.subVectors(n.vel,e.vel).length()>22&&this.addScore(`NEAR MISS`,150));continue}if(Math.abs(g6.y)>2.2||(t&&this.nearMiss.set(n,Math.min(this.nearMiss.get(n)??99,Math.sqrt(r))),!f6(e.pos,e.fwd,2.05,.88,n.pos,_6.set(1,0,0).applyQuaternion(n.quat),n.hl,.95,y6))||t&&this.grace>0)continue;let i=-v6.subVectors(e.vel,n.vel).dot(y6);if(e.pos.addScaledVector(y6,.02),i<=0)continue;let a=e.heavy,o=i*1.25*1300*.55*(2*a/(1+a));e.impulse(b6.copy(y6).multiplyScalar(o/a),_6.copy(y6).multiplyScalar(-1.4).add(v6.set(0,.1,0))),n.vel.addScaledVector(y6,-o/1300).add(v6.set(0,Math.min(3,i*.12),0)),n.ang.y=(Math.random()-.5)*i*.35,n.knocked=5,t?i>9*a&&this.mode===`drive`?this.crash(i):this.emit({type:`bump`,force:i}):i>9*a&&(e.impact=Math.max(e.impact,i))}}updateCows(e){let t=this.car,n=t.vel.length();for(let r of this.cows){let i=r.x-t.pos.x,a=r.z-t.pos.z,o=Math.hypot(i,a);if(r.t-=e,r.mooT-=e,r.callT-=e,r.phase+=e*(r.state===`flee`?14:r.state===`walk`?5:1),r.mooT<0&&(r.mooT=7+Math.random()*14,r.callT=2.6,o<70&&this.emit({type:`moo`,pos:new I(r.x,r.y+1,r.z),scared:!1})),r.state===`air`){r.vy-=14*e,r.x+=r.vx*e,r.z+=r.vz*e,r.y+=r.vy*e,r.heading+=e*5,r.y<=this.groundY(r.x,r.z,3)&&(r.state=`flee`,r.t=3);continue}if(o<3&&Math.abs(t.pos.y-r.y)<2.5&&n>1&&this.mode===`drive`){let e=g6.set(-i,0,-a).normalize();r.vx=t.vel.x*.55-e.x*3,r.vz=t.vel.z*.55-e.z*3,r.vy=H(3+n*.22,3,11),r.state=`air`,r.y+=.3,t.vel.multiplyScalar(.6),this.emit({type:`moo`,pos:new I(r.x,r.y,r.z),scared:!0}),this.emit({type:`bump`,force:Math.min(8,n*.3)}),this.addScore(r.golden?`GOLDEN COW`:`MOO!`,r.golden?3e3:50);continue}o<13&&n>5&&r.state!==`flee`&&!this.herd?.has(r)&&(r.state=`flee`,r.t=1.8,this.emit({type:`moo`,pos:new I(r.x,r.y+1,r.z),scared:!0}));let s=this.herd?.has(r);if(s){this.herd.move(s,t,e),r.y=this.groundY(r.x,r.z,3);continue}let c=0;if(r.state===`flee`)c=5.5,r.heading+=d6(Math.atan2(a,i)-r.heading)*Sh(5,e),r.t<0&&(r.state=`graze`,r.t=3);else if(r.state===`walk`)c=.8,r.t<0&&(r.state=`graze`,r.t=4+Math.random()*8);else if(r.t<0){r.state=`walk`,r.t=2+Math.random()*5;let e=r.home[0]-r.x,t=r.home[1]-r.z;r.heading=Math.hypot(e,t)>r.home[2]?Math.atan2(t,e):Math.random()*6.28}let l=r.x+Math.cos(r.heading)*c*e,u=r.z+Math.sin(r.heading)*c*e,d=r.x+Math.cos(r.heading)*1.6,f=r.z+Math.sin(r.heading)*1.6;c>0&&this.groundY(d,f)>this.world.height(d,f)+1.6?r.heading+=2.2:(r.x=l,r.z=u),r.y=this.groundY(r.x,r.z,3)}}horn(){this.emit({type:`horn`}),this.herd?.horn(this.car),this.cows.filter(e=>Math.hypot(e.x-this.car.pos.x,e.z-this.car.pos.z)<60).slice(0,4).forEach((e,t)=>{e.mooT=.25+t*.22})}updateProps(e){let t=this.car;for(let n of this.signs){let r=g6.subVectors(n.p,t.pos);n.down?(n.age+=e,n.age>30&&r.lengthSq()>200**2&&(n.down=!1)):Math.abs(r.x)>5||Math.abs(r.z)>5||Math.abs(r.y)>3||Math.abs(r.dot(t.fwd))>2.2||Math.abs(r.dot(t.right))>1.5||t.vel.lengthSq()<1||(n.down=!0,n.age=0,t.vel.multiplyScalar(.97),this.emit({type:`prop`,pos:n.p.clone()}))}for(let e of Object.keys(this.duelPosts)){let t=this.duel?.name!==e;if(this.duelPosts[e][0].off!==t)for(let n of this.duelPosts[e])n.off=t}if(this.penPosts[0].off===!!this.herd)for(let e of this.penPosts)e.off=!this.herd;for(let e of wg)if(this.posts[e][0].off!==(this.gates!==e))for(let t of this.posts[e])t.off=this.gates!==e;for(let n of this.props)if(n.kind!==`pin`&&n.kind!==`rig`){if(n.live){n.vel.y-=9.8*e,n.pos.addScaledVector(n.vel,e);let t=n.ang.length();t>.01&&n.quat.premultiply(x6.setFromAxisAngle(g6.copy(n.ang).multiplyScalar(1/t),t*e));let r=this.groundY(n.pos.x,n.pos.z,3)+n.r*.4;if(n.pos.y<r){n.pos.y=r,n.vel.y=Math.abs(n.vel.y)*.35;let t=1-Sh(3,e);n.vel.x*=t,n.vel.z*=t,n.ang.multiplyScalar(t),n.vel.length()<.6&&(n.live=!1)}}else{let r=g6.subVectors(n.pos,t.pos);if(Math.abs(r.x)>5||Math.abs(r.z)>5||Math.abs(r.y)>2){n.t>0&&(n.t-=e)<=0&&r.length()>120?(n.pos.copy(n.home),n.quat.copy(n.homeQ)):n.t>0&&n.t<1&&(n.t=1);continue}if(Math.abs(r.dot(t.fwd))>2.1+n.r*.6||Math.abs(r.dot(t.right))>.9+n.r*.7)continue;let i=t.vel.length();if(i<1)continue;n.live=!0,n.t=40,n.vel.copy(t.vel).multiplyScalar(.75+Math.random()*.25),n.vel.y+=1.5+i*.14,n.vel.addScaledVector(t.right,(Math.random()-.5)*6+Math.sign(r.dot(t.right))*2),n.ang.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(i*.7),t.vel.multiplyScalar(n.kind===`bale`?.93:.98),this.emit({type:`prop`,pos:n.pos.clone()})}}}},o6=e=>`${Math.floor(e/60)}:${(e%60).toFixed(2).padStart(5,`0`)}`,s6=8.6,c6=(e,t)=>[-1,1].every(n=>{let r=t.p.clone().addScaledVector(t.r,n*8.6);return e.roads.every(e=>e.frames.every(e=>Math.abs(e.p.y-r.y)>8||Math.hypot(e.p.x-r.x,e.p.z-r.z)>e.hw+1.5))})&&[...e.forks.map(e=>e.f),...Object.values(e.routes).map(e=>e[0])].every(e=>e.p.distanceTo(t.p)>35),l6=()=>({harvest:0,quarry:0,harbor:0,tour:0}),u6={harvest:`HARVEST LOOP`,quarry:`ROCK & WATER`,harbor:`HARBOR LIGHTS`,tour:`COUNTY TOUR`},d6=e=>Math.atan2(Math.sin(e),Math.cos(e));function f6(e,t,n,r,i,a,o,s,c){let l=e.x-i.x,u=e.z-i.z,d=1/0;for(let[e,i]of[[t,0],[t,1],[a,0],[a,1]]){let f=Math.hypot(e.x,e.z)||1,p=i?-e.z/f:e.x/f,m=i?e.x/f:e.z/f,h=(e,t,n)=>{let r=Math.hypot(e.x,e.z)||1;return Math.abs((e.x*p+e.z*m)/r)*t+Math.abs((-e.z*p+e.x*m)/r)*n},g=l*p+u*m,_=h(t,n,r)+h(a,o,s)-Math.abs(g);if(_<=0)return!1;if(_<d){d=_;let e=g>=0?1:-1;c.set(p*e,0,m*e)}}return!0}var p6={steer:0,throttle:0,brake:.25,hand:!1},m6=new I(0,-1,0),h6={t:0,n:new I,surf:0,frame:null,ground:!1},g6=new I,_6=new I,v6=new I,y6=new I,b6=new I,x6=new we,S6=.05,C6=.12,w6=.12,T6=e=>e<.03?0:w6+.88*H(e,0,1),E6=class{on=!0;kicks=[];wait=0;going=!1;t=0;gear=1;out;stop;constructor(e,t){this.out=e,this.stop=t}kick(e,t,n){this.on&&(this.kicks.push({strong:H(e,0,1),weak:H(t,0,1),t:0,len:n}),this.kicks.length>12&&this.kicks.shift(),this.wait=0)}crash(){this.kick(1,1,.9)}bump(e){let t=H(e/12,.1,1);this.kick(t,t*.6,.12+t*.2)}land(e){let t=H(.2+e*.45,0,1);this.kick(t,t*.4,.12+t*.22)}prop(){this.kick(.35,.6,.14)}tick(e=.4){this.kick(0,e,.1)}quiet(){this.kicks.length=0,this.going&&(this.going=!1,this.stop())}steady(e){if(!e.active)return[0,0];if(e.air)return[0,.45*(e.jets??0)];let t=H(e.speed/25,0,1),n=.6+.25*Math.sin(this.t*23)+.15*Math.sin(this.t*37.7);return[Math.max(e.soft*t*n*.5,e.loop?.12*t:0),H((e.slip-.2)/.8,0,1)*H(e.speed/8,0,1)*(1-e.soft*.7)*.55]}update(e,t,n=!1){if(!this.on||n)return this.quiet();this.t+=e,t.active&&t.gear!==this.gear&&t.gear>0&&this.gear>0&&this.kick(0,.3,.07),this.gear=t.gear;let[r,i]=this.steady(t);for(let t of this.kicks){let n=1-t.t/t.len;r=Math.max(r,t.strong*n),i=Math.max(i,t.weak*n),t.t+=e}this.kicks=this.kicks.filter(e=>e.t<e.len),(this.wait-=e)>0||(this.wait=S6,r=T6(r),i=T6(i),r||i?(this.going=!0,this.out(r,i,C6*1e3)):this.going&&(this.going=!1,this.stop()))}},q=e=>new B(e),J=new _o(1,1,1);function eb(e,t,n){let r=e=>[[e[2],-e[1]],[e[3],-e[1]],[e[3],e[1]],[e[2],e[1]]].map(([t,n])=>new I(e[0],t,n));for(let i=0;i<t.length-1;i++){let a=r(t[i]),o=r(t[i+1]);for(let t=0;t<4;t++)e.quad(a[t],a[(t+1)%4],o[(t+1)%4],o[t],n(i,t))}let i=r(t[0]),a=r(t[t.length-1]);e.quad(i[3],i[2],i[1],i[0],n(-1,0)),e.quad(a[0],a[1],a[2],a[3],n(-2,0))}var tb=0xfff4c8,nb=0xff2a20,rb=(e,t,n,r=.33,i=.26)=>{e.geo(new vo(r,r,i,10),K(t,r,n,0,0,Math.PI/2),q(1842722)),e.geo(new vo(r*.55,r*.55,i+.03,6),K(t,r,n,0,0,Math.PI/2),q(0xc9ced4))};function ib(){let e=new T1;return e.geo(new vo(.33,.33,.27,12),K(0,0,0,0,0,Math.PI/2),q(1842722)),e.geo(new vo(.2,.2,.3,5),K(0,0,0,0,0,Math.PI/2),q(0xd5dae0)),e.build()}function ab(e,t=!1){let n=new T1,r=q(e),i=r.clone().multiplyScalar(.72),a=q(2371644),o=q(1711136);eb(n,[[-2.12,.8,.36,.86],[-1.7,.92,.22,.9],[-.6,.93,.2,.84],[.7,.92,.2,.74],[1.7,.88,.22,.6],[2.15,.76,.28,.48]],(e,t)=>t===3?o:t===1?r:e===-2?i:e===-1?o:r);let s=[-1.45,.7,.86],c=[-.55,.6,1.2],l=[.05,.6,1.2],u=[.95,.74,.74],d=(e,t)=>new I(e[0],e[2],e[1]*t);n.quad(d(l,-1),d(l,1),d(u,1),d(u,-1),a),n.quad(d(c,-1),d(c,1),d(l,1),d(l,-1),r),n.quad(d(s,-1),d(s,1),d(c,1),d(c,-1),i);for(let e of[-1,1])n.quad(d(s,e),d(c,e),d(l,e),d(u,e),a);n.geo(J,K(-2,1.06,0,0,0,0,.34,.06,1.7),i);for(let e of[-1,1])n.geo(J,K(-1.95,.95,e*.6,0,0,0,.14,.2,.08),i);for(let e of[-1,1])n.geo(J,K(-2.13,.7,e*.52,0,0,0,.06,.16,.42),q(nb)),n.geo(J,K(2.02,.5,e*.55,0,0,0,.2,.09,.32),q(tb)),n.geo(J,K(.55,.86,e*.95,0,0,0,.18,.13,.2),i),n.geo(J,K(-.75,.55,e*.935,0,0,0,.6,.22,.03),o);if(n.geo(J,K(-2.14,.5,0,0,0,0,.04,.14,.42),q(0xf0f0f0)),t)for(let e of[1.3,-1.25])for(let t of[-1,1])rb(n,e,t*.8);return n.build()}var ob=(e,t,n,r,i,a=.62)=>{for(let o of[-1,1])e.geo(J,K(t,r,o*i,0,0,0,.1,.2,.28),q(tb)),e.geo(J,K(n,a,o*.72,0,0,0,.06,.3,.16),q(nb));e.geo(J,K(n-.01,.42,0,0,0,0,.04,.14,.42),q(0xf0f0f0))},sb=e=>{for(let t of[1.3,-1.25])for(let n of[-1,1])rb(e,t,n*.8)},cb={taxi:function(e,t=!1){let n=new T1,r=q(e),i=r.clone().multiplyScalar(.75),a=q(2371644),o=q(1711136),s=q(0xf4f0e4);eb(n,[[-2.15,.8,.34,.9],[-1.85,.9,.24,.94],[1.5,.9,.24,.88],[2.15,.8,.3,.72]],(e,t)=>t===3?o:e<0?i:r),eb(n,[[-1.6,.8,.9,.95],[-1.05,.66,.9,1.36],[.25,.66,.9,1.36],[1,.8,.86,.9]],(e,t)=>t===1&&e===1?r:a),n.geo(J,K(-.4,1.47,0,0,0,0,.3,.2,.9),s),n.geo(J,K(-.4,1.47,0,0,0,0,.32,.07,.6),o);for(let e of[-1,1]){for(let t=0;t<10;t++)n.geo(J,K(-1.35+t*.28,t%2?.62:.74,e*.905,0,0,0,.28,.12,.02),o);n.geo(J,K(-2.16,.72,e*.58,0,0,0,.06,.18,.3),q(nb)),n.geo(J,K(2.12,.6,e*.56,0,0,0,.12,.16,.3),q(tb))}if(n.geo(J,K(-2.17,.5,0,0,0,0,.04,.14,.42),s),t)for(let e of[1.3,-1.25])for(let t of[-1,1])rb(n,e,t*.8);return n.build()},pickup:function(e,t=!1){let n=new T1,r=q(e),i=r.clone().multiplyScalar(.72),a=q(2371644),o=q(1711136),s=q(0xe8dcc0);eb(n,[[-2.15,.88,.42,.72],[.5,.92,.4,.74],[.6,.92,.4,1.02],[2,.88,.4,.96],[2.15,.82,.44,.84]],(e,t)=>t===3||e===-2?o:e<0?i:r);for(let e of[-1,1])n.geo(J,K(-1.2,.88,e*.86,0,0,0,1.9,.36,.1),r);n.geo(J,K(-2.1,.88,0,0,0,0,.1,.36,1.72),i),eb(n,[[-.35,.8,.72,1.66],[.35,.74,.72,1.68],[.95,.84,.72,1.02]],(e,t)=>t===1&&e===0?r:a),n.geo(J,K(0,1.7,0,0,0,0,.8,.07,1.6),r),n.geo(J,K(-1.45,1.05,.05,0,0,0,.95,.6,1.3),q(0xdcb550)),n.geo(J,K(-1.45,1.06,.05,0,0,0,.12,.62,1.32),q(0x9a7428)),n.geo(J,K(2.12,1.05,0,0,0,0,.1,.1,1),s);for(let e of[-1,1])n.geo(new yo(.07,.5,5),K(2.12,1.26,e*.55,0,0,0),s);return n.geo(J,K(2.18,.5,0,0,0,0,.1,.16,1.7),q(0xc8ccd4)),ob(n,2.14,-2.17,.74,.62),t&&sb(n),n.build()},van:function(e,t=!1){let n=new T1,r=q(e),i=q(0xf4f0e4),a=q(2371644),o=q(1711136),s=q(4749488);eb(n,[[-2.15,.9,.34,.95],[1.9,.92,.34,.95],[2.15,.86,.38,.9]],(e,t)=>t===3?o:r),eb(n,[[-2.13,.88,.95,2.1],[.85,.88,.95,2.1]],()=>i),eb(n,[[.85,.86,.95,2.02],[1.35,.8,.95,1.9],[1.98,.86,.92,.98]],(e,t)=>e===1||t!==1?a:r),n.geo(J,K(-.65,2.12,0,0,0,0,2.9,.08,1.7),r);for(let e of[-1,1]){let t=e*.89;n.geo(new vo(.5,.5,.04,10),K(-.4,1.5,t,0,0,Math.PI/2,1.5,1,.64),s),n.tri(...(e>0?[0,1,2]:[0,2,1]).map(n=>[new I(-.95,1.5,t+e*.02),new I(-1.6,1.82,t+e*.02),new I(-1.6,1.18,t+e*.02)][n]),s),n.geo(J,K(.06,1.58,e*.915,0,0,0,.12,.12,.02),i)}return n.geo(J,K(-2.15,1.5,0,0,0,0,.04,1,.06),o),n.geo(J,K(2.18,.45,0,0,0,0,.1,.18,1.75),i),ob(n,2.14,-2.17,.72,.62,.72),t&&sb(n),n.build()},rod:function(e,t=!1){let n=new T1,r=q(e),i=q(5929104),a=q(0xc8d0d8),o=q(0xd82a20),s=q(2764346);eb(n,[[-2.12,.62,.4,.78],[-1.7,.72,.28,.92],[.1,.68,.26,.86],[1.9,.42,.3,.7],[2.1,.36,.34,.66]],(e,t)=>e===-2?a:t===1&&e===2?s:r),eb(n,[[-1.55,.6,.86,.94],[-1.15,.52,.86,1.24],[-.4,.52,.86,1.22],[-.1,.6,.84,.88]],(e,t)=>t===1&&e===1?r:i),n.geo(J,K(.85,.9,0,0,0,0,.95,.34,.5),a),n.geo(J,K(.85,1.14,0,0,0,0,.6,.16,.34),q(8949920)),n.geo(J,K(1,1.28,0,0,0,0,.36,.16,.44),o);for(let e of[-1,1]){for(let t=0;t<4;t++)n.geo(J,K(.5+t*.24,.72,e*.62,0,0,0,.1,.1,.42),a);n.geo(J,K(-.2,.36,e*.84,0,0,0,1.7,.14,.14),a),n.geo(J,K(-1.25,.76,e*.82,0,0,0,.9,.08,.32),r),n.geo(J,K(1.3,.76,e*.78,0,0,0,.6,.06,.26),r),n.geo(J,K(-.75,.62,e*.715,0,0,0,1.7,.1,.03),o)}for(let e of[-1,1])n.geo(J,K(1.95,.62,e*.58,0,0,0,.16,.18,.18),q(tb)),n.geo(J,K(-2.14,.6,e*.44,0,0,0,.06,.16,.2),q(nb));return t&&sb(n),n.build()},dare:function(e,t=!1){let n=new T1,r=q(e),i=q(0xd82a20),a=q(2640048),o=q(2371644),s=q(1711136),c=q(0xb8c0c8),l=q(0xf0c020),u=(e,t,r,i,a,o,s=c,l=0)=>n.geo(J,K(e,t,r,0,l,0,i,a,o),s);eb(n,[[-2.1,.82,.44,.9],[-1.7,.92,.34,.96],[.6,.92,.34,.94],[1.75,.88,.36,.82],[2.08,.8,.42,.72]],(e,t)=>t===3?s:t===1&&e===2?r:e===-2?a:r),eb(n,[[-1.2,.7,.92,1],[-.95,.66,.92,1.3],[.2,.66,.92,1.3],[.75,.74,.9,.95]],(e,t)=>t===1&&e===1?i:o);for(let e of[-1,1])u(-.95,1.16,e*.7,.08,.56,.08),u(.24,1.16,e*.7,.08,.56,.08),u(-.35,1.45,e*.7,1.28,.08,.08),u(-1.5,1.2,e*.7,1.15,.07,.07,c,.5),u(-.2,.66,e*.925,2.6,.16,.03,i),u(-.2,.48,e*.925,2.6,.1,.03,a),n.geo(new vo(.27,.27,.04,12),K(-.3,.68,e*.935,0,0,Math.PI/2),s),n.geo(new vo(.22,.22,.06,12),K(-.3,.68,e*.935,0,0,Math.PI/2),l),u(1.2,.9,e*.3,1.5,.04,.2,e<0?i:a,-.13),u(-1.9,1.16,e*.6,.1,.5,.06,s),u(2.2,.66,e*.45,.08,.56,.08);u(-.95,1.45,0,.08,.08,1.4),u(.24,1.45,0,.08,.08,1.4),u(-1.86,1.42,0,.46,.06,1.84,i),u(2.2,.92,0,.08,.08,1.2),u(2.2,.42,0,.1,.12,1.7);for(let e of[-.45,-.15,.15,.45])n.geo(J,K(.3,1.56,e,0,0,0,.08,.15,.2),q(0xd8d4b8));return ob(n,2.09,-2.12,.62,.62,.68),t&&sb(n),n.build()},comet:function(e,t=!1){let n=new T1,r=q(e),i=r.clone().lerp(new B(1,1,1),.22),a=r.clone().multiplyScalar(.55),o=q(2111568),s=q(0xf0c030),c=q(1711136);eb(n,[[-2.2,.86,.34,.8],[-1.5,.95,.2,.9],[-.3,.88,.18,.74],[.9,.94,.18,.66],[1.8,.8,.2,.42],[2.28,.5,.26,.32]],(e,t)=>t===3?c:t===1?e===2?i:r:a),eb(n,[[-1.75,.3,.84,.92],[-.9,.56,.76,1.1],[-.1,.56,.72,1.08],[1.05,.4,.6,.66]],(e,t)=>e===0&&t===1?i:o);for(let e of[-1,1]){let t=[new I(-.9,.84,e*.84),new I(-2.22,1.42,e*.98),new I(-2.22,1.3,e*.98),new I(-2.15,.8,e*.86)],a=t.map(t=>t.clone().setZ(t.z-e*.07));n.quad(t[0],t[1],t[2],t[3],r),n.quad(a[0],a[1],a[2],a[3],i),n.quad(t[0],a[0],a[1],t[1],s),n.geo(J,K(-.1,.24,e*.93,0,0,0,2.5,.07,.08),s),n.geo(J,K(-.75,.5,e*.92,0,0,0,.7,.24,.04),c),n.geo(new vo(.13,.17,.26,8),K(-2.1,.5,e*.3,0,Math.PI/2,0),s);for(let t of[1.45,-1.45])n.geo(J,K(t,.2,e*.62,0,0,0,.42,.1,.3),s),n.geo(J,K(t,.14,e*.62,0,0,0,.26,.06,.18),c);n.geo(J,K(2,.36,e*.5,0,0,0,.22,.06,.3),q(tb)),n.geo(J,K(-2.23,.7,e*.58,0,0,0,.06,.1,.5),q(nb))}return n.geo(J,K(-2.22,.32,0,0,0,0,.04,.13,.42),q(0xf0f0f0)),t&&sb(n),n.build()}},lb=(e,t=!1)=>(cb[e.shape??``]??ab)(e.color,t);function ub(e){let t=e.getAttribute(`position`),n=e.getAttribute(`color`),r=new T1,i=new T1,a=(e,t)=>Math.abs(n.getX(e)-t.r)+Math.abs(n.getY(e)-t.g)+Math.abs(n.getZ(e)-t.b)<.001;for(let[e,n]of[[tb,!0],[nb,!1]]){let o=q(e);for(let e=0;e<t.count;){if(!a(e,o)){e+=3;continue}let s=new gr,c=new I;for(let n=0;n<36;n++)s.expandByPoint(c.fromBufferAttribute(t,e+n));e+=36;let l=s.getCenter(new I),u=s.getSize(new I),d=(e,t,n,r,i)=>e.geo(J,K(l.x,l.y,l.z,0,0,0,u.x+r,Math.max(.16,u.y*n),Math.min(.6,u.z*t)),q(i));n?d(r,1.8,2,.06,0xfffbe0):(d(r,1.2,1.2,.04,0xd01408),d(i,2.1,1.7,.08,0xff3420))}}return{on:r.build(),stop:i.build()}}function db(e,t){let n=new T1,r=q(t),i=q(2766402),a=q(1711136);if(e===2){eb(n,[[1.7,1.05,.5,2.5],[2.9,1.05,.5,2.4],[3.6,1,.5,1.5]],(e,t)=>t===3?a:e===1&&t===1?i:r),n.geo(J,K(-1.1,1.95,0,0,0,0,5.1,2.7,2.2),q(0xe9e4d8)),n.geo(J,K(-.2,.5,0,0,0,0,6.6,.25,1.4),a),n.geo(J,K(-1.1,1.9,0,0,0,0,5.12,.5,2.22),r);for(let e of[2.6,-1.4,-2.7])for(let t of[-1,1])rb(n,e,t*.95,.46,.34)}else{let t=e===1,o=t?1.85:1.38;eb(n,[[-2.2,.82,.32,.92],[-1.9,.9,.26,.95],[1.5,.9,.26,.9],[2.2,.82,.32,.74]],(e,t)=>t===3?a:r),eb(n,t?[[-2.12,.84,.92,o-.1],[-1.95,.78,.92,o],[.7,.76,.9,o],[1.5,.84,.86,.92]]:[[-1.75,.8,.9,.95],[-1,.66,.9,o],[.3,.66,.9,o],[1.1,.8,.86,.92]],(e,t)=>t===1&&e===1?r:i);for(let e of[1.35,-1.35])for(let t of[-1,1])rb(n,e,t*.8)}let o=e===2?3.62:2.2,s=e===2?.85:.64;for(let t of[-1,1])n.geo(J,K(o,s,t*.6,0,0,0,.08,.16,.3),q(tb)),n.geo(J,K(e===2?-3.68:-2.22,.75,t*.62,0,0,0,.08,.16,.28),q(nb));return n.build()}function fb(e,t){let n=new T1,r=q(e?0xffc928:0xf6f1e6),i=q(e?0xd99a10:2827554),a=q(e?0xffe28a:0xe8a6a0);eb(n,[[-1.05,.34,.85,1.42],[-.75,.46,.68,1.55],[.55,.46,.68,1.5],[.95,.3,.85,1.52]],()=>r);for(let e=0;e<5;e++){let r=e%2?1:-1,a=-.6+(t*7+e*3)%5*.26;n.geo(J,K(a,1.02+(t+e)%3*.16,r*.45,0,0,0,.42,.34,.06),i)}n.geo(J,K(-.2+t%3*.2,1.53,0,0,0,0,.6,.06,.5),i);for(let e of[-.78,.68])for(let t of[-1,1])n.geo(J,K(e,.42,t*.28,0,0,0,.17,.84,.17),r),n.geo(J,K(e,.08,t*.28,0,0,0,.19,.16,.19),i);return n.geo(J,K(-.45,.66,0,0,0,0,.36,.2,.34),a),n.geo(J,K(-1.1,1.05,0,0,0,0,.06,.75,.06),r),n.geo(J,K(-1.1,.64,0,0,0,0,.12,.2,.12),i),n.build()}function pb(e){let t=new T1,n=q(e?0xffc928:0xf6f1e6),r=q(e?0xd99a10:2827554),i=q(e?0xffe28a:0xe8a6a0);eb(t,[[-.1,.2,-.28,.12],[.4,.16,-.05,.3]],()=>n),eb(t,[[.28,.2,-.12,.38],[.72,.14,-.14,.2]],(e,t)=>t===1?n:r),t.geo(J,K(.76,0,0,0,0,0,.16,.24,.32),i);for(let e of[-1,1])t.geo(J,K(.3,.28,e*.3,0,0,0,.1,.12,.26),r),t.geo(new yo(.05,.22,5),K(.32,.46,e*.14),q(0xe8dcc0)),t.geo(J,K(.5,.2,e*.175,0,0,0,.08,.09,.04),q(0xffffff));return t.geo(J,K(.12,-.34,0,0,0,0,.16,.16,.14),q(0xe8b52b)),t.build()}function mb(e){let t=new T1;if(t.geo(S4(.2,.32,2,5),K(0,1,0),q(6243120)),e===0)for(let[e,n,r,i]of[[2.7,2.1,3,4160074],[4.4,1.6,2.6,4950611],[5.9,1.05,2.2,5937758]])t.geo(new yo(n,r,6),K(0,e,0,e),q(i));else t.geo(new wo(1.9,0),K(0,3.5,0),q(7316808)),t.geo(new wo(1.35,0),K(1.1,4.4,.5),q(8435026)),t.geo(new wo(1.2,0),K(-.9,4.2,-.7),q(6527554));return t.build()}function hb(){let e=new T1;for(let t=0;t<3;t++){let n=t*2.1,r=Math.cos(n)*.12,i=Math.sin(n)*.12;e.tri(new I(-r,0,-i),new I(r,0,i),new I(i*1.6,.62,r*1.6),q(0xffffff))}return e.build()}function gb(e){let t=new T1;if(e===`bale`&&(t.geo(new vo(.75,.75,1.4,9),K(0,0,0,0,0,Math.PI/2),q(0xdcb550)),t.geo(new vo(.5,.5,1.44,9),K(0,0,0,0,0,Math.PI/2),q(0xc39a3a))),e===`fence`){for(let e of[-.05,.4])t.geo(J,K(0,e,0,0,0,0,3.95,.14,.08),q(0xefe9dc));for(let e of[-1.9,0])t.geo(J,K(e,0,0,0,0,0,.15,1.3,.15),q(0xd8d0bf))}if(e===`cone`&&(t.geo(new yo(.24,.72,7),K(0,.03,0),q(0xf0642b)),t.geo(S4(.13,.17,.14,7),K(0,.05,0),q(0xffffff)),t.geo(J,K(0,-.32,0,0,0,0,.52,.06,.52),q(0xd2501c))),e===`pin`){let e=q(0xf8f4ea),n=q(0xd82a20),r=(n,r,i,a,o=e)=>t.geo(S4(n,r,a-i,8),K(0,(i+a)/2-1.25,0),o);r(.42,.27,0,.75),r(.36,.42,.75,1.15),r(.2,.36,1.15,1.6),r(.18,.2,1.6,1.72,n),r(.18,.18,1.72,1.8),r(.2,.18,1.8,1.92,n),r(.27,.2,1.92,2.12),r(.24,.27,2.12,2.36),r(.1,.24,2.36,2.5)}if(e===`rig`){let e=(e,t,n)=>new I(n,o3.r-t*Math.cos(e),t*Math.sin(e)),n=o3.r-.25,r=o3.r-l3.deep,i=l3.long;for(let a=0;a<12;a++){let o=-l3.half+2*l3.half*a/12,s=o+2*l3.half/12,c=a===0||a===11,l=c?q(3159098):a%2?q(0xf08a18):q(0xf4f0e4),u=q(c?3159098:0xd87810),d=r+(c?.7:0);t.quad(e(o,n,-i),e(s,n,-i),e(s,d,-i),e(o,d,-i),l),t.quad(e(o,d,i),e(s,d,i),e(s,n,i),e(o,n,i),l),t.quad(e(o,d,-i),e(s,d,-i),e(s,d,i),e(o,d,i),u),t.quad(e(o,n,i),e(s,n,i),e(s,n,-i),e(o,n,-i),q(2369580)),a===0&&t.quad(e(o,n,-i),e(o,d,-i),e(o,d,i),e(o,n,i),l),a===11&&t.quad(e(s,d,-i),e(s,n,-i),e(s,n,i),e(s,d,i),l)}for(let e of[-.9,.9])t.geo(J,K(-i-.05,1.3,e,0,0,0,.1,.4,.7),q(nb));t.geo(J,K(0,l3.deep+.25,0,0,0,0,1.2,.6,1.2),q(3107482))}return e===`sign`&&(t.geo(J,K(0,-.3,0,0,0,0,.1,1.7,.1),q(9080983)),t.geo(new vo(.62,.62,.07,4),K(0,.75,0,0,Math.PI/2,0),q(0xf5c518)),t.geo(new vo(.42,.42,.09,3),K(0,.75,0,0,Math.PI/2,0),q(2237738))),t.build()}function _b(){let e=new T1;for(let t=0;t<4;t++){let n=t*Math.PI/2,r=Math.cos(n),i=Math.sin(n);e.geo(J,K(r*4,i*4,0,0,n,0,8,.2,.15),q(5519404)),e.geo(J,K(r*5-i*.6,i*5+r*.6,0,0,n,0,5.6,1.2,.06),q(0xf4efe2))}return e.build()}function vb(){let e=new T1,t=new T1,n=[0xd83a3a,3829952,0xe8b020,3119722,9063088];for(let r=0;r<14;r++){let i=r/14*6.28319,a=(i+(r+1)/14*6.28319)/2,o=52*Math.sin(Math.PI/14);for(let n of[-2.4,2.4])e.geo(J,K(Math.cos(a)*25.4,Math.sin(a)*25.4,n,0,a+Math.PI/2,0,o,.5,.4),q(0xe8e8ee)),e.geo(J,K(Math.cos(i)*13,Math.sin(i)*13,n,0,i,0,26,.3,.25),q(0xc8ccd4)),t.geo(J,K(Math.cos(i)*26.4,Math.sin(i)*26.4,n,0,0,0,.8,.8,.8),q(r%2?0xff50a0:0xffe040)),t.geo(J,K(Math.cos(i)*15,Math.sin(i)*15,n,0,0,0,.6,.6,.6),q(4251903));e.geo(new To(2),K(Math.cos(i)*26,Math.sin(i)*26,0),q(n[r%5]))}return{body:e.build(),lights:t.build()}}function yb(e,t,n,r,i){let a=e.width,o=e.height,s=e.getContext(`2d`),c=s.createImageData(a,o),l=c.data,u=new Float32Array(a*o).fill(-1e9),d=t.attributes.position,f=t.attributes.color,p=t.index,m=p?p.count:d.count,h=Math.cos(n),g=Math.sin(n),_=.3,v=Math.cos(_),y=Math.sin(_),b=[0,0,0],x=[0,0,0],S=[0,0,0];for(let e=0;e<m;e+=3){for(let t=0;t<3;t++){let n=p?p.getX(e+t):e+t,i=d.getX(n),s=d.getY(n)-.75,c=d.getZ(n),l=i*h+c*g,u=-i*g+c*h;b[t]=a/2+l*r,x[t]=o*.65-(s*v-u*y)*r,S[t]=(s*y+u*v)*r}let t=(b[1]-b[0])*(x[2]-x[0])-(b[2]-b[0])*(x[1]-x[0]);if(Math.abs(t)<.001)continue;let n=(x[1]-x[0])*(S[2]-S[0])-(S[1]-S[0])*(x[2]-x[0]),s=(S[1]-S[0])*(b[2]-b[0])-(b[1]-b[0])*(S[2]-S[0]),c=t,m=(c<0?-1:1)/Math.hypot(n,s,c);n*=m,s*=m,c*=m;let _=.5+.6*Math.max(0,-n*.35-s*.75+c*.55),C=p?p.getX(e):e,w=[0,1,2].map(e=>Math.min(255,(i?i[e]:255*(e?e===1?f.getY(C):f.getZ(C):f.getX(C))**(1/2.2))*_));for(let e=Math.max(0,Math.floor(Math.min(...x)));e<=Math.min(o-1,Math.ceil(Math.max(...x)));e++)for(let n=Math.max(0,Math.floor(Math.min(...b)));n<=Math.min(a-1,Math.ceil(Math.max(...b)));n++){let r=n+.5,i=e+.5,o=((r-b[0])*(x[2]-x[0])-(b[2]-b[0])*(i-x[0]))/t,s=((b[1]-b[0])*(i-x[0])-(r-b[0])*(x[1]-x[0]))/t;if(o<0||s<0||o+s>1)continue;let c=S[0]+o*(S[1]-S[0])+s*(S[2]-S[0]),d=e*a+n;c<=u[d]||(u[d]=c,l[d*4]=w[0],l[d*4+1]=w[1],l[d*4+2]=w[2],l[d*4+3]=255)}}s.putImageData(c,0,0)}var bb={A:`0E1111111F1111`,B:`1E11111E11111E`,C:`0E11101010110E`,D:`1C12111111121C`,E:`1F10101E10101F`,F:`1F10101E101010`,G:`0E11101713110F`,H:`1111111F111111`,I:`1F04040404041F`,J:`0702020202120C`,K:`11121418141211`,L:`1010101010101F`,M:`111B1515111111`,N:`11191915131311`,O:`0E11111111110E`,P:`1E11111E101010`,Q:`0E11111115120D`,R:`1E11111E141211`,S:`0F10100E01011E`,T:`1F040404040404`,U:`1111111111110E`,V:`11111111110A04`,W:`1111111515150A`,X:`11110A040A1111`,Y:`11110A04040404`,Z:`1F01020408101F`,0:`0E11131519110E`,1:`040C040404040E`,2:`0E11010204081F`,3:`1F02040201110E`,4:`02060A121F0202`,5:`1F101E0101110E`,6:`0608101E11110E`,7:`1F010204080808`,8:`0E11110E11110E`,9:`0E11110F01020C`,".":`00000000000404`,",":`00000000040408`,"!":`04040404040004`,"?":`0E110102040004`,":":`00040400040400`,"'":`04040000000000`,"-":`0000000E000000`,"+":`0004041F040400`,"/":`01010204081010`,"(":`02040808080402`,")":`08040202020408`,"%":`18190204081303`,"=":`00001F001F0000`,"*":`000A041F040A00`,"<":`02040810080402`,">":`08040201020408`,_:`0000000000001F`,"#":`0A0A1F0A1F0A0A`,"&":`0C12140815120D`},xb=new Map;for(let[e,t]of Object.entries(bb)){let n=[];for(let e=0;e<7;e++){let r=parseInt(t.slice(e*2,e*2+2),16),i=r<<1|r;for(let t=0;t<6;t++)if(i&32>>t){let r=1;for(;t+r<6&&i&32>>t+r;)r++;n.push([t,e,r]),t+=r}}xb.set(e,n)}var Sb=(e,t=1)=>(e.length*7-1)*t;function Y(e,t,n,r,i,a=1,o=`l`,s=``){t=t.toUpperCase(),n=Math.round(o===`c`?n-Sb(t,a)/2:o===`r`?n-Sb(t,a):n),r=Math.round(r);for(let[o,c]of s?[[a,s],[0,i]]:[[0,i]]){e.fillStyle=c;for(let i=0;i<t.length;i++)for(let[s,c,l]of xb.get(t[i])??[])e.fillRect(n+(i*7+s)*a+o,r+c*a+o,l*a,a)}}function Cb(e,t,n,r,i,a,o=1){let s=Math.max(1,Math.ceil(Math.max(Math.abs(r-t),Math.abs(i-n))));e.fillStyle=a;for(let a=0;a<=s;a++)e.fillRect(Math.round(t+(r-t)*a/s-(o-1)/2),Math.round(n+(i-n)*a/s-(o-1)/2),o,o)}function wb(e,t,n){e.fillStyle=n;let r=t.length/2,i=1/0,a=-1/0;for(let e=0;e<r;e++)i=Math.min(i,t[e*2+1]),a=Math.max(a,t[e*2+1]);for(let n=Math.floor(i);n<a;n++){let i=[],a=n+.5;for(let e=0;e<r;e++){let n=(e+1)%r,o=t[e*2+1],s=t[n*2+1];o<=a!=s<=a&&i.push(t[e*2]+(a-o)/(s-o)*(t[n*2]-t[e*2]))}i.sort((e,t)=>e-t);for(let t=0;t+1<i.length;t+=2){let r=Math.round(i[t]);e.fillRect(r,n,Math.round(i[t+1])-r,1)}}}var Tb=(e,t,n,r,i)=>{e.fillStyle=i;for(let i=-r;i<=r;i++){let a=Math.floor(Math.sqrt(r*r-i*i+r*.6));e.fillRect(t-a,n+i,a*2+1,1)}},Eb=86,e8=28,t8=236,n8=358,r8=450,i8=578,a8=297,X=`#ffe000`,Z=`#ffffff`,o8=`#ff2010`,s8=`#20e0ff`,c8=`#20e020`,l8=`#ff8000`,u8=`#8890a0`,Q=`#000000`,d8=`#e0a060`,f8=[`1ST`,`2ND`,`3RD`,`4TH`],p8=[`CONTINUE`,`MAP`,`CAR`,`SETTINGS`,`CONTROLS`,`QUIT GAME`],m8=[`TIME OF DAY`,`GEARBOX`,`DRIVING AID`,`MUSIC`,`VIBRATION`,`MONITOR`,`BACK`],h8=e=>e?[`CONTINUE`,`RESTART`,...p8.slice(1)]:p8,g8={harvest:1,quarry:3,harbor:2,tour:4},_8=e=>e?`${e.n} IN ${o6(e.t)}`:`---`,v8=(e,t)=>d4[e].unit===`M`?`${t.toFixed(1)}M`:`${Math.round(t)} PTS`,y8=class{el=document.createElement(`canvas`);c;g;a;T=0;msg=null;pops=[];panels;maps=new Map;cracks=[];constructor(e,t){this.el.width=684,this.el.height=384,this.c=this.el.getContext(`2d`),this.g=e,this.a=t,this.panels=Object.fromEntries(t_.map(e=>[e,this.makePanel(e)]))}message(e,t=``,n=`info`){this.msg=e?{text:e,sub:t,tone:n,t:0}:null}pop(e){this.pops.unshift({text:e,t:0}),this.pops.length=Math.min(3,this.pops.length)}clear(){this.msg=null,this.pops.length=0}crack(){this.cracks=[];let e=200+Math.random()*110,t=110+Math.random()*60;for(let n=0;n<13;n++){let r=n/13*6.28+Math.random()*.3,i=e,a=t;for(let e=0;e<6;e++){let t=12+Math.random()*34,n=i+Math.cos(r)*t,o=a+Math.sin(r)*t;this.cracks.push([i,a,n,o]),e&&Math.random()<.5&&this.cracks.push([n,o,n+Math.cos(r+1.9)*t*.8,o+Math.sin(r+1.9)*t*.8]),i=n,a=o,r+=(Math.random()-.5)*.7}}}ang=e=>Math.PI*(.75+1.5*e);mx=e=>i8+H((e+1290)/2280,0,1)*76;mz=e=>304+H((e+1210)/2090,0,1)*72;makePanel(e){let[t,n]=i_[e],r=document.createElement(`canvas`);r.width=684,r.height=384;let i=r.getContext(`2d`),a=(e,t,n,r,a)=>{i.fillStyle=a,i.fillRect(e,t,n,r)};a(0,296,684,88,t),a(0,296,684,3,n),a(0,381,684,3,`#282c34`);let o=(e,t,r,i)=>{a(e-2,t-2,r+4,i+4,`#282c34`),a(e,t,r+2,i+2,n),a(e,t,r,i,Q)};o(e8,304,108,72),o(r8,304,58,72),o(576,302,80,76);for(let[e,t,n,r,o,s]of[[t8,8e3,1e3,1e3,.875,`RPM`],[n8,240,40,1,2,`KPH`]]){if(Tb(i,e,341,42,`#282c34`),Tb(i,e,341,40,`#d0d8e0`),Tb(i,e,341,38,`#080808`),o<1)for(let t=o;t<=1;t+=.004){let n=this.ang(t);a(Math.round(e+Math.cos(n)*33),Math.round(341+Math.sin(n)*33),3,3,o8)}for(let a=0;a<=t;a+=n/2){let o=this.ang(a/t),s=a%n===0;Cb(i,e+Math.cos(o)*(s?31:34),341+Math.sin(o)*(s?31:34),e+Math.cos(o)*36,341+Math.sin(o)*36,Z,1),s&&(r>1||a===80||a===160)&&Y(i,String(a/r),e+Math.cos(o)*24,341+Math.sin(o)*23-3,Z,1,`c`)}Y(i,s,e,368,X,1,`c`)}return Y(i,`SCORE`,32,307,s8),Y(i,`LAP`,32,331,s8),Y(i,`GEAR`,479,307,s8,1,`c`),r}foeInk(e){let t=this.g.duel,n=t&&Ey(t.spec,this.g.carName,e??(t instanceof m2?t.focus.own:void 0)).name;return t?n&&n!==`orange`?e_[n]:n?l8:`#f0ead8`:Z}map(e,t,n,r=!1){let i=`${e},${t}`,a=this.maps.get(i);if(a)return a;let o=document.createElement(`canvas`);o.width=t,o.height=n;let s=o.getContext(`2d`),c=this.g.world.course,l=e=>H((e+1290)/2280,0,1)*t,u=e=>H((e+1210)/2090,0,1)*n,d=r?2:1;r&&(s.fillStyle=`#2060a0`,s.fillRect(l(400),u(665),t,n),s.fillRect(l(og.x-og.hx),u(og.z-og.hz),l(og.hx*2)-l(0),u(og.hz*2)-u(0)),cg.forEach((e,t)=>{t&&Cb(s,l(cg[t-1][0]),u(cg[t-1][1]),l(e[0]),u(e[1]),`#2060a0`,3)}));let f=(e,t,n,r=!1)=>{for(let i=0;i<e.length-+!r;i+=4){let r=e[i],a=e[Math.min(i+4,e.length-1)];Cb(s,l(r.p.x),u(r.p.z),l(a.p.x),u(a.p.z),t,n)}};f(this.g.tube.line,e?`#586878`:l8,1);for(let t of c.roads)f(t.frames,e?`#586878`:t.name===`main`?`#d0d8e0`:t.name===`lane`?`#906030`:l8,1,t.closed);if(e){let t=e===`mesa`||e===`pier`||e===`loops`?c[e].line:e===`final`?c.final.filter(e=>e.s<=Ty.final.to):e===`pines`?c.pines.filter(e=>e.s<=Ty.pines.to):c.routes[e];e===`mesa`&&f(c.mesa.easy,l8,d),f(t,l8,d);let n=t[0].p;s.fillStyle=c8,s.fillRect(Math.round(l(n.x))-1-d,Math.round(u(n.z))-1-d,2+d*2,2+d*2)}if(r)for(let[e,t,n]of[[`FARM`,-480,160],[`QUARRY`,-480,-790],[`DAM`,285,-560],[`CITY`,760,90],[`PORT`,760,700],[`FAIR`,80,690],[`PINES`,-760,540],[`MESA`,-1130,-330]])Y(s,e,l(t),u(n),Z,1,`c`,Q);return this.maps.set(i,o),o}dash(e){let t=this.c,n=this.g,r=n.car,{hood:i,shape:a}=Eg[n.carName],o=this.foeInk(),s=Math.abs(r.speed)*3.6,c=this.T%.4<.2;if(t.save(),t.translate(-86,0),e){if(wb(t,[182,296,214,268,470,268,502,296],i[0]),wb(t,[214,268,236,262,448,262,470,268],i[1]),a!==`rod`&&wb(t,[332,262,352,262,358,296,326,296],i[2]),a===`pickup`)for(let e of[-1,1]){let n=t=>342+e*t;wb(t,[n(0),254,n(26),250,n(46),238,n(50),222,n(56),240,n(44),258,n(24),264,n(0),264],`#e8dcc0`),wb(t,[n(50),222,n(56),240,n(51),247,n(47),236],`#806040`)}if(a===`van`&&(wb(t,[214,268,236,262,448,262,470,268,476,274,208,274],i[2]),wb(t,[398,285,412,278,430,278,441,284,453,278,453,292,441,287,430,292,412,292],`#285890`),t.fillStyle=Z,t.fillRect(407,282,3,3)),a===`rod`){for(let e of[272,396])wb(t,[e+(e<342?6:0),262,e+(e<342?14:8),262,e+(e<342?8:24),296,e+(e<342?-8:8),296],i[2]);wb(t,[304,296,308,248,376,248,380,296],`#a8b0bc`),wb(t,[308,248,314,234,370,234,376,248],`#d8e0e8`),t.fillStyle=`#181818`;for(let e of[318,335,352])t.fillRect(e,238,14,8);t.fillStyle=`#687080`;for(let e=256;e<296;e+=8)t.fillRect(308,e,68,3)}if(a===`dare`){for(let e of[-1,1]){let n=t=>342+e*t;wb(t,[n(38),262,n(54),262,n(66),296,n(46),296],e<0?`#d82a20`:`#2848b0`),wb(t,[n(98),240,n(104),240,n(106),264,n(98),264],`#a8b0b8`)}t.fillStyle=`#d8e0e8`,t.fillRect(238,236,208,6)}if(a===`comet`)for(let e of[-1,1]){let n=t=>342+e*t;wb(t,[n(106),262,n(128),268,n(160),296,n(150),296],`#f0c030`),wb(t,[n(96),262,n(104),254,n(118),256,n(128),268],`#7a34d0`)}for(let e of[0,1]){let n=t=>e?684-t:t;wb(t,[n(0),0,n(34),0,n(8),296,n(0),296],`#181818`),wb(t,[n(34),0,n(38),0,n(12),296,n(8),296],`#404448`)}let e=r.steer*4.5;for(let e=-46;e<=46;e++){let r=-Math.PI/2+e*.025,i=a8+Math.cos(r)*92,a=352+Math.sin(r)*84;a<298&&Tb(t,Math.round(i),Math.round(a),5,i_[n.carName][2])}for(let e=-46;e<=46;e++){let r=-Math.PI/2+e*.025,i=a8+Math.cos(r)*94,a=352+Math.sin(r)*86;a<296&&(t.fillStyle=i_[n.carName][3],t.fillRect(Math.round(i)-1,Math.round(a)-1,3,3))}let o=-Math.PI/2+H(e,-.8,.8);Tb(t,Math.round(a8+Math.cos(o)*92),Math.round(352+Math.sin(o)*84),5,X)}t.drawImage(this.panels[n.carName],0,0),t.drawImage(this.map(n.leap?n.leap.spec.road:n.duel?n.duel.spec.route:n.timed||n.race?n.race?.route??n.course:null,76,72),i8,304);let l=n.leap,u=l?.ahead(r.pos)??n.duel?.jump??(n.pipe?.takes?{min:0,max:999,targets:[{kph:n.pipe.takes}]}:null);if(u)for(let e=u.min;e<=240;e+=2){let n=this.ang(e/240);t.fillStyle=(t=>t?t.some(t=>e>t.kph[0]&&e<t.kph[1]):e<(r.firm>1?u.hard??u.max:u.max))(u.targets)?c8:o8,t.fillRect(Math.round(n8+Math.cos(n)*33),Math.round(341+Math.sin(n)*33),3,3)}for(let[e,n]of[[t8,r.rpm/8e3],[n8,s/240]]){let r=this.ang(H(n,0,1.02));Cb(t,e,341,e+Math.cos(r)*32,341+Math.sin(r)*32,o8,2),Tb(t,e,341,4,o8)}Y(t,String(Math.round(s)),n8,353,Z,1,`c`);let d=n.race,f=n.duel;if(f){t.fillStyle=Q,t.fillRect(e8,304,108,72),Y(t,`TIME`,32,307,s8),Y(t,o6(Math.max(0,f.t)),134,318,Z,1,`r`),Y(t,`BEST WIN`,32,331,s8);let e=n.duelBest[f.name];Y(t,e?o6(e):`-:--.--`,134,342,Z,1,`r`),Y(t,f instanceof m2?f.focus.name:f.spec.rival.name,32,355,this.foeInk()),Y(t,`${f.lead?`+`:`-`}${Math.round(Math.abs(f.gap))}M`,134,366,Z,1,`r`)}else l?(t.fillStyle=Q,t.fillRect(e8,304,108,72),[[`TOTAL`,v8(l.name,l.total)],[`BEST`,n.leapBest[l.name]?v8(l.name,n.leapBest[l.name]):`---`],[`TIME`,o6(l.left)]].forEach(([e,n],r)=>{Y(t,e,32,307+r*24,s8),Y(t,n,134,318+r*24,Z,1,`r`)})):Y(t,String(n.score),134,318,Z,1,`r`);if(n.free?(t.fillStyle=Q,t.fillRect(e8,304,108,72),Y(t,`EVENTS`,32,313,s8),Y(t,`${n.bays.filter(e=>!e.extra&&n.done(e.name)).length}/${n.bays.filter(e=>!e.extra).length}`,134,325,Z,1,`r`),Y(t,`CAR`,32,346,s8),Y(t,Eg[n.carName].title,134,358,e_[n.carName],1,`r`)):!f&&!l&&Y(t,d&&!d.pre?o6(d.t):`-:--.--`,134,342,Z,1,`r`),!(f||l)){if(d?.duel)Y(t,`CHALLENGER`,32,355,o8),Y(t,o6(n.rivalTime(d.duel)),134,366,Z,1,`r`);else if(d){let e=n.laps?n.best[d.route]:n.par[d.route].qualify;Y(t,n.laps?`BEST`:`BEAT`,32,355,s8),Y(t,e?o6(e):`-:--.--`,134,366,Z,1,`r`)}}Y(t,r.gear<0?`R`:String(r.gear),479,324,r.rpm>6800&&r.manual&&c?o8:X,4,`c`),Y(t,r.manual?`MANUAL`:`AUTO`,479,364,c8,1,`c`),n.herd&&(t.fillStyle=Q,t.fillRect(e8,304,108,72),Y(t,`COWS IN`,32,313,s8),Y(t,`${n.herd.count}/${n.herd.beasts.length}`,134,325,Z,1,`r`),Y(t,`TIME LEFT`,32,346,s8),Y(t,n.herd.left.toFixed(1),134,358,Z,1,`r`)),n.bowl&&(t.fillStyle=Q,t.fillRect(e8,304,108,72),Y(t,`PINS DOWN`,32,313,s8),Y(t,`${n.bowl.down}/${n.bowl.pins.length}`,134,325,Z,1,`r`),Y(t,`TIME LEFT`,32,346,s8),Y(t,n.bowl.left.toFixed(1),134,358,Z,1,`r`)),n.pipe&&(t.fillStyle=Q,t.fillRect(e8,304,108,72),Y(t,`RIGS PASSED`,32,313,s8),Y(t,`${n.pipe.passed}/${n.pipe.rigs.length}`,134,325,Z,1,`r`),Y(t,`TIME`,32,346,s8),Y(t,o6(Math.max(0,n.pipe.t)),134,358,Z,1,`r`)),n.fish&&(t.fillStyle=Q,t.fillRect(e8,304,108,72),Y(t,`CRATES`,32,313,s8),Y(t,`${n.fish.count}/${e4.crates}`,134,325,Z,1,`r`),Y(t,`TIME LEFT`,32,346,s8),Y(t,n.fish.left.toFixed(1),134,358,Z,1,`r`));let p=(e,n,r=2)=>{t.fillStyle=n,t.fillRect(Math.round(this.mx(e.x)-r/2),Math.round(this.mz(e.z)-r/2),r,r)};if(n.rival&&p(n.rival.pos,s8,4),f){p(f.finish.p,c8,3);for(let e of f.foes)p(e.car.pos,f instanceof m2?this.foeInk(e.own):o,4)}if(n.free)for(let e of n.bays)n.done(e.name)||n.needs(e.name).length||(p(e.f.p,Q,9),p(e.f.p,e.extra?d8:c?o8:`#901008`,7));{let e=r.fwd,n=Math.hypot(e.x,e.z)||1,i=e.x/n,a=e.z/n,o=this.mx(r.pos.x),s=this.mz(r.pos.z),c=e=>[[6,0],[-4,4.5],[-2,0],[-4,-4.5]].flatMap(([t,n])=>[o+(i*t-a*n)*e,s+(a*t+i*n)*e]);wb(t,c(1.45),Q),wb(t,c(1),Z)}t.restore()}get settled(){return this.doneT>.8}doneT=0;get esc(){return`ESC: ${this.a.event?`MENU`:`LEAVE`}`}glance(e,t,n,r){let i=this.c;i.fillStyle=Q,i.fillRect(206,e,100,24),i.fillStyle=`#30343c`,i.fillRect(208,e+2,96,20);let a=Math.round(H(150/(t+6),4,17)),o=256+H(n*6,-40,40);i.fillStyle=r,i.fillRect(Math.round(o-a*.8),e+21-a,Math.round(a*1.6),a),i.fillStyle=Z;for(let t of[-1,1])i.fillRect(Math.round(o+t*a*.5)-1,e+21-Math.ceil(a/2),2,2)}duel(e){let t=this.c,n=this.g,r=n.duel,i=r instanceof m2?r:null,a=i?i.focus.name:r.spec.rival.name,o=r.gap,s=`${Math.abs(o)<9.95?Math.abs(o).toFixed(1):Math.round(Math.abs(o))}M`;if(this.doneT=r.phase===`done`?this.doneT+e:0,r.phase===`grid`)this.lights(r.t),Y(t,r.spec.title,256,26,X,3,`c`,Q),Y(t,i?`YOU  VS  FLINT, BUCK, GUS`:`YOU  VS  ${a}`,256,60,Z,2,`c`,Q),r.spec.hint&&Y(t,r.spec.hint,256,79,Z,1,`c`,Q);else if(r.phase===`done`){if(i){this.standings(i);return}this.card(r.win),Y(t,r.win?`YOU WIN!`:`${a} WINS`,256,74,r.win?X:o8,4,`c`);let e=n.duelBest[r.name];[[r.win?`TIME`:`${a}'S TIME`,o6(r.t)],[r.win?`WON BY`:`BEHIND BY`,s],[`BEST WIN`,e?o6(e):`-:--.--`]].forEach(([e,n],r)=>{Y(t,e,136,122+r*20,s8),Y(t,n,376,122+r*20,Z,1,`r`)}),this.settled&&this.T%1<.7&&Y(t,`ENTER: RACE AGAIN   ${this.esc}`,256,204,Z,1,`c`),r.prize?(Y(t,`${Eg[r.spec.prize].title} IS YOURS!`,256,178,c8,1,`c`),Y(t,this.a.event?`DRIVE IT IN FREE`:`LEAVE AND YOU ARE IN IT`,256,190,Z,1,`c`)):r.win&&r.spec.won&&Y(t,r.spec.won,256,182,c8,1,`c`)}else Y(t,f8[r.place-1],-12,12,r.place===1?X:Z,4,`c`,Q),Y(t,`${a} ${r.lead?`+`:`-`}${s}`,-12,46,s8,1,`c`,Q),n.car.draft>.5&&Y(t,`SLIPSTREAM`,-12,60,c8,1,`c`,Q),r.spec.head<0||i?this.mirror(r):o>2&&o<45&&r.out===0&&this.glance(8,o,r.it.lane-r.me.lane,this.foeInk()),(r.missed||n.lost>1.5)&&this.T%.5<.34&&Y(t,r.missed?`MISSED THE GATE - PRESS R`:`OFF COURSE - PRESS R`,256,62,o8,2,`c`,Q)}standings(e){let t=this.c,n=this.g.duelBest[e.name];this.card(e.win),Y(t,e.win?`YOU WIN!`:`YOU ARE ${f8[e.place-1]}`,256,e.win?66:70,e.win?X:o8,e.win?4:3,`c`),e.order.forEach((e,n)=>{let r=106+n*15,i=e.name===`YOU`;Y(t,f8[n],176,r,Z),Y(t,e.name,226,r,i?Z:this.foeInk(e.own)),i&&(t.fillStyle=X,t.fillRect(164,r,5,7),t.fillRect(343,r,5,7))}),e.win&&(Y(t,`TIME`,136,169,s8),Y(t,o6(e.t),246,169,Z,1,`r`)),Y(t,`BEST WIN`,266,169,s8),Y(t,n?o6(n):`-:--.--`,376,169,Z,1,`r`),e.win&&Y(t,`FASTEST DRIVER IN THE COUNTY`,256,183,c8,1,`c`),e.prize&&Y(t,`${Eg[e.spec.prize].title} IS YOURS!`,256,194,c8,1,`c`),this.settled&&this.T%1<.7&&Y(t,`ENTER: RACE AGAIN   ${this.esc}`,256,208,Z,1,`c`)}mirror(e){let t=this.c,n=(t,n)=>256+H((t-e.me.lane*.6)*n,-114,114);t.fillStyle=Q,t.fillRect(170,6,172,40),t.save(),t.beginPath(),t.rect(172,8,168,36),t.clip(),t.fillStyle=`#7888a0`,t.fillRect(172,8,168,10),t.fillStyle=`#80583c`,t.fillRect(172,18,168,26),wb(t,[n(-6,1.2),18,n(6,1.2),18,n(6,13),44,n(-6,13),44],`#4a4e58`);for(let r of[...e.foes].sort((e,t)=>e.it.s-t.it.s)){let i=e.me.s-r.it.s;if(i<=1||i>=70||r.out>0)continue;let a=H(8/(i+4),.1,1),o=1.2+11.8*a,s=Math.max(4,1.9*o),c=s*.62,l=Math.round(n(r.it.lane,o)),u=Math.round(18+26*Math.min(1,a*1.05));t.fillStyle=this.foeInk(r.own),t.fillRect(Math.round(l-s/2),Math.round(u-c),Math.round(s),Math.round(c)),t.fillStyle=`#24303c`,t.fillRect(Math.round(l-s*.36),Math.round(u-c*.92),Math.round(s*.72),Math.max(1,Math.round(c*.34))),t.fillStyle=`#ffffc0`;let d=Math.max(1,Math.round(s*.14));for(let e of[-1,1])t.fillRect(Math.round(l+e*s*.36-d/2),Math.round(u-c*.45),d,d)}t.restore()}leap(e){let t=this.c,n=this.g,r=n.leap,i=n.leapBest[r.name];if(this.doneT=r.phase===`done`?this.doneT+e:0,r.phase===`grid`){this.lights(r.t),Y(t,r.spec.title,256,26,X,3,`c`,Q),Y(t,`${r.marks.length} ${r.spec.noun} - ${r.spec.brief[0]}`,256,60,Z,1,`c`,Q),Y(t,r.spec.brief[1],256,74,Z,1,`c`,Q);return}if(r.phase===`done`){let e=[`NO MEDAL`,`BRONZE`,`SILVER`,`GOLD`][r.medal],n=r.spec.medals[r.medal];this.card(r.medal>0),Y(t,e,256,70,[u8,`#e08840`,`#d8e0f0`,X][r.medal],4,`c`),Y(t,v8(r.name,r.total),256,106,Z,3,`c`),r.record&&this.T%.5<.34&&Y(t,`NEW BEST`,256,134,c8,1,`c`),!r.record&&i&&Y(t,`BEST ${v8(r.name,i)}`,256,134,s8,1,`c`),this.strip(150),n&&Y(t,`${[`BRONZE`,`SILVER`,`GOLD`][r.medal]} AT ${n}${r.spec.unit===`M`?`M`:` PTS`}`,256,184,s8,1,`c`),this.settled&&this.T%1<.7&&Y(t,`ENTER: AGAIN   ${this.esc}`,256,204,Z,1,`c`);return}let a=r.ahead(n.car.pos),o=n.leapLead;Y(t,`TOTAL`,-12,8,Z,1,`c`,Q),Y(t,v8(r.name,r.total),-12,20,X,2,`c`,Q),o!==null&&Y(t,`${o<0?`-`:`+`}${v8(r.name,Math.abs(o))}`,-12,40,o<0?o8:c8,1,`c`,Q),r.turn?(this.T%.6<.42&&Y(t,`TURN ROUND`,256,10,X,3,`c`,Q),Y(t,`BACK THROUGH BOTH LOOPS`,256,36,Z,1,`c`,Q)):a&&!r.pending&&(Y(t,`${a.slot+1} ${a.name}`,256,10,Z,2,`c`,Q),Y(t,a.top?`${a.top} KPH AT THE TOP`:a.targets?a.targets.length>1?`NEAR 100 OR FAR 200`:`TARGET ${a.targets[0].lane<-1?`LEFT`:a.targets[0].lane>1?`RIGHT`:`MIDDLE`}`:`${Math.ceil((a.min+1)/5)*5}-${Math.floor(((n.car.firm>1?a.hard??a.max:a.max)-1)/5)*5} KPH`,256,30,c8,1,`c`,Q)),r.left<20&&this.T%.3<.2&&(Y(t,`TIME`,526,8,Z,1,`c`,Q),Y(t,String(Math.ceil(r.left)),526,19,r.left<10?o8:X,4,`c`,Q)),n.lost>1.5&&this.T%.5<.34&&Y(t,`OFF COURSE - PRESS R`,256,62,o8,2,`c`,Q)}plan(){let e=this.c,t=this.g,n=t.herd,r=v4,i=144/(r.x1-r.x0),a=e=>Math.round(410+(e-r.x0)*i),o=e=>Math.round(10+(e-r.z0)*i);e.fillStyle=Q,e.fillRect(408,8,148,Math.round((r.z1-r.z0)*i)+4),e.fillStyle=`#205020`,e.fillRect(410,o(r.z0),144,Math.round((r.z1-r.z0)*i)),e.fillStyle=Z;let s=a(w4.x0),c=a(w4.x1),l=o(w4.z0),u=o(w4.z1),d=o(w4.gate[0]),f=o(w4.gate[1]);for(let[t,n,r,i]of[[s,l,c-s,1],[s,u,c-s+1,1],[s,l,1,u-l],[c,l,1,d-l],[c,f,1,u-f]])e.fillRect(t,n,r,i);for(let t of n.beasts)e.fillStyle=t.in?c8:t.wild>0?o8:Z,e.fillRect(a(t.cow.x)-2,o(t.cow.z)-2,4,4);let p=t.car.fwd,m=H(a(t.car.pos.x),410,554),h=H(o(t.car.pos.z),10,o(r.z1)),g=(e,t)=>[m+p.x*e-p.z*t,h+p.z*e+p.x*t];wb(e,[...g(7,0),...g(-4,4),...g(-4,-4)],X)}roads(){let e=this.c,t=this.g,n=t.fish.ways,r=.075,i=e=>404+(e+1030)*r,a=e=>22+(e-50)*r;e.fillStyle=Q,e.fillRect(400,8,158,74);for(let[t,r]of[[n.county,Z],[n.coast,l8]])for(let n=0;n<t.length-1;n+=5){let o=t[n].p,s=t[Math.min(n+5,t.length-1)].p;Cb(e,i(o.x),a(o.z),i(s.x),a(s.z),r,1)}let o=t.fish.goal.p,s=t.car.pos;e.fillStyle=c8,e.fillRect(i(o.x)-3,a(o.z)-3,7,7),Y(e,`FARMS`,i(o.x)+7,a(o.z)-9,c8),e.fillStyle=this.T%.4<.2?X:o8,e.fillRect(i(s.x)-2,a(s.z)-2,5,5)}crates(){let e=this.c,t=this.g.fish,n=t.stack,r=n.strain,i=r>1?o8:r>.75?X:`#d8a060`;e.fillStyle=Q,e.fillRect(-74,8,124,160),Y(e,String(n.n),-36,14,t.since<1&&this.T%.2<.12?o8:Z,4,`c`),Y(e,`CRATES`,16,26,s8,1,`c`),e.fillStyle=u8,e.fillRect(-52,112,80,3);for(let t=0;t<n.n;t++){let r=Math.floor(t/3),a=Math.round(-45+t%3*22+n.side*r*9),o=97-r*15;e.fillStyle=i,e.fillRect(a,o,21,14),e.fillStyle=Q,e.fillRect(a+2,o+6,17,2)}for(let t=0;t<24;t++){let n=t/24*6.283;e.fillStyle=r>1?o8:Z,e.fillRect(Math.round(-12+Math.cos(n)*18)-1,Math.round(142+Math.sin(n)*18)-1,2,2)}let a=Math.min(1,1.3/Math.max(r,.01))/n.bears;Tb(e,-12+n.side*a*18,142-n.long*a*18,4,i)}fish(e){let t=this.c,n=this.g.fish;if(this.doneT=n.phase===`done`?this.doneT+e:0,n.phase===`grid`){this.lights(n.t),this.roads(),this.crates(),Y(t,`FRESH FISH`,256,26,X,3,`c`,Q),Y(t,`${e4.crates} CRATES, ${e4.time} SECONDS`,256,60,Z,2,`c`,Q),Y(t,`EASY ROUND BENDS. EASY ON THE BRAKE.`,256,79,Z,1,`c`,Q);return}if(n.phase===`done`){let e=n.medal;this.card(e>0),Y(t,e?[`BRONZE`,`SILVER`,`GOLD`][e-1]:n.arrived?`NO MEDAL`:n.count?`TOO LATE`:`ALL LOST`,256,74,e?X:o8,4,`c`),[[`CRATES`,`${n.count} OF ${e4.crates}`],[`TIME`,o6(Math.min(n.t,e4.time))],[`BEST`,_8(this.g.fishBest)],[`MEDALS FROM`,e4.medals.join(`  `)]].forEach(([e,n],r)=>{Y(t,e,136,116+r*16,s8),Y(t,n,376,116+r*16,Z,1,`r`)}),n.first?this.won(`van`):n.record&&Y(t,`NEW BEST`,256,186,c8,1,`c`),this.settled&&this.T%1<.7&&Y(t,`ENTER: GO AGAIN   ${this.esc}`,256,204,Z,1,`c`);return}let r=Math.ceil(n.left);Y(t,String(r),256,12,r<=10?o8:Z,4,`c`,Q),this.roads(),this.crates(),n.since<1.2&&Y(t,n.lost>1?`${n.lost} CRATES GONE`:`A CRATE GONE`,256,52,o8,2,`c`,Q)}won(e){Y(this.c,`${Eg[e].title} IS YOURS! ${this.a.event?``:`LEAVE AND YOU ARE IN IT`}`.trim(),256,186,c8,1,`c`)}herd(e){let t=this.c,n=this.g.herd,r=n.beasts.length;if(this.doneT=n.phase===`done`?this.doneT+e:0,n.phase===`grid`){this.lights(n.t),this.plan(),Y(t,`ROUND UP`,256,26,X,3,`c`,Q),Y(t,`${r} COWS, ${e3.time} SECONDS`,256,60,Z,2,`c`,Q),Y(t,`THEY WALK AWAY FROM YOU. GO EASY.`,256,79,Z,1,`c`,Q);return}if(n.phase===`done`){let e=n.medal;this.card(e>0),Y(t,e?[`BRONZE`,`SILVER`,`GOLD`][e-1]:`NO MEDAL`,256,74,e?X:o8,4,`c`),[[`COWS IN`,`${n.count} OF ${r}`],[`TIME`,o6(Math.min(n.t,e3.time))],[`BEST`,_8(this.g.herdBest)],[`MEDALS FROM`,e3.medals.join(`  `)]].forEach(([e,n],r)=>{Y(t,e,136,116+r*16,s8),Y(t,n,376,116+r*16,Z,1,`r`)}),n.first?this.won(`pickup`):n.record&&Y(t,`NEW BEST`,256,186,c8,1,`c`),this.settled&&this.T%1<.7&&Y(t,`ENTER: GO AGAIN   ${this.esc}`,256,204,Z,1,`c`);return}Y(t,`${n.count}/${r}`,-12,12,n.count===r?X:Z,4,`c`,Q),Y(t,`COWS IN`,-12,46,s8,1,`c`,Q);let i=Math.ceil(n.left);Y(t,String(i),256,12,i<=10?o8:Z,4,`c`,Q),this.plan()}green(){let e=this.c,t=this.g,n=t.bowl,r=x2,i=.72,a=Math.round((r.x1-r.x0)*i),o=Math.round((r.z1-r.z0)*i),s=554-a,c=e=>Math.round(s+(e-r.x0)*i),l=e=>Math.round(10+(e-r.z0)*i);e.fillStyle=Q,e.fillRect(s-2,8,a+4,o+4),e.fillStyle=`#205020`,e.fillRect(s,10,a,o),b2.forEach((t,r)=>{if(!n.clear[r])return;let i=e=>t.pins.reduce((t,n)=>t+n[e],0)/t.pins.length;Y(e,n.strikes[r]?`X2`:`OK`,c(i(0)),l(i(1))-3,n.strikes[r]?X:c8,1,`c`)}),e.fillStyle=Z;for(let t of n.pins)t.down||e.fillRect(H(c(t.x),s,s+a-2),H(l(t.z),10,10+o-2),2,2);let u=t.car.fwd,d=H(c(t.car.pos.x),s,s+a),f=H(l(t.car.pos.z),10,10+o),p=(e,t)=>[d+u.x*e-u.z*t,f+u.z*e+u.x*t];wb(e,[...p(6,0),...p(-4,4),...p(-4,-4)],l8)}bowl(e){let t=this.c,n=this.g.bowl;if(this.doneT=n.phase===`done`?this.doneT+e:0,n.phase===`grid`){this.lights(n.t),this.green(),Y(t,`BOWL OVER`,256,26,X,3,`c`,Q),Y(t,`ALL AT ONCE: X 2`,256,60,Z,2,`c`,Q),Y(t,`HANDBRAKE: A CAR IS WIDER SIDEWAYS`,256,79,Z,1,`c`,Q);return}if(n.phase===`done`){let e=n.medal;this.card(e>0),Y(t,e?[`BRONZE`,`SILVER`,`GOLD`][e-1]:`NO MEDAL`,256,72,e?X:o8,4,`c`),[[`POINTS`,`${n.score} OF ${E2.most}`],[`PINS DOWN`,`${n.down} OF ${n.pins.length}`],[`RACKS AT ONCE`,`${n.strikes.filter(Boolean).length} OF ${b2.length}`],[`BEST`,_8(this.g.bowlBest)],[`MEDALS FROM`,_2.medals.join(`  `)]].forEach(([e,n],r)=>{Y(t,e,136,110+r*15,s8),Y(t,n,376,110+r*15,Z,1,`r`)}),n.first?this.won(`rod`):n.record&&Y(t,`NEW BEST`,256,188,c8,1,`c`),this.settled&&this.T%1<.7&&Y(t,`ENTER: GO AGAIN   ${this.esc}`,256,204,Z,1,`c`);return}Y(t,String(n.score),-12,12,X,4,`c`,Q),Y(t,`POINTS`,-12,46,s8,1,`c`,Q);let r=Math.ceil(n.left);Y(t,String(r),256,12,r<=10?o8:Z,4,`c`,Q),this.green()}pipe(e){let t=this.c,n=this.g.pipe,r=this.g.pipeBest;if(this.doneT=n.phase===`done`?this.doneT+e:0,n.phase===`grid`){this.lights(n.t),Y(t,`WATERWORKS`,256,26,X,3,`c`,Q),Y(t,`PASS THEM UP THE WALL`,256,60,Z,2,`c`,Q);return}if(n.phase===`done`){let e=n.medal,i=o3.medals[e];this.card(e>0),Y(t,n.arrived?[`NO MEDAL`,`BRONZE`,`SILVER`,`GOLD`][e]:`TIME UP`,256,74,n.arrived?[u8,`#e08840`,`#d8e0f0`,X][e]:o8,4,`c`),[[`TIME`,o6(n.t)],[`BEST`,r===null?`-:--.--`:o6(r)],[`RIGS PASSED`,`${n.passed} OF ${n.rigs.length}`],[`WRECKS`,String(n.wrecks)]].forEach(([e,n],r)=>{Y(t,e,136,116+r*16,s8),Y(t,n,376,116+r*16,Z,1,`r`)}),Y(t,[n.record?`NEW BEST`:``,i?`${[`BRONZE`,`SILVER`,`GOLD`][e]} AT ${o6(i)}`:``].filter(Boolean).join(`   `),256,186,n.record?c8:s8,1,`c`),this.settled&&this.T%1<.7&&Y(t,`ENTER: GO AGAIN   ${this.esc}`,256,204,Z,1,`c`);return}let i=Math.ceil(n.left);Y(t,String(i),256,12,i<=10?o8:Z,4,`c`,Q)}strip(e){let t=this.c,n=this.g.leap;n.marks.forEach((r,i)=>{let a=256-n.marks.length*21+i*42+3;t.fillStyle=r?`#186030`:r===null?`#303840`:`#702018`,t.fillRect(a,e,38,24),Y(t,String(i+1),a+19,e+3,`#d0e0f0`,1,`c`),Y(t,r===null?`-`:r?n.spec.unit===`M`?r.toFixed(1):String(r):`X`,a+19,e+13,Z,1,`c`)})}guide(){let e=this.c,t=this.g,n=t.car.pos,r=e=>Math.hypot(e.p.x-n.x,e.p.z-n.z),i=t.bays.filter(e=>!e.extra&&!t.done(e.name)&&!t.needs(e.name).length).sort((e,t)=>r(e.f)-r(t.f))[0];if(!i)return;let a=r(i.f),o=Math.atan2(i.f.p.z-n.z,i.f.p.x-n.x)-Math.atan2(t.car.fwd.z,t.car.fwd.x)-Math.PI/2,s=(e,t)=>[-54+Math.cos(o)*e-Math.sin(o)*t,36+Math.sin(o)*e+Math.cos(o)*t],c=[...s(11,0),...s(-7,7),...s(-3,0),...s(-7,-7)];wb(e,c.map(e=>e+2),Q),wb(e,c,l8),Y(e,i.title,-36,28,Z,1,`l`,Q),Y(e,a<950?`${Math.round(a/10)*10}M`:`${(a/1e3).toFixed(1)}KM`,-36,40,s8,1,`l`,Q)}stopCard(){let e=this.c,t=this.g,n=t.stop,r=Eg[t.carName],i=t.records[t.carName].duels,a=t.records[t.carName].leaps,o=n.name in Ty,s=i[n.name],c=n.name===`herd`?_8(t.herdBest):n.name===`fish`?_8(t.fishBest):n.name===`bowl`?_8(t.bowlBest):n.name===`pipe`?t.pipeBest===null?`-:--.--`:o6(t.pipeBest):o?s?o6(s):`-:--.--`:a[n.name]?v8(n.name,a[n.name]):`---`;this.card(!0),Y(e,n.title,256,68,X,3,`c`),n.lines.forEach((t,n)=>Y(e,t,256,98+n*13,Z,1,`c`)),Y(e,o&&t.done(n.name)?`BEAT YOUR BEST TIME`:n.prize,256,128,c8,1,`c`),i6.includes(n.name)&&!t.won(`dare`)&&Y(e,`ALL ${i6.length} STUNTS WIN A CAR: ${t.medals}/${i6.length}`,256,141,s8,1,`c`);let l=t.needs(n.name);l.length?(Y(e,`STILL TO WIN FIRST:`,256,144,s8,1,`c`),l.forEach((t,n)=>Y(e,Ty[t].title,256,157+n*12,Z,1,`c`))):(Y(e,`CAR`,136,159,s8),Y(e,r.title,376,159,e_[t.carName],1,`r`),Y(e,n.extra?`BEST`:`BEST IN IT`,136,175,s8),Y(e,c,376,175,Z,1,`r`),this.T%1<.7&&Y(e,`ENTER: START`,256,198,X,1,`c`))}lights(e){let t=this.c,n=Math.min(3,3-Math.floor(Math.max(0,-e-.001)));t.fillStyle=Q,t.fillRect(196,92,120,44);for(let e=0;e<3;e++)Tb(t,218+e*38,114,14,e<n?o8:`#401810`)}card(e){let t=this.c;t.fillStyle=Q,t.fillRect(96,56,320,168),t.fillStyle=e?X:u8;for(let[e,n,r,i]of[[96,56,320,3],[96,221,320,3],[96,56,3,168],[413,56,3,168]])t.fillRect(e,n,r,i)}popups(e){let t=this.c;if(this.pops=this.pops.filter(t=>(t.t+=e)<1.8),this.pops.forEach((e,n)=>{(e.t<1.4||e.t%.12<.06)&&Y(t,e.text,256,232-n*12,X,1,`c`,Q)}),this.msg&&(this.msg.t+=e)<2.6){let e=this.msg;(e.tone!==`good`||e.t%.24<.17)&&Y(t,e.text,256,84,e.tone===`good`?c8:e.tone===`bad`?o8:Z,4,`c`,Q),e.sub&&Y(t,e.sub,256,122,X,1,`c`,Q)}}arrow(e,t){if(t>40&&this.T%.36>.24)return;let n=this.c,r=e===`left`?-1:1,i=e=>518+e*r,a=[-7,78,-7,54,-18,54,0,34,18,54,7,54,7,78],o=[-16,78,-16,56,-9,49,8,49,8,38,28,55,8,72,8,61,-3,61,-3,78];for(let[t,r]of[[2,Q],[0,X]])wb(n,(e===`ahead`?a:o).map((e,n)=>(n%2?e:i(e))+t),r)}fill(e){this.c.fillStyle=e,this.c.fillRect(-86,0,684,384)}logo(e){let t=this.c;for(let n=6;n>0;n--)Y(t,`GRAND`,256+n,e+n,`#701000`,9,`c`),Y(t,`DETOUR`,256+n,e+74+n,`#701000`,9,`c`);Y(t,`GRAND`,256,e,l8,9,`c`),Y(t,`DETOUR`,256,e+74,X,9,`c`)}prompt(e=344){let t=this.c;this.T%1<.62&&Y(t,`PRESS ENTER`,256,e,Z,2,`c`,Q)}scores(){let e=this.c,t=this.a,n=[X,Z,Z,Z,Z];this.fill(`#000048`),Y(e,`TODAY'S DRIVERS`,256,34,l8,3,`c`,`#401000`),t.table.forEach((r,i)=>{let a=92+i*30,o=t.phase===`table`&&i===t.rank&&this.T%.3<.15?o8:n[i];Y(e,`${i+1}`,104,a,o,2),Y(e,r.name,168,a,o,2),r.car&&(e.fillStyle=e_[r.car],e.fillRect(232,a+3,12,8)),Y(e,String(r.pts),408,a,o,2,`r`)}),Y(e,`BEST LAPS`,256,254,s8,2,`c`),wg.forEach((t,n)=>{Y(e,u6[t],136,280+n*13,Z);let r=this.g.fastest(t);Y(e,r?o6(r.t):`-:--.--`,376,280+n*13,Z,1,`r`),r&&(e.fillStyle=e_[r.car],e.fillRect(384,280+n*13,9,7))})}howto(e=!1){let t=this.c;this.fill(`#003018`),Y(t,`HOW TO DRIVE`,256,26,X,3,`c`,Q),[[`ARROWS`,`STEER / GAS / BRAKE`],[`SPACE`,`HAND BRAKE`],[`C`,`CHANGE VIEW`],[`Q  E`,`SHIFT (MANUAL)`],[`H`,`HORN (COWS ANSWER)`],[`R`,`BACK TO THE ROAD`],[`ENTER`,`START / AGAIN / SKIP REPLAY`],[`ESC  P`,`MENU: MAP, CAR, SETTINGS`],[`F`,`FULLSCREEN`]].forEach(([e,n],r)=>{Y(t,e,180,94+r*26,s8,1,`r`),Y(t,n,208,94+r*26,Z)}),e&&Y(t,`ENTER: DRIVE   ESC: BACK`,256,350,s8,1,`c`)}select(){let e=this.c,t=this.a,n=t.step;if(this.fill(Q),Y(e,[`CHOOSE YOUR DRIVE`,`CHOOSE A COURSE`,`CHOOSE A CAR`,`CHOOSE TRANSMISSION`][n],256,36,Z,3,`c`),Y(e,`${n===1?`UP / DOWN`:`LEFT / RIGHT`} TO CHOOSE - ENTER TO GO`,256,72,X,1,`c`),Y(e,String(Math.max(0,Math.ceil(t.left))),256,96,o8,3,`c`),n===1)return this.coursePage();if(n===2)return this.carPage();(n?[[`AUTO`,``],[`MANUAL`,`SHIFT WITH Q / E`]]:[[`RACE`,``],[`FREE`,``]]).forEach(([r,i],a)=>{let o=a?372:140,s=t.pick[n]===a,c=s?X:`#a0a8b8`;if(s&&this.T%.4<.3)for(let[t,n,r,i]of[[o-92,140,184,3],[o-92,293,184,3],[o-92,140,3,156],[o+89,140,3,156]])e.fillStyle=Z,e.fillRect(t,n,r,i);if(Y(e,r,o,156,c,4,`c`),Y(e,i,o,194,s?Z:c,1,`c`),n){for(let t of a?[-24,0,24]:[0])Cb(e,o+t,218,o+t,270,c,3);a&&Cb(e,o-24,244,o+24,244,c,3),(a?[[`1`,-24,214],[`2`,-24,268],[`3`,0,214],[`4`,0,268],[`5`,24,214]]:[[`D`,0,214],[`R`,0,268]]).forEach(([t,n,r])=>{e.fillStyle=s?`#b01810`:`#303440`,e.fillRect(o+n-8,r-2,17,14),Y(e,t,o+n+1,r+1,Z,1,`c`)})}else if(a){e.fillStyle=Z,e.fillRect(o-24,226,44,24),e.fillRect(o+18,218,18,16),e.fillStyle=Q,e.fillRect(o-16,226,14,12),e.fillRect(o+4,236,12,14),e.fillRect(o+24,222,3,3),e.fillStyle=`#ff90a0`,e.fillRect(o+30,227,8,7),e.fillStyle=Z;for(let t of[-22,-12,6,14])e.fillRect(o+t,250,5,16)}else{for(let t=0;t<5;t++)for(let n=0;n<8;n++)e.fillStyle=(n+t)%2?Z:`#202020`,e.fillRect(o-32+n*8,216+t*8,8,8);e.fillStyle=u8,e.fillRect(o-36,212,4,66)}})}coursePage(){let e=this.c,t=this.a,n=this.g,r=wg[t.pick[1]],i=n.world.course.routes[r];e.fillStyle=`#0c2030`,e.fillRect(40,126,210,204),e.drawImage(this.map(r,198,192,!0),46,132),wg.forEach((t,n)=>{let i=t===r;i&&(e.fillStyle=`#b01810`,e.fillRect(272,130+n*26,210,20)),Y(e,u6[t],280,137+n*26,i?X:u8)});let a=g8[r];Y(e,`${(i[i.length-1].s/1e3).toFixed(1)} KM`,280,246,Z,2),Y(e,`LEVEL`,400,242,s8);for(let t=0;t<4;t++)e.fillStyle=t<a?o8:`#303848`,e.fillRect(400+t*13,254,10,8);let o=n.fastest(r);Y(e,`BEST ${o?o6(o.t):`-:--.--`}`,280,282,c8),o&&Y(e,Eg[o.car].title,482,282,e_[o.car],1,`r`)}bodies={};big=null;small=new Map;carPage(){let e=this.c,t=this.g,n=this.a,r=n.choice,i=t.owns(r),a=wg[n.pick[1]],o=t.bests[r][a],s=e=>this.bodies[e]??=lb(Eg[e],!0),c=(e,t)=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,n};yb(this.big??=c(250,122),s(r),this.T*.7,34,i?void 0:[92,98,112]),e.drawImage(this.big,131,116),Y(e,Eg[r].title,256,246,i?e_[r]:`#a0a8b8`,2,`c`),i?(Y(e,Eg[r].note,256,268,Z,1,`c`),Y(e,`BEST ${o?o6(o):`-:--.--`}`,256,282,c8,1,`c`)):Y(e,t.wonBy(r),256,268,X,1,`c`),t_.forEach((n,i)=>{let a=t.owns(n),o=`${n},${a}`,l=256+(i-4)*72,u=this.small.get(o);if(u||(u=c(76,40),yb(u,s(n),-.6,12.5,a?void 0:[70,76,90]),this.small.set(o,u)),e.drawImage(u,l-38,306),n===r&&this.T%.4<.3){e.fillStyle=Z;for(let[t,n,r,i]of[[l-35,302,70,2],[l-35,348,70,2],[l-35,302,2,48],[l+33,302,2,48]])e.fillRect(t,n,r,i)}})}entry(){let e=this.c,t=this.a,n=s_.length;this.fill(`#280038`),Y(e,`GREAT DRIVING!`,256,40,X,3,`c`,Q),Y(e,`SCORE ${this.g.score}`,256,80,Z,2,`c`),Y(e,`ENTER YOUR INITIALS`,256,112,s8,1,`c`);for(let n=0;n<3;n++){let r=176+n*80,i=n===t.name.length,a=i?s_[t.cur]:t.name[n]??``;(!i||this.T%.4<.28)&&Y(e,a,r,144,i?X:Z,8,`c`),e.fillStyle=i?o8:u8,e.fillRect(r-26,208,52,4)}for(let r=-6;r<=6;r++){let i=s_[(t.cur+r+n)%n];Y(e,i===` `?`_`:i,256+r*32,246,r?`#9080b0`:Z,r?2:3,`c`)}Y(e,`LEFT / RIGHT: LETTER   ENTER: SET   DOWN: ERASE`,256,298,Z,1,`c`),Y(e,String(Math.ceil(t.left)),256,326,o8,3,`c`)}chart(e){let t=this.c,n=this.g,r=e=>-62+H((e+1290)/2280,0,1)*318,i=e=>50+H((e+1210)/2090,0,1)*292;this.fill(Q),Y(t,`COUNTY MAP`,256,16,l8,3,`c`),t.fillStyle=`#0c2030`,t.fillRect(-66,46,326,300),t.drawImage(this.map(null,318,292,!0),-62,50);let a=(e,n,r,i)=>{t.fillStyle=i,t.fillRect(Math.round(e-r/2),Math.round(n-r/2),r,r)},o=[`#ff7060`,c8,`#d8e0f0`,X];for(let e of n.bays){let t=r(e.f.p.x),s=i(e.f.p.z);a(t,s,11,Q),a(t,s,7,e.extra&&!n.done(e.name)?d8:o[n.done(e.name)])}n.places.forEach((a,o)=>{let s=Math.round(r(a.f.p.x)),c=Math.round(i(a.f.p.z));o===e&&Tb(t,s,c,9,Z),Tb(t,s,c,6,Q),Tb(t,s,c,4,n.known.has(a.name)?`#58a0ff`:`#687080`)});{let e=n.car.pos,a=Math.atan2(n.car.fwd.z,n.car.fwd.x),o=(t,n)=>[r(e.x)+Math.cos(a)*t-Math.sin(a)*n,i(e.z)+Math.sin(a)*t+Math.cos(a)*n];wb(t,[...o(9,0),...o(-6,6),...o(-6,-6)],Q),wb(t,[...o(7,0),...o(-4,4),...o(-4,-4)],s8)}Y(t,`GO TO`,286,50,s8),n.places.forEach((r,i)=>{let a=66+i*15,o=i===e,s=n.known.has(r.name);o&&(t.fillStyle=`#b01810`,t.fillRect(278,a-4,296,15)),Tb(t,289,a+3,4,s?`#58a0ff`:`#687080`),Y(t,r.title,302,a,o?X:s?Z:`#b0b8c4`),s||Y(t,`NOT FOUND YET`,566,a,o?X:`#b0b8c4`,1,`r`)}),Y(t,`EVENTS`,286,193,s8),n.won(`comet`)||Y(t,`ALL ${n.bays.length} WIN A CAR: ${n.bays.filter(e=>n.done(e.name)).length}/${n.bays.length}`,566,193,s8,1,`r`);let s=e=>e.extra?2:+!!i6.includes(e.name);[...n.bays].sort((e,t)=>s(e)-s(t)).forEach((e,r)=>{let i=205+r*10+s(e)*7,c=n.done(e.name),l=n.needs(e.name).length>0;a(289,i+3,7,l?`#a0a8b4`:e.extra&&!c?d8:o[c]),Y(t,e.title,302,i,Z),l?Y(t,`WIN 4 RACES`,566,i,`#c0c8d4`,1,`r`):e.extra&&!c?Y(t,`EXTRA`,566,i,d8,1,`r`):Y(t,[s(e)?`STUNT`:`RACE`,e.name in Ty?`WON`:`BRONZE`,`SILVER`,`GOLD`][c],566,i,o[c],1,`r`)}),wb(t,[295,344,284,339,284,349],s8),Y(t,`YOU`,302,341,Z),Y(t,`UP / DOWN: CHOOSE   ENTER: GO   ESC: BACK`,256,362,Z,1,`c`)}menu(e,t,n,r){let i=this.c,a=this.g,o=t===`settings`,s=o?m8:h8(!!(a.eventName??a.last));i.fillStyle=Q,i.fillRect(96,56,320,186),i.fillStyle=Z;for(let[e,t,n,r]of[[96,56,320,2],[96,240,320,2],[96,56,2,186],[414,56,2,186]])i.fillRect(e,t,n,r);Y(i,o?`SETTINGS`:`PAUSE`,256,70,l8,3,`c`);let c=a.eventPhase&&!this.a.event,l=Eg[a.carName].title,u=a.canSwap&&a.garage.length>1,d=o?[r,a.car.manual?`MANUAL`:`AUTO`,n.aid?`ON`:`OFF`,n.bgm?`ON`:`OFF`,n.rumble?`ON`:`OFF`,n.crt?`CRT`:`FLAT`,``]:s.map(e=>e===`MAP`&&!a.free?`IN FREE DRIVE`:e===`RESTART`&&a.last?a.bays.find(e=>e.name===a.last).title:e===`CAR`?u?`< ${l} >`:l:``);s.forEach((t,n)=>{let r=56+(o?44:48)+n*(o?15:16),a=n===e,s=a?X:Z;a&&Y(i,`>`,116,r,o8),Y(i,t===`QUIT GAME`&&c?`LEAVE EVENT`:t,136,r,s),Y(i,o&&a&&d[n]?`< ${d[n]} >`:d[n],396,r,s,1,`r`)}),!o&&s[e]===`CAR`&&u&&Y(i,Eg[a.carName].note,256,208,e_[a.carName],1,`c`),Y(i,o?`ENTER: DRIVE   ESC: BACK`:`UP / DOWN: CHOOSE   ENTER: OK`,256,224,s8,1,`c`)}draw(e,t){let n=this.c,r=this.g,i=this.a;if(this.T+=e,n.setTransform(1,0,0,1,0,0),n.clearRect(0,0,684,384),n.translate(Eb,0),i.phase===`select`)return this.select();if(i.phase===`entry`)return this.entry();if(i.phase===`table`)return this.scores();if(i.phase===`attract`){if(i.sceneName===`scores`)this.scores();else if(i.sceneName===`howto`)this.howto();else if(i.sceneName===`title`)this.logo(66),i.event&&Y(n,`EVENT TRIAL`,256,224,Z,1,`c`,Q);else return r.mode!==`replay`&&this.dash(t.cockpit),Y(n,`DEMONSTRATION`,256,20,this.T%1<.6?o8:X,2,`c`,Q),this.prompt(210);return this.prompt()}if(r.mode===`replay`){this.T%1<.7&&Y(n,`INSTANT REPLAY`,256,24,Z,3,`c`,Q),Y(n,`ENTER / R: SKIP`,590,372,X,1,`r`,Q);return}if(r.mode===`crash`&&t.cockpit)for(let[e,t,r,i]of this.cracks)Cb(n,e+1,t+1,r+1,i+1,`#405060`),Cb(n,e,t,r,i,Z);this.dash(t.cockpit),r.gifts.length&&(n.fillStyle=Q,n.fillRect(96,230,320,8+r.gifts.length*14),n.fillStyle=c8,n.fillRect(96,230,320,2),r.gifts.forEach((e,t)=>Y(n,`${Eg[e].title} IS YOURS! ${t===r.gifts.length-1&&!i.event?`LEAVE AND YOU ARE IN IT`:``}`.trim(),256,238+t*14,c8,1,`c`)));let a=r.race;if(i.phase===`over`){let e=r.rivalWins[r.course];if(r.finished===null)Y(n,`GAME OVER`,256,120,o8,5,`c`,Q);else{if(Y(n,`FINISH`,256,100,X,5,`c`,Q),Y(n,o6(r.finished),256,146,Z,2,`c`,Q),e>r6.most-r6.laps){this.T%.4<.28&&Y(n,`ALL CHALLENGERS BEATEN!`,256,172,c8,2,`c`,Q);return}a?.duel&&Y(n,`THE CHALLENGER WINS`,256,170,o8,1,`c`,Q)}e&&Y(n,`CHALLENGERS BEATEN ${e}`,256,186,c8,1,`c`,Q);return}if(r.bowl){this.bowl(e),r.bowl.phase===`run`&&this.popups(e);return}if(r.pipe){this.pipe(e);return}if(r.herd){this.herd(e);return}if(r.fish){this.fish(e),r.fish.phase===`run`&&this.popups(e);return}if(r.leap){this.leap(e),r.leap.phase===`run`&&this.popups(e);return}if(r.duel){this.duel(e),r.duel.phase===`race`&&this.popups(e);return}if(a){Y(n,`LAP ${r.laps+1}/${r.lapsDue}`,526,8,r.laps+1===r.lapsDue?X:Z,1,`c`,Q);let e=a.left<10;Y(n,`TIME`,-12,8,Z,1,`c`,Q),(!e||this.T%.3<.2)&&Y(n,String(Math.max(0,Math.ceil(a.left))),-12,19,e?o8:X,4,`c`,Q),a.pre&&this.T%1<.6&&Y(n,`DRIVE THROUGH THE RED GATE`,256,14,Z,1,`c`,Q)}else Y(n,`FREE DRIVE`,-6,10,X,1,`c`,Q),r.stop||Y(n,`ESC / P: MENU`,502,10,Z,1,`c`,Q),r.stop||this.guide();if(r.stop)return this.stopCard();let o=r.missedGate;(o||r.lost>2)&&i.phase===`play`&&this.T%.5<.34?Y(n,o?`MISSED THE GATE - PRESS R`:`OFF COURSE - PRESS R`,256,62,o8,2,`c`,Q):r.turn&&a&&!a.pre&&this.arrow(r.turn.way,r.turn.dist);let s=r.lead;if(s){let e=(e,t)=>`${e<0?`-`:`+`}${t}`;Y(n,`CHALLENGER ${e(s.sec,Math.abs(s.sec).toFixed(1))} SEC${s.m===null?``:`  ${e(s.sec,String(Math.round(Math.abs(s.m))))}M`}`,256,14,s.sec<0?`#ff7060`:c8,1,`c`,Q),s.m!==null&&s.m>2&&s.m<45&&this.glance(26,s.m,s.side,s8)}this.popups(e)}},b8=[[21,5,12.5],[-21,5,12.5],[14,5,8],[-14,5,8],[16,5,22],[-16,5,22],[5,17,6],[-5,17,6],[4,-17,6],[-4,-17,6],[8,3,34],[-8,3,34],[3,12,3],[3,-12,3]],x8=S1(),S8=new I,C8=new I;function w8(e,t,n){S8.subVectors(n,t);let r=S8.length();if(r<.5)return!0;if(S8.divideScalar(r),t.y<e.height(t.x,t.z)+.5)return!1;for(let n=2;n<r-1;n+=2)if(C8.copy(t).addScaledVector(S8,n),C8.y<e.height(C8.x,C8.z))return!1;return!e.raycast(t,S8,r-.5,x8,!1)}function T8(e,t,n){let r=t[Math.max(0,t.length-200)],i=Math.hypot(n.x-r.x,n.z-r.z),a=i>.5?(n.x-r.x)/i:1,o=i>.5?(n.z-r.z)/i:0,s=[n,t[t.length-1],...[30,60,90,120,150,180].map(e=>t[Math.max(0,t.length-e)])].map(e=>e.clone().setY(e.y+.9)),c=-1,l=new I,u=new I,d=new I;for(let[t,r,i]of b8){u.set(n.x-o*t+a*r,0,n.z+a*t+o*r);let f=e.height(u.x,u.z);if(u.y=Math.max(f,n.y-2)+i,f>n.y+14)continue;let p=0;s.forEach((t,n)=>{for(let r of[-5,0,5])w8(e,d.copy(u).setX(u.x+r),t)&&(p+=n<2?3:1)});let m=p/36;if(m>c+.02&&(c=m,l.copy(u)),m>.95)break}return c<0&&l.set(n.x,n.y+34,n.z+6),l}var E8=[{at:0,top:4163296,hor:0xcfe6f5,sun:0xfff4dc,sunI:2.9,amb:0xbcd9ff,gnd:7174730,ambI:1.35,el:55},{at:.36,top:3832015,hor:0xf3e3c0,sun:0xffe2b0,sunI:2.8,amb:0xc4d4f5,gnd:8024136,ambI:1.2,el:34},{at:.52,top:4868756,hor:0xff9a5c,sun:0xff8f4a,sunI:2.5,amb:0xb39ac8,gnd:6965828,ambI:1.05,el:10},{at:.64,top:792120,hor:3489914,sun:0xa8c0ff,sunI:1.15,amb:8164056,gnd:3752554,ambI:1.7,el:38},{at:.84,top:990276,hor:4608138,sun:0xa8c0ff,sunI:1.15,amb:8427224,gnd:3949932,ambI:1.7,el:30},{at:.93,top:5929152,hor:0xffc9a0,sun:0xffc08a,sunI:2,amb:0xc0b8dc,gnd:5921354,ambI:1.1,el:12},{at:1,top:4163296,hor:0xcfe6f5,sun:0xfff4dc,sunI:2.9,amb:0xbcd9ff,gnd:7174730,ambI:1.35,el:55}],ex=[[`MORNING`,.08],[`AFTERNOON`,.36],[`SUNSET`,.5],[`NIGHT`,.7],[`DAWN`,.92]],tx=(e,t)=>Math.min(Math.abs(e-t),1-Math.abs(e-t)),nx=I,rx=(e={})=>new fs({vertexColors:!0,...e}),ix=class{renderer;scene=new tr;camera=new xc(62,1,.12,5200);cam=`cockpit`;tod=.08;night=0;shake=0;post;orbit=!1;blank=!1;rt=new ht(684,384,{type:u,magFilter:r,minFilter:r});hudTex;postScene=new tr;fill=new el(0xdfe6ff,.45);tuftTiles=[];g;sun=new Ec;hemi=new lc;sky;dome;player=new yn;body;shells;paint=new fs({color:0xe02a1f});foeShells;own={};logs={};arrows=[];baySigns=[];wheels=[];lamp=new Cc(0xfff0c8,0,130,.5,.7,.9);beam=new sa({vertexColors:!0,fog:!1});rival;traffic;cows;props=new Map;blades;clouds;puffsOf=[];cloudAt=new vn;ferris=new yn;boards=[];tops=[];turnOff;gates={};duelGates={};foes=[];pen=new yn;fishing=new yn;neon=new sa({vertexColors:!0,side:2});glow;parts;camPos=new nx;camLook=new nx;camUp=new nx(0,1,0);camInit=!1;roll=0;replayFrom=new nx;constructor(e,t,n){this.g=t,this.makePost(n),this.renderer=new yh({canvas:e,antialias:!1,powerPreference:`high-performance`}),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=0;let r=this.scene;r.fog=new er(0xffffff,250,3e3),this.sky=new ls({side:1,depthWrite:!1,fog:!1,uniforms:{top:{value:new B},hor:{value:new B},sunC:{value:new B},sunD:{value:new nx},night:{value:0}},vertexShader:`varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w; }`,fragmentShader:`varying vec3 d; uniform vec3 top,hor,sunC,sunD; uniform float night;
        float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
        void main(){ vec3 n = normalize(d); float y = max(n.y,0.);
          vec3 c = mix(hor, top, floor(smoothstep(0.,.62,pow(y,.75))*10.+.5)/10.);
          float s = dot(n, sunD); c += sunC * (step(.9984,s)*1.4);
          vec3 q = floor(n*110.); c += night * step(.9955,h(q)) * smoothstep(.05,.3,y) * .8;
          gl_FragColor = vec4(c,1.);
          #include <colorspace_fragment>
        }`}),this.dome=new ya(new wo(100,4),this.sky),this.dome.frustumCulled=!1,this.dome.renderOrder=-10,r.add(this.dome),r.add(this.hemi,this.sun,this.sun.target,this.fill),this.sun.castShadow=!0;let i=this.sun.shadow;i.mapSize.set(1024,1024),i.bias=-4e-4,i.normalBias=.06,Object.assign(i.camera,{left:-85,right:85,top:85,bottom:-85,near:10,far:520});let a=(e,t,n=rx())=>{let i=new ya(e,n);return i.castShadow=t,i.receiveShadow=!0,r.add(i),i},o=rx({side:2}),s=rx();for(let e of t.world.terrainGeo)a(e,!1,s);for(let e of t.world.roadGeo)a(e,!0,o);for(let e of t.statics.geo)a(e,!0,o);for(let e of t.statics.lights)r.add(new ya(e,this.neon));{let e=vb(),n=new ya(e.body,o);n.castShadow=!0,this.ferris.add(n,new ya(e.lights,this.neon)),this.ferris.position.copy(t.statics.spin.ferris),r.add(this.ferris)}this.mountains(),this.makeWater(),this.trees(),this.tufts(),this.clouds=this.makeClouds(),this.signs(),this.blades=a(_b(),!0),this.blades.position.copy(t.statics.spin.mill).add(new nx(0,14.4,-3.1)),this.shells=Object.fromEntries(t_.map(e=>[e,lb(Eg[e])])),this.body=new ya(this.shells.red,rx({side:2})),this.body.castShadow=!0,this.player.add(this.body),r.add(this.player);for(let e of[1.45,-1.45])for(let t of[-.62,.62]){let n=new ya(new yo(.17,1,5).rotateX(Math.PI).translate(0,-.5,0),new sa({color:0xd8f4ff}));n.position.set(e,-.46,t),n.visible=!1,this.player.add(n),this.flames.push(n)}let c=ib();for(let e=0;e<4;e++){let e=new ya(c,rx());e.castShadow=!0,this.player.add(e),this.wheels.push(e)}this.lamp.position.set(1.9,.6,0),this.lamp.target.position.set(30,-.4,0),this.player.add(this.lamp,this.lamp.target),this.rival=new ya(ab(3727615,!0),rx({transparent:!0,opacity:.6,emissive:1731208,side:2})),this.rival.visible=!1,r.add(this.rival),this.foeShells=Object.fromEntries(t_.map(e=>[e,lb(Eg[e],!0)]));for(let e=0;e<3;e++){let e=a(this.foeShells.red,!0,rx({side:2}));e.visible=!1,this.foes.push(e)}this.traffic=t.traffic.map(e=>a(db(e.kind,e.color),!0,rx({side:2}))),this.cows=t.cows.map((e,t)=>{let n=new yn,i=new ya(fb(e.golden,t),rx({side:2})),a=new ya(pb(e.golden),rx({side:2}));return a.position.set(.88,1.35,0),i.castShadow=a.castShadow=!0,n.add(i,a),r.add(n),{g:n,head:a}});for(let e of[`bale`,`fence`,`cone`,`sign`,`pin`,`rig`]){let n=t.props.flatMap((t,n)=>t.kind===e?[n]:[]),i=new io(gb(e),rx(e===`rig`?{side:2}:{}),n.length);i.castShadow=i.receiveShadow=!0,i.frustumCulled=!1,r.add(i),this.props.set(e,{m:i,ids:n})}this.glow=new sa({vertexColors:!0});let l=new io(new es(1),new fs({transparent:!0,opacity:.9}),420);l.frustumCulled=!1,l.castShadow=!1,l.instanceColor=new Ca(new Float32Array(1260),3),r.add(l),this.parts={m:l,next:0,p:Array.from({length:420},()=>({x:0,y:-99,z:0,vx:0,vy:0,vz:0,life:0,max:1,s:0,grav:0,grow:0,c:new B,r:Math.random()*6}))},this.makeBlast(),this.resize(),this.applySky(0)}mountains(){let e=[],t=[],n=new B,r=(e,t)=>{let n=e%90/90*Math.PI*2+(t&1)*.035,r=Eh(Math.cos(n)*4+t*3,Math.sin(n)*4+9),i=[1400,1850,2350,2900][t],a=xh(.02,.2,n)*(1-xh(1.25,1.45,n));return new nx(-30+Math.cos(n)*i,[20,190+r*160,430+r*420,0][t]*(1-a)-a*60,-110+Math.sin(n)*i)};for(let i=0;i<90;i++)for(let a=0;a<3;a++)for(let o of[[r(i,a),r(i,a+1),r(i+1,a)],[r(i+1,a),r(i,a+1),r(i+1,a+1)]]){let r=(o[0].y+o[1].y+o[2].y)/3;n.set(r>300?0xf4f7fb:r>215?9081763:r>110?6714730:5074757);for(let r of o)e.push(r.x,r.y,r.z),t.push(n.r,n.g,n.b)}let i=new Si;i.setAttribute(`position`,new ui(e,3)),i.setAttribute(`color`,new ui(t,3)),i.computeVertexNormals(),this.scene.add(new ya(i,rx({side:2})))}makeWater(){let e=(e,t,n,r,i,a)=>{let o=new Eo(e,t,a,a).rotateX(-Math.PI/2).toNonIndexed(),s=o.getAttribute(`position`);for(let e=0;e<s.count;e++)s.setY(e,Eh(s.getX(e)/31+5,s.getZ(e)/29)*.35-.35);o.computeVertexNormals();let c=new ya(o,new ds({color:3111092,flatShading:!0,shininess:50,specular:8956620}));c.position.set(n,r,i),c.receiveShadow=!0,this.scene.add(c)};e(760,1300,430,-6,50,60),e(4600,4e3,2695,-6,2700,40),e(og.hx*2,og.hz*2,og.x,og.y,og.z,26)}trees(){let e=new vn,t=new B,n=new Map;for(let e of this.g.statics.trees){let t=`${e.kind},${Math.floor(e.x/260)},${Math.floor(e.z/260)}`,r=n.get(t);r?r.push(e):n.set(t,[e])}let r=[mb(0),mb(1)],i=rx();for(let a of n.values()){let n=new io(r[a[0].kind],i,a.length);a.forEach((r,i)=>{e.position.set(r.x,r.y-.2,r.z),e.rotation.y=r.yaw,e.scale.setScalar(r.s*1.25),e.updateMatrix(),n.setMatrixAt(i,e.matrix),n.setColorAt(i,t.setHSL(.2+r.tint*.08,.25,.78+r.tint*.18))}),n.castShadow=n.receiveShadow=!0,n.computeBoundingSphere(),this.scene.add(n)}}tufts(){let e=new vn,t=new B,n=hb(),r=rx({side:2}),i=new Map;for(let e of this.g.statics.tufts){let t=`${Math.floor(e.x/200)},${Math.floor(e.z/200)}`,n=i.get(t);n?n.push(e):i.set(t,[e])}for(let a of i.values()){let i=new io(n,r,a.length);a.forEach((n,r)=>{e.position.set(n.x,n.y-.05,n.z),e.rotation.y=n.c*6,e.scale.setScalar(n.s),e.updateMatrix(),i.setMatrixAt(r,e.matrix),i.setColorAt(r,t.set(n.c<.05?0xfff2f8:n.c<.09?0xffd84a:n.c<.5?8173646:6858304))}),i.receiveShadow=!0,i.computeBoundingSphere(),this.scene.add(i),this.tuftTiles.push(i)}}makeClouds(){let e=Ch(3),t=new io(new wo(1,0),new fs({color:0xffffff,transparent:!0,opacity:.94,flatShading:!0,fog:!1}),110);for(let t=0;t<22;t++){let t=(e()-.5)*3600,n=(e()-.5)*3600,r=330+e()*190;for(let i=0;i<5;i++){let a=new nx((i-2)*42+e()*20,e()*14,(e()-.5)*46),o=26+e()*34-Math.abs(i-2)*7;this.puffsOf.push({x:t,y:r,z:n,at:a,size:new nx(o*1.5,o*.5,o),r:e()*6})}}return t.frustumCulled=!1,this.scene.add(t),t}drift(e){let t=this.cloudAt,n=2e3;this.puffsOf.forEach((r,i)=>{let a=((r.x+e*3+n)%(2*n)+2*n)%(2*n)-n,o=Math.max(.001,xh(0,200,n-Math.abs(a)));t.position.set(a+r.at.x*o,r.y+r.at.y*o,r.z+r.at.z*o),t.scale.copy(r.size).multiplyScalar(o),t.rotation.y=r.r,t.updateMatrix(),this.clouds.setMatrixAt(i,t.matrix)}),this.clouds.instanceMatrix.needsUpdate=!0}signs(){let e=(e,t,n,i,a,o,s,c)=>{let l=document.createElement(`canvas`);l.width=256,l.height=Math.round(256*t/e);let u=l.getContext(`2d`);u.fillStyle=`#fff`,u.fillRect(0,0,l.width,l.height),u.fillStyle=s,u.fillRect(4,4,l.width-8,l.height-8),c(u,l.width,l.height);let d=new po(l);d.colorSpace=te,d.magFilter=r,d.anisotropy=4;let f=new ya(new Eo(e,t),new fs({map:d,emissive:0xffffff,emissiveMap:d,emissiveIntensity:.35}));return f.position.set(n,i,a),f.rotation.y=o,this.scene.add(f),f},t=(t,n,r,i,a,o,s,c=1)=>e(n,r,t.p.x-t.t.x*a*c,t.p.y+i,t.p.z-t.t.z*a*c,Math.atan2(-t.t.x*c,-t.t.z*c),o,s),n=this.g.world.course;for(let e of Object.keys(n.routes)){let r=n.routes[e][0],[i,a]=u6[e].split(/ (?=\S+$)/);t(r,13,3,8.8,.4,`#c22f25`,(t,n)=>Y(t,`${i} ${a}`,n/2,19,`#fff`,3-Number(u6[e].length>12),`c`)),t(r,13,3,8.8,.4,`#c22f25`,(e,t)=>Y(e,`FINISH`,t/2,19,`#fff`,3,`c`),-1)}for(let e of[...n.forks,...n.side.filter(e=>!e.left)])t(e.f,14,3.6,9.2,.4,`#1f6b42`,t=>{Y(t,e.ahead,84,9,`#fff`,3-Number(e.ahead.length>5),`c`),Y(t,e.right,170,36,`#ffe000`,3-Number(e.right.length>5),`c`),Cb(t,18,52,18,14,`#fff`,5),Cb(t,18,12,9,22,`#fff`,4),Cb(t,18,12,27,22,`#fff`,4),Cb(t,232,56,232,40,`#ffe000`,5),Cb(t,232,40,244,40,`#ffe000`,5),Cb(t,247,40,239,32,`#ffe000`,3),Cb(t,247,40,239,48,`#ffe000`,3)});for(let e of n.side.filter(e=>e.left))t(e.f,14,3.6,9.2,.4,`#1f6b42`,t=>{Y(t,e.left,88,36,`#ffe000`,3-Number(e.left.length>5),`c`),Y(t,e.ahead,168,9,`#fff`,3-Number(e.ahead.length>5),`c`),Cb(t,236,52,236,14,`#fff`,5),Cb(t,236,12,227,22,`#fff`,4),Cb(t,236,12,245,22,`#fff`,4),Cb(t,24,56,24,40,`#ffe000`,5),Cb(t,24,40,12,40,`#ffe000`,5),Cb(t,9,40,17,32,`#ffe000`,3),Cb(t,9,40,17,48,`#ffe000`,3)});let i=this.scene.children.length;for(let t of this.g.bays){let{f:n,side:r}=t,i=(e,t)=>n.p.clone().addScaledVector(n.t,e).addScaledVector(n.r,t*r),a=i(my.half+4,my.far-1.5),o=Math.atan2(-n.t.x,-n.t.z);e(8.4,4.2,a.x,n.p.y+4.6,a.z,o,t.extra?`#7a4a20`:`#e06000`,(e,n)=>{Y(e,t.extra?`EXTRA`:`DETOUR`,n/2,14,`#fff`,5,`c`),Y(e,t.title,n/2,62,`#ffe000`,3,`c`),Y(e,`STOP HERE`,n/2,96,`#fff`,3,`c`)});let s=new ya(new _o(8.5,4.3,.1),new fs({color:9080984}));s.position.set(a.x+n.t.x*.1,n.p.y+4.6,a.z+n.t.z*.1),s.rotation.y=o,this.scene.add(s);for(let e of[-3,3]){let t=new ya(new _o(.25,6,.25),new fs({color:9080984}));t.position.copy(a).addScaledVector(n.r,e).addScaledVector(n.t,.3),t.position.y=n.p.y,t.castShadow=!0,this.scene.add(t)}let c=new yn,l=new fs({color:0xffd020,emissive:8413184,flatShading:!0}),u=new ya(new yo(1.5,2,4),l),d=new ya(new _o(1.1,2,1.1),l);u.rotation.x=Math.PI,d.position.y=2,c.add(u,d),c.position.copy(i(0,(my.near+my.far)/2)),c.userData.y=n.p.y+6,this.scene.add(c),this.arrows.push(c)}for(let{f:t,title:n}of this.g.places)for(let r of[1,-1]){let i=t.p.clone().addScaledVector(t.r,(t.hw+4.6)*r),a=Math.atan2(-t.t.x*r,-t.t.z*r);e(6.4,3.2,i.x,t.p.y+4.2,i.z,a,`#1048b0`,(e,t)=>{Y(e,n,t/2,20,`#fff`,n.length>6?3:5,`c`),Y(e,`COUNTY MAP`,t/2,68,`#ffe000`,2,`c`)});{let e=new ya(new _o(6.4,3.2,.1),new fs({color:9080984}));e.position.set(i.x+t.t.x*.1*r,t.p.y+4.2,i.z+t.t.z*.1*r),e.rotation.y=a,this.scene.add(e)}for(let e of[-2.4,2.4]){let n=new ya(new _o(.22,7,.22),new fs({color:9080984}));n.position.copy(i).addScaledVector(t.r,e).addScaledVector(t.t,.2*r),n.position.y=t.p.y+1,n.castShadow=!0,this.scene.add(n)}}this.baySigns=this.scene.children.slice(i).filter(e=>!this.arrows.includes(e));let a=new _o(.22,4.6,.22).translate(0,-1.4,-.14),o=new fs({color:9080984}),s=new Map,c=t=>{let n=`${t.kph}${t.way}${t.sub}`,r=s.get(n);r||(r=e(5.6,2.8,0,0,0,0,`#ffb010`,(e,n)=>{if(!t.kph){Cb(e,n/2+26,78,n/2+26,34,`#000`,14),Cb(e,n/2+26,34,n/2-26,34,`#000`,14),Cb(e,n/2-26,34,n/2-26,60,`#000`,14),e.fillStyle=`#000`,e.beginPath(),e.moveTo(n/2-50,54),e.lineTo(n/2-2,54),e.lineTo(n/2-26,84),e.fill(),Y(e,t.sub,n/2,98,`#000`,2,`c`);return}if(t.sub){Y(e,`${t.kph}`,n/2,12,`#000`,9,`c`),Y(e,t.sub,n/2,94,`#000`,3,`c`);return}Y(e,`${t.kph}`,174,34,`#000`,t.kph>99?6:8,`c`);let r=e=>50+(e-50)*t.way;Cb(e,r(28),108,r(28),54,`#000`,16),Cb(e,r(28),54,r(48),38,`#000`,16),Cb(e,r(44),38,r(64),38,`#000`,16),e.fillStyle=`#000`,e.beginPath(),e.moveTo(r(62),14),e.lineTo(r(88),38),e.lineTo(r(62),62),e.fill()}),this.scene.remove(r),s.set(n,r));let i=new yn,c=[-1.9,1.9].map(e=>{let t=new ya(a,o);return t.position.x=e,t.castShadow=!0,t}),l=r.clone();return l.position.y=1.5,i.add(l,...c),i.position.copy(t.p).add(new nx(0,1.2,0)),i.rotation.set(0,Math.atan2(-t.t.x,-t.t.z),0,`YXZ`),this.scene.add(i),i};this.boards=this.g.signs.map(c),this.tops=n.loops.jumps.map(e=>{let t=n.loops.line[e.at[0]-2],r=c({p:t.p.clone().addScaledVector(t.r,-9.6),t:t.t,kph:e.top,way:0,sub:`LOOP ${e.slot+1}`});return r.scale.setScalar(1.7),r.position.y+=1.6,r});{let e=n.loops.line.find((e,t)=>t>n.loops.jumps[1].at[1]&&e.p.x<4);this.turnOff=new yn,this.scene.add(this.turnOff);for(let t of[-1,1])this.turnOff.add(c({p:e.p.clone().addScaledVector(e.r,8.8*t),t:e.t,kph:0,way:0,sub:`TURN ROUND`}))}let l=new fs({color:2382024}),u=(e,t,n,r)=>{let i=[],a=[],o=new B,s=e[t],c=e[Math.min(t+1,e.length-1)],l=s.p.distanceTo(c.p),u=(e,t)=>new nx().lerpVectors(s.p,c.p,t/l).addScaledVector(s.r.clone().lerp(c.r,t/l),e).addScaledVector(s.u,.035);for(let e=0;e<n;e++)for(let t=0;t<12;t++){let n=s.hw-.3,c=-n+2*n*t/12,l=c+2*n/12,d=e*.9,f=d+.9,p=[u(c,d),u(l,d),u(l,f),u(c,f)];o.set(r[(t+e)%2]);for(let e of[0,1,2,0,2,3])i.push(p[e].x,p[e].y,p[e].z),a.push(o.r,o.g,o.b)}let d=new Si;d.setAttribute(`position`,new ui(i,3)),d.setAttribute(`color`,new ui(a,3)),d.computeVertexNormals();let f=new ya(d,rx({side:2,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));return f.receiveShadow=!0,f},d=(t,n,r=`CHECKPOINT`)=>{let i=new yn,a=r!==`CHECKPOINT`;i.add(u(t,t.indexOf(n),a?3:2,a?[0xf4f4f4,1579032]:[0xffd020,2382024]));for(let e of[-1,1]){let t=new ya(new _o(.7,10,.7),l);t.position.copy(n.p).addScaledVector(n.r,e*s6),t.position.y=n.p.y+3,t.rotation.y=Math.atan2(-n.t.z,n.t.x),t.castShadow=!0,i.add(t)}let o=e(s6*2+.7,2.6,n.p.x,n.p.y+7.6,n.p.z,Math.atan2(-n.t.x,-n.t.z),`#2458c8`,(e,t)=>Y(e,r,t/2,12,`#ffd020`,3,`c`));return o.material.side=2,i.add(o),i.userData.lit=o.material,i.visible=!1,this.scene.add(i),i};for(let e of Object.keys(n.routes)){let t=n.routes[e];this.scene.add(u(t,0,3,[0xf4f4f4,1579032])),this.gates[e]=this.g.cps[e].map(e=>d(t,e))}{let e=n.mesa.line,r=e[8];this.scene.add(u(e,8,3,[0xf4f4f4,1579032])),t(r,13,3,8.8,.4,`#c22f25`,(e,t)=>Y(e,`MESA RUN`,t/2,19,`#fff`,3,`c`))}{let e=n.pier.line,r=e[8];this.scene.add(u(e,8,3,[0xf4f4f4,1579032])),t(r,13,3,8.8,.4,`#c22f25`,(e,t)=>Y(e,`DOCK DROPS`,t/2,19,`#fff`,3,`c`))}{let e=new fs({color:0xf2ead8}),t=(t,n,r,i,a,o,s=e)=>{let c=new ya(new _o(i,a,o),s);c.position.set(t,n,r),c.castShadow=!0,this.pen.add(c)},n=(e,t)=>this.g.world.height(e,t),r=a3();r.forEach(([i,a],o)=>{t(i,n(i,a)+.7,a,.28,1.7,.28);let s=r[o+1];if(!s||Math.hypot(s[0]-i,s[1]-a)>2.6)return;let c=Math.hypot(s[0]-i,s[1]-a),l=Math.atan2(-(s[1]-a),s[0]-i),u=(n(i,a)+n(s[0],s[1]))/2;for(let t of[.6,1.2]){let n=new ya(new _o(c,.18,.1),e);n.position.set((i+s[0])/2,u+t,(a+s[1])/2),n.rotation.y=l,this.pen.add(n)}});let i=new fs({color:0xffd020});for(let e of w4.gate){let r=n(w4.x1,e);t(w4.x1,r+3,e,.3,6,.3),t(w4.x1,r+5.2,e+(e===w4.gate[0]?-.9:.9),.1,1.2,1.6,i)}this.pen.visible=!1,this.scene.add(this.pen)}{let t=l4(n),r=t.county,i=d(r,r.at(-2),`FARMS`);i.visible=!0;let a=t.coast.find(e=>e.kind===`dirt`),s=a.p.clone().addScaledVector(a.t,14).addScaledVector(a.r,-8.8),c=e(8,4,s.x,a.p.y+3.6,s.z,Math.atan2(-a.t.x,-a.t.z),`#ffb010`,(e,t)=>{Y(e,`FARMS`,t/2,12,`#000`,5,`c`),Cb(e,t/2-50,84,t/2+24,84,`#000`,16),e.fillStyle=`#000`,e.beginPath(),e.moveTo(t/2+18,58),e.lineTo(t/2+56,84),e.lineTo(t/2+18,110),e.fill()});this.fishing.add(i,c);for(let e of[-3,3]){let t=new ya(new _o(.25,6,.25),o);t.position.copy(s).addScaledVector(a.r,e).addScaledVector(a.t,.3),t.position.y=a.p.y,this.fishing.add(t)}this.fishing.visible=!1,this.scene.add(this.fishing)}for(let e of Object.keys(Ty))this.duelGates[e]=this.g.duelGates[e].map((t,r,i)=>d(by(n,Ty[e].route),t,r===i.length-1?`FINISH`:`CHECKPOINT`));for(let t of Object.keys(Ty)){let r=Ty[t],i=by(n,r.route);if(r.prize||r.own||r.pack||(this.own[t]=lb({color:r.rival.color},!0)),!r.logs)continue;let a=this.logs[t]=new yn,o=[8015920,9199672,6833192].map(e=>new fs({color:e,flatShading:!0})),s=new fs({color:0xe8c088}),c=new vo(.46,.46,xy.to-xy.from,7);for(let t of r.logs)for(let n of[0,1]){let r=i.find(e=>e.s>=t.at+n*xy.apart),l=n?-t.side:t.side,u=r.p.clone().addScaledVector(r.r,l*(xy.from+xy.to)/2),d=new we().setFromUnitVectors(new nx(0,1,0),r.r);[[-.48,.44],[.48,.44],[0,1.24]].forEach(([e,t],i)=>{let l=new ya(c,[o[(i+n)%3],s,s]);l.position.copy(u).addScaledVector(r.t,e).addScaledVector(r.u,t),l.quaternion.copy(d),l.castShadow=!0,a.add(l)});let f=r.p.clone().addScaledVector(r.r,l*3.6).addScaledVector(r.t,-1.1),p=e(5.6,1.5,f.x,r.p.y+1.35,f.z,Math.atan2(-r.t.x,-r.t.z),`#ffc810`,(e,t,n)=>{e.fillStyle=`#101010`;let r=t/5;for(let t=0;t<5;t++){let i=r*(t+.5),a=-l*r*.26;e.beginPath(),e.moveTo(i-a,0),e.lineTo(i-a+a*1.6,0),e.lineTo(i+a*2,n/2),e.lineTo(i-a+a*1.6,n),e.lineTo(i-a,n),e.lineTo(i+a*.4,n/2),e.fill()}});a.add(p)}a.userData.at=r.logs.map(e=>i.find(t=>t.s>=e.at).p),a.visible=!1,this.scene.add(a)}}resize(){let e=Math.min(devicePixelRatio,2),t=Math.floor(Math.min(innerHeight,innerWidth*9/16)),n=Math.floor(t*16/9);this.renderer.setPixelRatio(e),this.renderer.setSize(n,t),this.post.uniforms.lines.value=+(t*e>=760)}makePost(e){this.hudTex=new po(e),this.hudTex.minFilter=this.hudTex.magFilter=r,this.hudTex.generateMipmaps=!1,this.hudTex.premultiplyAlpha=!0;let t=new ls({depthTest:!1,depthWrite:!1,uniforms:{tex:{value:this.rt.texture},hud:{value:this.hudTex},crt:{value:1},lines:{value:1},scene:{value:1}},vertexShader:`varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy,0.,1.); }`,fragmentShader:`varying vec2 u; uniform sampler2D tex, hud; uniform float crt, lines, scene; const vec2 R = vec2(684.,384.);
        // One machine pixel: scene in 5 bits per channel with the overlay on top (display-referred).
        vec3 px(vec2 p){ vec2 q = (clamp(floor(p),vec2(0.),R-1.)+.5)/R; vec3 c = pow(clamp(texture2D(tex,q).rgb,0.,1.),vec3(1./2.2)); c = floor(c*31.+.5)/31.; vec4 h = texture2D(hud,q); return c*scene*(1.-h.a)+h.rgb; }
        void main(){
          vec2 k = u*2.-1.; if (crt > .5) k *= 1. + dot(k.yx,k.yx)*.012; vec2 v = k*.5+.5; if (v.x<0.||v.y<0.||v.x>1.||v.y>1.) { gl_FragColor = vec4(0.,0.,0.,1.); return; }
          // Crisp pixels whatever the window size: blend only across the last screen pixel of an edge.
          vec2 p = v*R-.5, i = floor(p), f = p-i, w = fwidth(p); f = clamp((f-.5)/max(w,vec2(1e-4))+.5,0.,1.); i += .5;
          vec3 c = mix(mix(px(i),px(i+vec2(1.,0.)),f.x),mix(px(i+vec2(0.,1.)),px(i+vec2(1.,1.)),f.x),f.y);
          if (crt > .5) { vec3 g = px(i+vec2(-1.,0.))+px(i+vec2(2.,0.)); c = c*.94 + g*.05; float s = .5+.5*cos(6.28318*(v.y*R.y-.5)); c *= mix(1., mix(.72,1.12,s), lines); c *= 1.-.16*dot(k,k)*.5; }
          gl_FragColor = vec4(c,1.); }`});this.post=t;let n=new ya(new Eo(2,2),t);n.frustumCulled=!1,this.postScene.add(n)}lampsOf=new Map;lampsOn=new Map;shine(e,t,n=!1){let r=this.lampsOf.get(e.geometry),i=this.lampsOn.get(e);r||this.lampsOf.set(e.geometry,r=ub(e.geometry)),i||(i=[new ya(r.on,this.beam),new ya(r.stop,this.beam)],e.add(...i),this.lampsOn.set(e,i)),i[0].geometry=r.on,i[1].geometry=r.stop,i[0].visible=!n&&this.tod>.44&&this.tod<.97,i[1].visible=!n&&t}applySky(e){this.tod=(this.tod+e/900)%1;let t=0;for(;E8[t+1].at<this.tod;)t++;let n=E8[t],r=E8[t+1],i=xh(0,1,(this.tod-n.at)/(r.at-n.at)),a=(e,t,n)=>n.set(e).lerp(ox.set(t),i),o=this.sky.uniforms;a(n.top,r.top,o.top.value),a(n.hor,r.hor,o.hor.value),a(n.sun,r.sun,this.sun.color),o.sunC.value.copy(this.sun.color),this.sun.intensity=bh(n.sunI,r.sunI,i),a(n.amb,r.amb,this.hemi.color),a(n.gnd,r.gnd,this.hemi.groundColor),this.hemi.intensity=bh(n.ambI,r.ambI,i),this.scene.fog.color.copy(o.hor.value),this.night=xh(.52,.64,this.tod)*(1-xh(.84,.93,this.tod)),o.night.value=this.night;let s=bh(n.el,r.el,i)*Math.PI/180,c=.7+this.tod*2.4+xh(.6,.88,this.tod)*(Math.PI*2-2.4);o.sunD.value.set(Math.cos(c)*Math.cos(s),Math.sin(s),Math.sin(c)*Math.cos(s)),this.clouds.material.emissive.copy(o.hor.value).lerp(ox.set(0xffffff),.25).multiplyScalar(.62-this.night*.35),this.neon.color.setScalar(bh(.42,1,H(this.night*1.6,0,1))),this.lamp.intensity=this.night*190}get hour(){return ex.reduce((e,t)=>tx(t[1],this.tod)<tx(e[1],this.tod)?t:e)}turnHour(e){this.tod=ex[(ex.indexOf(this.hour)+e+ex.length)%ex.length][1]}burst(e,t,n){for(let r=0;r<t;r++){let t=this.parts.p[this.parts.next];this.parts.next=(this.parts.next+1)%this.parts.p.length;let r=Math.random()*6.283,i=Math.random()*n.v;t.x=e.x+Math.cos(r)*.3,t.y=e.y,t.z=e.z+Math.sin(r)*.3,t.vx=Math.cos(r)*i+(n.vel?.x??0),t.vz=Math.sin(r)*i+(n.vel?.z??0),t.vy=n.up*(.3+Math.random()*.7)+(n.vel?.y??0),t.life=t.max=n.life*(.6+Math.random()*.6),t.s=n.s*(.5+Math.random()),t.grav=n.grav??9,t.grow=n.grow??0,t.c.set(n.c[Math.floor(Math.random()*n.c.length)])}}puffs=[];wreck=[];flames=[];wasReplay=!1;carWas=new nx;carV=new nx;makeBlast(){let e=new wo(1,1),t=Ch(9),n=e.getAttribute(`position`);for(let e=0;e<n.count;e++)mx.fromBufferAttribute(n,e),mx.multiplyScalar(1+.24*Math.sin(mx.x*7.1+mx.y*11.3+mx.z*5.7)),n.setXYZ(e,mx.x,mx.y,mx.z);for(let n=0;n<9;n++){let r=new ya(e,new fs({flatShading:!0}));r.visible=!1,r.rotation.set(t()*6,t()*6,0),this.scene.add(r),this.puffs.push({m:r,t:9,life:1,r:1,v:new nx,smoke:n>5})}let r=0xe02a1f,i=(e,t,n)=>new _o(e,t,n);for(let[e,t,n]of[[i(1.35,.09,1.5),r,.2],[i(1.1,.75,.09),r,.2],[i(1.1,.75,.09),r,.2],[i(.3,.32,1.75),2303531,.17],[i(.9,.08,1.4),r,.2],[ib(),0,.33],[ib(),0,.33]]){let i=new ya(e,t===r?this.paint:t?new fs({color:t}):rx());i.castShadow=!0,i.visible=!1,this.scene.add(i),this.wreck.push({m:i,v:new nx,w:new nx,on:!1,r:n})}}explode(e){let t=this.cockpit,n=Math.random()*6.283;this.puffs.forEach((r,i)=>{let a=n+i*2.4,o=i===0||i===6?0:r.smoke?1.1:1.5;r.t=t?9:r.smoke?-.3-(i-6)*.12:-i*.05,r.life=r.smoke?1.9:.75,r.r=r.smoke?1.7+Math.random()*.6:i?1.3+Math.random()*.7:2.5,r.m.position.set(e.x+Math.cos(a)*o,e.y+.5+i%3*.55,e.z+Math.sin(a)*o),r.v.set(Math.cos(a)*o*1.3,r.smoke?3.4:1.8,Math.sin(a)*o*1.3)}),this.wreck.forEach((t,r)=>{let i=n+r*.9+Math.random()*.5,a=4+Math.random()*5;t.on=t.m.visible=!0,t.m.position.set(e.x+Math.cos(i)*1.2,e.y+.4,e.z+Math.sin(i)*1.2),t.v.set(Math.cos(i)*a,6+Math.random()*5,Math.sin(i)*a).addScaledVector(this.carV,.65),t.w.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(16)})}clearBlast(){this.camInit=!1;for(let e of this.puffs)e.t=9,e.m.visible=!1;for(let e of this.wreck)e.on=e.m.visible=!1}blast(e){let t=mx.subVectors(this.player.position,this.carWas);this.carWas.copy(this.player.position),t.length()>8&&t.set(0,0,0),e>0&&this.carV.copy(t).divideScalar(e);for(let n of this.puffs){n.t+=e;let r=n.t/n.life;if(n.m.visible=r>0&&r<1,r<=0&&n.m.position.add(t),!n.m.visible)continue;n.m.position.addScaledVector(n.v,e).addScaledVector(t,n.smoke?.55:1),n.m.rotation.y+=e*.8,n.m.scale.setScalar(n.r*(1-(1-Math.min(1,r*3.2))**3)*(r>.55?1-((r-.55)/.45)**2:1)+.01);let i=n.smoke?3420206:r<.16?0xfff2a0:r<.42?0xffa818:r<.7?0xf05010:9184272;n.m.material.color.setHex(i),n.m.material.emissive.setHex(n.smoke?789002:i).multiplyScalar(n.smoke?1:.6)}for(let t of this.wreck){if(!t.on||e===0)continue;let n=t.m;t.v.y-=14*e,n.position.addScaledVector(t.v,e),n.rotation.x+=t.w.x*e,n.rotation.y+=t.w.y*e,n.rotation.z+=t.w.z*e;let r=this.g.groundY(n.position.x,n.position.z);r>n.position.y+2.5&&(r=this.g.world.height(n.position.x,n.position.z)),n.position.y<r+t.r&&(n.position.y=r+t.r,t.v.set(t.v.x*.6,Math.abs(t.v.y)*.32,t.v.z*.6),t.w.multiplyScalar(.55),t.v.length()<.7&&(t.on=!1))}}get cockpit(){return this.cam===`cockpit`&&this.g.mode!==`replay`&&!this.orbit}frame(e){let t=this.orbit;if(this.hudTex.needsUpdate=!0,this.post.uniforms.scene.value=+!this.blank,this.blank){this.applySky(e),this.present();return}let n=this.g,r=n.car,i=this.scene,a=n.time;this.applySky(e);let o=n.mode===`replay`&&n.history.length>2,s=o!==this.wasReplay,c=o?H(Math.floor(n.replayI),0,n.history.length-2):0,l=o?n.history[c]:null,u=o?n.history[c+1]:null,d=H(n.replayI-c,0,1);if(this.wasReplay=o,s&&o){this.clearBlast();for(let e of this.parts.p)e.life=0}let f=r.steer,p=r.wheels.map(e=>e.spin);if(o){let e=H(Math.floor(n.replayI),0,n.history.length-2),t=n.history[e],r=n.history[e+1],i=H(n.replayI-e,0,1);sx.lerpVectors(t.car.p,r.car.p,i),cx.slerpQuaternions(t.car.q,r.car.q,i),f=t.steer,p=p.map(()=>bh(t.spin,r.spin,i)),t.traffic.forEach((e,t)=>{this.traffic[t].position.lerpVectors(e.p,r.traffic[t].p,i),this.traffic[t].quaternion.slerpQuaternions(e.q,r.traffic[t].q,i)})}else r.pose(n.alpha,sx,cx),n.traffic.forEach((e,t)=>{this.traffic[t].position.copy(e.pos),this.traffic[t].quaternion.copy(e.quat)});this.player.position.copy(sx),this.player.quaternion.copy(cx),this.body.position.y=-.58,r.wheels.forEach((e,t)=>{let n=this.wheels[t];n.position.set(e.local.x,-.58+.33+(e.contact&&!o?H(e.comp-.1,-.1,.24):e.contact?0:-.1),e.local.z),n.rotation.set(0,t<2?-f:0,0,`YXZ`),n.rotateZ(-p[t])}),n.traffic.forEach((e,t)=>this.shine(this.traffic[t],l?!!l.traffic[t].stop:e.stop>0&&e.knocked<=0)),lx.set(1,0,0).applyQuaternion(cx),ux.set(0,1,0).applyQuaternion(cx),this.body.geometry=this.shells[n.carName],this.shine(this.body,l?!!l.car.stop:r.braking,n.exploded),this.paint.color.setHex(Eg[n.carName].color);let m=this.cockpit;this.body.material.color.setHex(n.exploded?3814450:0xffffff),this.body.visible=!m,this.wheels.forEach(e=>e.visible=!m),this.pen.visible=!!n.herd,this.fishing.visible=!!n.fish;let h=n.leap?.name===`loops`;this.tops.forEach((e,t)=>{e.visible=h&&n.leap.slot===t&&!n.leap.turn}),this.turnOff.visible=h&&n.leap.turn;let g=n.duel&&this.logs[n.duel.name]?.userData.at;this.boards.forEach((t,r)=>{let i=n.signs[r],a=l?l.signs[r]:i.down;s&&(t.rotation.x=a?-1.5:0),t.visible=i.p.distanceToSquared(sx)<420**2&&!(h&&i.sub===`LOOPS`)&&!(g&&g.some(e=>i.p.distanceToSquared(e)<4900)),t.rotation.x+=((a?-1.5:0)-t.rotation.x)*Sh(9,e)});for(let e of Object.keys(this.gates))this.gates[e].forEach((t,r)=>{t.visible=n.gates===e;let i=n.race&&!n.race.pre?n.race.cp:0;t.userData.lit.emissiveIntensity=r===i?.65+.35*Math.sign(Math.sin(a*9)):.12});let _=.65+.35*Math.sign(Math.sin(a*9));for(let e of Object.keys(this.duelGates))this.duelGates[e].forEach((t,r)=>{t.visible=n.duel?.name===e,t.userData.lit.emissiveIntensity=r===n.duel?.gate?_:.12});for(let e of Object.keys(this.logs))this.logs[e].visible=n.duel?.name===e;let v=!n.demo&&!n.timed;for(let e of this.baySigns)e.visible=v;for(let e of this.arrows)e.visible=n.free&&!n.stop&&!o,e.position.y=e.userData.y+Math.abs(Math.sin(a*3))*1.2,e.rotation.y=a*1.5;for(let[e,t]of this.foes.entries()){let r=n.duel,i=r?.foes[e],a=l?.foes[e],o=u?.foes[e];if(t.visible=!!i,r&&i){{let e=Ey(r.spec,n.carName,i.own).name;t.geometry=e?this.foeShells[e]:this.own[r.name]}a&&o?(t.position.lerpVectors(a.p,o.p,a.p.distanceToSquared(o.p)>100?0:d),t.quaternion.slerpQuaternions(a.q,o.q,d)):i.car.pose(n.alpha,t.position,t.quaternion),t.position.addScaledVector(mx.set(0,1,0).applyQuaternion(t.quaternion),-.58),this.shine(t,a?!!a.stop:i.car.braking)}}this.rival.visible=!!n.rival,n.rival&&(this.rival.position.copy(n.rival.pos),this.rival.quaternion.copy(n.rival.quat)),(l?.cows??n.cows).forEach((t,n)=>{let r=this.cows[n];r.g.position.set(t.x,t.y+(t.state===`flee`?Math.abs(Math.sin(t.phase))*.22:0),t.z),r.g.rotation.set(t.state===`air`?a*6:0,-t.heading,0,`YXZ`);let i=t.state===`graze`&&t.mooT>.6&&t.callT<=0;r.head.rotation.z+=((i?-1+Math.sin(t.phase*2.2)*.1:t.state===`graze`?.45:Math.sin(t.phase)*.1)-r.head.rotation.z)*Sh(5,e),r.head.position.y=1.35+Math.min(0,r.head.rotation.z)*.12});for(let{m:e,ids:t}of this.props.values())t.forEach((t,r)=>{let i=n.props[t],a=l?.props[t],o=u?.props[t];a&&o?gx.compose(a===o?a.p:mx.lerpVectors(a.p,o.p,d),a===o?a.q:ax.slerpQuaternions(a.q,o.q,d),_x):gx.compose(i.pos,i.quat,_x),e.setMatrixAt(r,gx)}),e.instanceMatrix.needsUpdate=!0;this.blades.rotation.z=a*.7,this.ferris.rotation.z=a*.12,this.drift(a),this.thrust(e,l&&u?bh(l.jets,u.jets,d):r.jets.level,m),this.effects(e,o),this.fill.intensity+=((r.inPipe?1.9:r.onLoop&&r.up.y<.6?2.4:.45)-this.fill.intensity)*Sh(8,e);let y=r.vel.length(),b=this.camera,x=62;if(o||n.mode===`crash`&&!m)n.mode===`crash`?this.follow(e,7.5,3.4,!1):(s&&(this.replayFrom.copy(T8(n.world,n.history.map(e=>e.car.p),n.crashPos)),this.camLook.copy(sx)),b.position.copy(this.replayFrom),b.position.x+=Math.sin(n.modeT*.35)*5,this.camLook.lerp(sx,Sh(7,e)),b.up.set(0,1,0),b.lookAt(this.camLook),x=H(1500/Math.max(18,b.position.distanceTo(sx)),26,62),this.camInit=!1);else if(t){let t=a*.12+2.4;this.camPos.lerp(mx.set(sx.x+Math.cos(t)*11,Math.max(sx.y+3.2,n.world.height(sx.x+Math.cos(t)*11,sx.z+Math.sin(t)*11)+1.5),sx.z+Math.sin(t)*11),this.camInit?Sh(6,e):1),this.camInit=!0,b.up.set(0,1,0),b.position.copy(this.camPos),b.lookAt(mx.copy(sx).addScaledVector(ux,1)),x=58}else m?(b.position.copy(sx).addScaledVector(ux,.56).addScaledVector(lx,.15),dx.crossVectors(lx,ux),b.position.addScaledVector(dx,-.3),mx.copy(r.vel).addScaledVector(lx,14).normalize(),px.copy(lx).lerp(mx,.25).normalize(),b.up.copy(ux),b.lookAt(mx.copy(b.position).add(px)),b.rotateX(-.04),x=68+H(y/60,0,1)*14,this.camInit=!1):(this.follow(e,this.cam===`far`?10.5:6.4,this.cam===`far`?4.2:2.35,!0),x=60+H(y/60,0,1)*20);this.shake=Math.max(0,this.shake-e*1.8);let S=this.shake**2*.5+(n.mode===`drive`?H((y-38)/40,0,1)*.012:0);S>0&&(b.position.x+=(Math.random()-.5)*S,b.position.y+=(Math.random()-.5)*S,b.position.z+=(Math.random()-.5)*S),o||t?(b.view?.enabled&&b.clearViewOffset(),b.aspect=1.78125):b.setViewOffset(684,454,0,70,684,384),!o&&!t&&(b.aspect=684/454);for(let e of this.tuftTiles)e.visible=e.boundingSphere.center.distanceTo(b.position)<190;b.fov+=(x-b.fov)*(o?1:Sh(5,e)),b.updateProjectionMatrix();let C=170/1024;mx.copy(sx).addScaledVector(hx.set(lx.x,0,lx.z),38),mx.set(Math.round(mx.x/C)*C,Math.round(mx.y/C)*C,Math.round(mx.z/C)*C),this.sun.target.position.copy(mx),this.sun.position.copy(mx).addScaledVector(this.sky.uniforms.sunD.value,260),this.dome.position.copy(b.position),this.dome.scale.setScalar(20),this.renderer.setRenderTarget(this.rt),this.renderer.render(i,b),this.triangles=this.renderer.info.render.triangles,this.calls=this.renderer.info.render.calls,this.renderer.setRenderTarget(null),this.present()}triangles=0;calls=0;present(){this.renderer.render(this.postScene,this.camera)}follow(e,t,n,r){let i=this.g,a=i.car,o=a.vel.length(),s=a.onLoop||a.inPipe||i.tube.banked&&a.grounded>1||a.up.y<.55&&a.grounded>1;fx.copy(lx),s||(o>6&&a.speed>0&&fx.lerp(mx.copy(a.vel).divideScalar(o),.45),fx.y*=.55),fx.normalize(),hx.copy(s?ux:mx.set(0,1,0)),this.camUp.lerp(hx,this.camInit?Sh(s?9:4,e):1).normalize(),mx.copy(sx).addScaledVector(fx,-t-o*.02).addScaledVector(this.camUp,n),!this.camInit||this.camPos.distanceTo(mx)>60?(this.camPos.copy(mx),this.camUp.copy(hx),this.roll=0,this.camInit=!0):(this.camPos.addScaledVector(a.vel,e),this.camPos.lerp(mx,Sh(s?16:r?7:3,e)));let c=i.world.height(this.camPos.x,this.camPos.z)+.8;this.camPos.y<c&&this.camPos.y>c-8&&(this.camPos.y=c),this.roll+=(H(a.steer*o*.006,-.07,.07)-this.roll)*Sh(4,e);let l=this.camera;l.position.copy(this.camPos),l.up.copy(this.camUp),l.lookAt(px.copy(sx).addScaledVector(this.camUp,1.05).addScaledVector(fx,3.5)),l.rotateZ(-this.roll)}thrust(e,t,n){let r=t>.05&&!this.g.exploded;for(let e of this.flames)e.visible=r&&!n,e.scale.set(1,(.5+1.3*t)*(.75+Math.random()*.5),1);if(r&&n&&e!==0){dx.crossVectors(lx,ux);for(let n of[-1,1])for(let r=e*130*t;r>Math.random();r--)hx.copy(sx).addScaledVector(lx,2.6).addScaledVector(dx,n*1.35-.3).addScaledVector(ux,-.15),this.burst(hx,1,{c:[0xffffff,0xd8f4ff],v:.5,up:0,s:.05,life:.22,grav:0,grow:.6,vel:mx.copy(this.carV).addScaledVector(dx,n*4).addScaledVector(ux,2.5)})}}effects(e,t){let n=this.g,r=n.car;if(!t&&n.mode!==`replay`){for(let t of r.wheels.slice(2))if(t.contact){dx.copy(t.local).applyQuaternion(r.quat).add(r.pos).addScaledVector(r.up,-.8);let n=r.vel.length();t.hit.surf===1&&n>7&&Math.random()<e*n*1.4?this.burst(dx,1,{c:[0xb79a68,0x9c8455,8362572],v:1.5,up:1.6,s:.22,life:.8,grav:2,grow:.9,vel:mx.copy(r.vel).multiplyScalar(.25)}):t.slip>.3&&n>5&&Math.random()<e*60*t.slip&&this.burst(dx,1,{c:[0xf2f2f2,0xd8d8dc],v:.8,up:1,s:.26,life:.9,grav:-.6,grow:1.3})}}this.blast(e);let i=vx,a=this.parts;a.p.forEach((t,n)=>{if(t.life>0){t.life-=e,t.vy-=t.grav*e,t.x+=t.vx*e,t.y+=t.vy*e,t.z+=t.vz*e;let n=Math.max(0,t.life/t.max);i.position.set(t.x,t.y,t.z),i.rotation.set(t.r+t.life*5,t.r*2+t.life*3,0),i.scale.setScalar(t.s*(1+t.grow*(1-n))*Math.min(1,n*2.5))}else i.position.set(0,-99,0),i.scale.setScalar(1e-4);i.updateMatrix(),a.m.setMatrixAt(n,i.matrix),a.m.setColorAt(n,t.c)}),a.m.instanceMatrix.needsUpdate=!0,a.m.instanceColor.needsUpdate=!0}},ax=new we,ox=new B,sx=new nx,cx=new we,lx=new nx,ux=new nx,dx=new nx,fx=new nx,px=new nx,mx=new nx,hx=new nx,gx=new vt,_x=new nx(1,1,1),vx=new vn,$=new a6,yx=new p_($),bx=new y8($,yx),xx=new ix(document.getElementById(`gl`),$,bx.el),Sx=new f1,Cx={crt:!0,bgm:!0,aid:!0,rumble:!0,manual:!1,car:`red`,racer:`red`},wx=!1,Tx=`menu`,Ex=0,e5=`cockpit`,t5=new h1($.world.course.routes.tour,{loop:!0}),n5=`grand-detour-v1`;try{let e=JSON.parse(localStorage.getItem(n5)??`null`);if(e){Object.assign($.bests.red,e.best);for(let t of t_)Object.assign($.bests[t],e.bests?.[t]);let t=e.records??{red:{duels:e.duels,mesa:e.mesa}};for(let e of t_){let n=t[e],r=$.records[e];if(n){for(let e of Object.keys(Ty))typeof n.duels?.[e]==`number`&&(r.duels[e]=n.duels[e]);for(let e of Object.keys(d4))Array.isArray(n[e])&&(r.marks[e]=n[e],r.leaps[e]=Math.round(n[e].reduce((e,t)=>e+t,0)*10)/10)}}for(let t of gy)e.places?.includes(t)&&$.known.add(t);for(let t of $.bays)(e.seen?.includes(t.name)||$.done(t.name))&&$.known.add(_y[t.name]);if(typeof e.herd?.n==`number`&&typeof e.herd.t==`number`&&($.herdBest={n:e.herd.n,t:e.herd.t}),typeof e.fish?.n==`number`&&typeof e.fish.t==`number`&&($.fishBest={n:e.fish.n,t:e.fish.t}),yx.real=e.rules===2?e.scores:[],typeof e.bowl?.n==`number`&&typeof e.bowl.t==`number`&&($.bowlBest={n:e.bowl.n,t:e.bowl.t}),typeof e.pipe==`number`)$.pipeBests.red=e.pipe;else for(let t of t_)typeof e.pipe?.[t]==`number`&&($.pipeBests[t]=e.pipe[t]);for(let t of[`cow`,`pink`,`paint`])delete e.opt?.[t];Object.assign(Cx,e.opt)}}catch{}var r5=Cx.car,i5=Cx.racer,a5=()=>{$.won(Cx.car)&&(r5=Cx.car),$.won(Cx.racer)&&(i5=Cx.racer);try{localStorage.setItem(n5,JSON.stringify({bests:$.bests,records:Object.fromEntries(t_.map(e=>[e,{duels:$.records[e].duels,...$.records[e].marks}])),rules:2,scores:yx.real,opt:{...Cx,car:r5,racer:i5},places:[...$.known],herd:$.herdBest,fish:$.fishBest,bowl:$.bowlBest,pipe:$.pipeBests}))}catch{}},o5=()=>navigator.getGamepads?.().find(e=>e?.mapping===`standard`)??null,s5=!1,c5=new E6((e,t,n)=>{o5()?.vibrationActuator?.playEffect?.(`dual-rumble`,{startDelay:0,duration:n,strongMagnitude:e,weakMagnitude:t}).catch(()=>{})},()=>{o5()?.vibrationActuator?.reset?.().catch(()=>{})}),l5=()=>{c5.on=Cx.rumble,xx.post.uniforms.crt.value=+!!Cx.crt,Sx.musicOn=Cx.bgm,$.car.assist=Cx.aid,yx.manual=Cx.manual,yx.car=Cx.car in Eg?Cx.car:`red`,yx.racer=Cx.racer in Eg?Cx.racer:`red`};l5();{let e=new URLSearchParams(location.search).get(`car`)?.toLowerCase();if(e===`all`)for(let e of t_)$.lent.add(e);else e&&t_.includes(e)&&($.won(e)||$.lent.add(e),yx.car=Cx.car=yx.racer=Cx.racer=e)}{let e=new URLSearchParams(location.search).get(`event`);e&&(e in Ty||e in d4||e===`herd`||e===`fish`||e===`bowl`||e===`pipe`)&&(yx.event=e)}var u5=new Set,d5=0,f5=[],p5=0,m5=0,h5=0,g5=!1,_5=-1e9,v5=(...e)=>e.some(e=>u5.has(e)),y5=()=>h8(!!($.eventName??$.last)),b5=e=>S5(`menu`,y5().indexOf(e)),x5=e=>{wx=e,Tx=`menu`,Ex=e&&$.eventPhase===`done`?y5().length-1:0,Sx.duck(e)},S5=(e,t=0)=>{Tx=e,Ex=t},C5=(e,t)=>{Ex=(Ex+(e===`down`?1:t-1))%t,Sx.cue(`move`)};function w5(e){e===`back`?(b5(`MAP`),Sx.cue(`back`)):e===`start`?$.travel($.places[Ex].name)?(x5(!1),bx.clear(),d5=0,Sx.cue(`ok`)):Sx.cue(`back`):C5(e===`right`?`down`:e,$.places.length)}var T5=()=>{$.leaveEvent(),yx.car=Cx.car=$.carName,a5()};function E5(e){let t=y5()[Ex];if(e===`up`||e===`down`)return C5(e,y5().length);if(e===`back`||e===`start`&&(t===`CONTINUE`||t===`CAR`))return x5(!1);if(t===`CAR`){if(!$.canSwap||!$.swapCar(e===`left`?-1:1))return;Cx.car=$.carName,l5(),a5(),Sx.cue(`ok`)}else if(e===`start`){if(t===`MAP`){if(!$.canTravel){Sx.cue(`back`);return}let e=e=>$.places.find(t=>t.name===e).f.p.distanceTo($.car.pos),t=gy.findIndex(t=>$.known.has(t)&&e(t)>60);S5(`chart`,Math.max(0,t))}if(t===`SETTINGS`&&S5(`settings`),t===`CONTROLS`&&S5(`controls`,Ex),t===`RESTART`){let e=$.eventName??$.last;x5(!1),xx.clearBlast(),bx.clear(),d5=0,yx.startEvent(e)}else t===`QUIT GAME`&&(x5(!1),$.eventPhase&&!yx.event?T5():yx.quit(),bx.clear(),d5=0),Sx.cue(`ok`)}}function e7(e){e===`start`&&x5(!1),e===`back`&&(b5(`CONTROLS`),Sx.cue(`back`))}var t7=0;function n7(e){let t=m8[Ex];if(e===`up`||e===`down`)return C5(e,m8.length);if(e===`back`||e===`start`&&t===`BACK`)b5(`SETTINGS`),Sx.cue(`back`);else{if(e===`start`)return x5(!1);t!==`BACK`&&(t===`TIME OF DAY`&&xx.turnHour(e===`left`?-1:1),t===`DRIVING AID`&&(Cx.aid=!Cx.aid),t===`GEARBOX`&&($.car.manual=!$.car.manual,$.timed||(Cx.manual=$.car.manual)),t===`MUSIC`&&(Cx.bgm=!Cx.bgm),t===`VIBRATION`&&(Cx.rumble=!Cx.rumble),t===`MONITOR`&&(Cx.crt=!Cx.crt),Sx.cue(`ok`),l5(),a5(),t===`VIBRATION`&&Cx.rumble&&(t7=.35))}}function r7(e){Sx.start();let t=yx.phase===`play`;if(wx){let t={ok:`start`,left:`left`,right:`right`,gas:`up`,brake:`down`,pause:`back`}[e];t&&{menu:E5,settings:n7,controls:e7,chart:w5}[Tx](t);return}if(!yx.driving){let t={ok:`start`,left:`left`,right:`right`,gas:`up`,brake:`down`,pause:`back`,back:`back`}[e];t&&yx.press(t);return}if(!t)return;let n=$.eventPhase;if(n===`done`&&e===`ok`&&bx.settled)bx.clear(),d5=0,yx.startEvent($.eventName);else if(n===`done`&&e===`pause`&&$.mode!==`replay`&&!yx.event)bx.settled&&(T5(),bx.clear(),d5=0,Sx.cue(`ok`));else if($.stop&&e===`ok`){if($.needs($.stop.name).length){Sx.cue(`back`);return}bx.clear(),d5=0,yx.startEvent($.stop.name)}else if(n!==`grid`&&n!==`done`||e!==`reset`){if(e===`pause`)return x5(!0);e===`ok`&&$.mode===`replay`&&$.respawn(),e===`cam`&&(e5={chase:`far`,far:`cockpit`,cockpit:`chase`}[e5]),e===`reset`&&$.mode!==`crash`&&$.respawn(),e===`horn`&&$.horn(),e===`up`&&$.car.manual&&$.car.shift(1),e===`down`&&$.car.manual&&$.car.shift(-1)}}var i7={Enter:`ok`,Digit1:`ok`,ArrowLeft:`left`,KeyA:`left`,ArrowRight:`right`,KeyD:`right`,ArrowUp:`gas`,KeyW:`gas`,ArrowDown:`brake`,KeyS:`brake`,KeyC:`cam`,KeyR:`reset`,KeyH:`horn`,KeyE:`up`,KeyQ:`down`,Escape:`pause`,KeyP:`pause`,Backspace:`back`};Sx.start(),document.addEventListener(`fullscreenchange`,()=>{if(document.fullscreenElement)return;let e=g5;g5=!1,e||(_5=performance.now(),yx.phase===`play`&&!wx&&$.eventPhase!==`done`&&x5(!0))}),addEventListener(`keydown`,e=>{if(s5=!1,Sx.start(),e.ctrlKey||e.metaKey||e.altKey)return;if(e.code===`KeyF`){e.repeat||(document.fullscreenElement?(g5=!0,document.exitFullscreen().catch(()=>{})):document.documentElement.requestFullscreen?.().catch(()=>{}));return}if(e.code===`Escape`&&performance.now()-_5<400)return;/^(Arrow|Space)/.test(e.code)&&e.preventDefault();let t=i7[e.code];t&&(!e.repeat||yx.phase===`entry`&&(t===`left`||t===`right`))&&r7(t),u5.add(e.code)}),addEventListener(`keyup`,e=>u5.delete(e.code)),addEventListener(`blur`,()=>{u5.clear(),yx.phase===`play`&&!wx&&x5(!0)}),addEventListener(`pointerdown`,()=>r7(`ok`)),addEventListener(`resize`,()=>xx.resize());function a7(e){let t=+!!v5(`ArrowUp`,`KeyW`),n=+!!v5(`ArrowDown`,`KeyS`),r=v5(`Space`),i=o5(),a=e=>!!i?.buttons[e]?.pressed,o=(v5(`ArrowRight`,`KeyD`)||a(15)?1:0)-(v5(`ArrowLeft`,`KeyA`)||a(14)?1:0),s=o===0?7:Math.sign(o)===Math.sign(d5)?4.1:9;d5+=(o-d5)*Sh(s,e),!o&&Math.abs(d5)<.01&&(d5=0);let c=d5;if(i){let e=i.axes[0],a=i.axes[1]??0,o=Math.max(0,Math.abs(e)-.1)/.9;o>0&&(c=Math.sign(e)*o**1.5),t=Math.max(t,i.buttons[7].value),n=Math.max(n,i.buttons[6].value),r||=i.buttons[1].pressed,(Math.abs(e)>.3||Math.abs(a)>.3||Math.abs(i.axes[3]??0)>.3||i.buttons.some(e=>e.pressed||e.value>.2))&&(s5=!0);let s=i.buttons.map(e=>e.pressed),l=e=>s[e]&&!f5[e],u=wx||!yx.driving,d=Math.abs(e)>.6&&Math.abs(e)>=Math.abs(a)?Math.sign(e):0,f=Math.abs(a)>.6&&Math.abs(a)>Math.abs(e)?Math.sign(a):0;l(0)&&r7(`ok`),l(3)&&r7(`cam`),l(8)&&yx.driving&&r7(`reset`),l(2)&&r7(`horn`),l(9)&&r7(yx.driving?`pause`:`ok`),l(5)&&r7(`up`),l(4)&&r7(`down`);let p=i.axes[3]??0,m=Math.abs(p)>.6&&Math.abs(p)>Math.abs(i.axes[2])?Math.sign(p):0;m&&!h5?(r7(m<0?`up`:`down`),h5=m):Math.abs(p)<.3&&(h5=0),u&&((l(14)||d<0&&p5>=0)&&r7(`left`),(l(15)||d>0&&p5<=0)&&r7(`right`),(l(12)||f<0&&m5>=0)&&r7(`gas`),(l(13)||f>0&&m5<=0)&&r7(`brake`),l(1)&&r7(`pause`)),p5=d,m5=f,f5=s}return{steer:H(c,-1,1),throttle:t,brake:n,hand:r}}function o7(e){xx.explode(e)}function s7(){let e=yx.driving;for(let t of $.events.splice(0)){if(t.type===`crash`&&(xx.shake=1.4,o7(t.pos),bx.crack(),e&&(Sx.crash(),c5.crash())),t.type===`boom`&&(o7(t.pos),e&&(Sx.crash(),c5.kick(.6,.4,.4))),t.type===`splash`&&(xx.burst(t.pos,26,{c:[0xd8f0ff,9423082,0xffffff],v:6,up:11,s:.65,life:1.2}),e&&(Sx.splash(),c5.kick(.8,.5,.6))),t.type===`prop`&&xx.burst(t.pos,8,{c:[0xe8dcc0,0xd9b24a],v:4,up:4,s:.16,life:.8}),t.type===`respawn`&&xx.clearBlast(),t.type===`respawn`&&!e){let e=1/0;t5.route.forEach((t,n)=>{let r=t.p.distanceToSquared($.car.pos);r<e&&(e=r,t5.i=n)})}if(e){if(t.type===`moo`){let e=xx.camera,n=new I().subVectors(t.pos,e.position),r=new I(1,0,0).applyQuaternion(e.quaternion);Sx.moo(n.length(),t.scared,n.normalize().dot(r))}if(t.type===`place`&&(bx.message(t.title,`NOW ON YOUR MAP`),Sx.cue(`place`)),t.type===`msg`&&bx.message(t.text,t.sub,t.tone),t.type===`score`&&(bx.pop(`${t.text} ${t.pts}`),t.text===`NEAR MISS`&&c5.tick(.5)),t.type===`bump`&&(xx.shake=Math.max(xx.shake,H(t.force/10,0,.8)),Sx.bump(t.force),c5.bump(t.force)),t.type===`land`&&(xx.shake=Math.max(xx.shake,H(t.force*.5,0,.8)),Sx.bump(4+t.force*5),c5.land(t.force)),t.type===`fish`&&t.now===`fell`&&(Sx.prop(),Sx.bump(5)),t.type===`rack`&&(t.strike?Sx.jingle(`checkpoint`):Sx.cue(`ok`)),t.type===`prop`&&(Sx.prop(),c5.prop()),t.type===`checkpoint`&&Sx.jingle(`checkpoint`),t.type===`start`&&(Sx.jingle(`go`),c5.kick(.4,.4,.25)),t.type===`horn`&&Sx.horn($.carName),t.type===`leap`){let e=t.now;e.e===`leap`&&Sx.leap(e.slot,e.note?e.full?70:e.dist>60?50:30:e.dist)}t.type===`light`&&(Sx.cue(`tick`),c5.tick()),t.type===`passed`&&Sx.cue(t.ahead?`ok`:`back`),t.type===`wreck`&&(xx.burst(t.pos,20,{c:[5918792,0xffa818,$.duel?Ey($.duel.spec,$.carName,t.own).color:Eg.red.color],v:6,up:6,s:.5,life:1}),Sx.bump(9)),t.type===`finish`&&(Sx.jingle(t.win?`win`:`lap`),a5())}}}var c7={harvest:.08,quarry:.3,harbor:.62,tour:.38};function l7(e){let t=e===`demo`?`harbor`:e===`demo2`?`quarry`:`harvest`,n=$.world.course.routes[t],r=e===`title`?-1:n.findIndex(e=>e.gap);if(t5=new h1(n,{loop:!0}),xx.tod=c7[t],r>=0){t5.i=r-95;let e=n[t5.i];$.car.place(e.p,e.t,e.u,24),$.traffic.forEach(t=>{t.pos.distanceTo(e.p)<80&&(t.s+=200)})}}var u7=0,d7=performance.now(),f7=0,p7=``,m7={frames:0,cpu:0};function h7(e,t=!0){let n=a7(e);if(!wx){yx.update(e);let t=yx.phase,r=yx.sceneName,i=t===`select`||t===`entry`||t===`table`||t===`attract`&&(r===`scores`||r===`howto`),a=t+(t===`attract`?r:``);a!==p7&&((a.startsWith(`attractdemo`)||a===`attracttitle`)&&l7(r),t===`play`&&(bx.clear(),d5=0,xx.tod=c7[$.course],$.timed&&(Cx.racer=yx.racer,a5())),t===`table`&&a5(),p7=a);for(let e of yx.cues.splice(0))Sx.cue(e);if(xx.blank=i,xx.orbit=t===`attract`&&r===`title`,xx.cam=yx.driving?e5:r===`demo2`?`chase`:`cockpit`,!i){let r=e=>$.update(e,t===`attract`?t5.drive($.car):t===`over`?{steer:n.steer,throttle:0,brake:$.car.speed>2?.6:0,hand:$.car.speed<=2}:n),a=$.duel?.spec?.tod;a!==void 0&&$.eventPhase===`grid`&&(xx.tod=a);let o=$.known.size;if(r(e),s7(),$.known.size>o&&a5(),$.duel instanceof m2&&$.duel.win&&!i&&(u7-=e)<0){u7=.45;let{pos:e,fwd:t,right:n}=$.car;xx.burst(e.clone().addScaledVector(t,24+Math.random()*8).addScaledVector(n,(Math.random()<.5?-1:1)*(11+Math.random()*7)).setY(e.y+7+Math.random()*5),60,{c:[[0xffe040,0xffffff],[6344959,0xffffff],[0xff7060,0xffe040]][Math.floor(Math.random()*3)],v:7,up:7,s:.5,life:1.3,grav:6})}}let o=$.race??($.leap?.phase===`run`?$.leap:$.herd?.phase===`run`?$.herd:$.fish?.phase===`run`?$.fish:$.bowl?.phase===`run`?$.bowl:$.pipe?.phase===`run`?$.pipe:null),s=o&&t===`play`&&$.mode===`drive`?Math.ceil(o.left):99;s<10&&s!==f7&&Sx.cue(`tick`),f7=s}let r=$.car,i=yx.driving&&$.mode!==`replay`;if(t7>0&&(t7-=e,c5.kick(.6,.6,.1)),c5.update(e,{active:i&&$.mode===`drive`,speed:r.vel.length(),slip:Math.max(...r.wheels.map(e=>e.slip)),soft:r.wheels.filter(e=>e.contact&&e.hit.surf===1).length/4,air:r.airTime>.1,jets:r.jets.level,loop:r.onLoop,gear:r.gear},!s5||!(i&&!wx)&&t7<=0),!t)return;bx.draw(wx?0:e,xx),wx&&(Tx===`chart`?bx.chart(Ex):Tx===`controls`?bx.howto(!0):bx.menu(Ex,Tx,Cx,xx.hour[0])),xx.frame(wx?0:e);let a=[...$.traffic,...$.duel?$.duel.foes.map(e=>e.car):[]].reduce((e,t)=>e.pos.distanceToSquared(r.pos)<t.pos.distanceToSquared(r.pos)?e:t),o=new I().subVectors(a.pos,r.pos),s=o.length();Sx.update({car:$.carName,rpm:r.rpm,gas:n.throttle,speed:r.vel.length(),slip:Math.max(...r.wheels.map(e=>e.slip)),soft:r.wheels.filter(e=>e.contact&&e.hit.surf===1).length/4,air:r.airTime>.1,jets:r.jets.level,active:yx.driving&&$.mode===`drive`&&!wx,near:s<60?{d:s,v:o.normalize().dot(new I().subVectors(a.vel,r.vel))}:null,song:yx.phase===`play`?$.mode===`replay`&&!wx?`drive`:``:yx.phase===`select`||yx.phase===`entry`||yx.phase===`table`?`select`:yx.phase===`attract`?`attract`:``})}var g7=!1;function _7(e){requestAnimationFrame(_7);let t=H((e-d7)/1e3,0,.1);if(d7=e,g7)return;let n=performance.now();h7(t),m7.frames++,m7.cpu+=performance.now()-n}Object.assign(window,{__detour:{game:$,arcade:yx,view:xx,hud:bx,sound:Sx,stats:m7,opt:Cx,Vector3:I,Autopilot:h1,weave:py,action:r7,step:h7,setHold:e=>{g7=e},setCam:e=>{e5=e,xx.cam=e},isPaused:()=>wx,menuAt:()=>[Tx,(Tx===`chart`?gy:Tx===`settings`?m8:y5())[Ex]]}}),requestAnimationFrame(_7);