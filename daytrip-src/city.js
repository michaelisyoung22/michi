import * as T from 'three'

export function city(){
 const group=new T.Group()
 for(const [y,h,c,pad] of [[-.54,.15,0x4a3023,.08],[-.3,.34,0xb88756,0],[-.3,.017,0xffdea7,.008],[-.18,.016,0x68442b,.01],[-.071,.111,0x554736,.04],[-.01,.022,0xe4c6a1,.04]]){
  const slab=new T.Mesh(new T.BoxGeometry(12+pad,h,20/3+pad),new T.MeshStandardMaterial({color:c}))
  slab.position.y=y;group.add(slab)
 }
 return group
}
