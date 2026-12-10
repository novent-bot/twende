import { useCallback, useEffect, useState } from 'react';
import { Text, TextInput, Pressable, ScrollView, StyleSheet, View, ActivityIndicator } from 'react-native';
import Screen from '../../components/Screen';
import { useAuth } from '../../context/auth-context';
import { request } from '../../lib/api';
type Post={id:number;body:string;created_at:string;name:string;username:string;liked:number;like_count:number};
export default function Feed(){
 const {user}=useAuth();const [posts,setPosts]=useState<Post[]>([]);const [draft,setDraft]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 const load=useCallback(async()=>{try{setPosts(await request<Post[]>('/posts',{},await getToken()));}catch(e){setError(e instanceof Error?e.message:'Erro ao carregar publicações.');}},[]);
 // Token is supplied by the authenticated request helper below.
 useEffect(()=>{load();},[load]);
 async function publish(){const body=draft.trim();if(!body)return;setBusy(true);setError('');try{const p=await authed<Post>('/posts',{method:'POST',body:JSON.stringify({body})});setPosts(old=>[p,...old]);setDraft('');}catch(e){setError(e instanceof Error?e.message:'Erro ao publicar.');}finally{setBusy(false);}}
 async function like(id:number){try{const r=await authed<{liked:boolean;like_count:number}>(`/posts/${id}/like`,{method:'POST'});setPosts(old=>old.map(p=>p.id===id?{...p,liked:r.liked?1:0,like_count:r.like_count}:p));}catch(e){setError(e instanceof Error?e.message:'Erro ao gostar.');}}
 async function authed<T>(path:string,options:RequestInit={}){return request<T>(path,options,await getToken());}
 return <Screen><ScrollView contentContainerStyle={s.container}><Text style={s.brand}>twende</Text><Text style={s.greeting}>Olá, {user?.name||'bem-vindo'}.</Text>
 <View style={s.composer}><TextInput multiline value={draft} onChangeText={setDraft} placeholder="O que queres partilhar?" style={s.input}/><Pressable onPress={publish} disabled={!draft.trim()||busy} style={s.publish}><Text style={{color:'white',fontWeight:'700'}}>{busy?'A publicar…':'Publicar'}</Text></Pressable></View>
 {!!error&&<Text style={s.error}>{error}</Text>}{posts.length===0?<Text style={s.empty}>Ainda não há publicações. Começa a conversa.</Text>:posts.map(p=><View key={p.id} style={s.post}><Text style={s.name}>{p.name} <Text style={s.handle}>@{p.username}</Text></Text><Text style={s.body}>{p.body}</Text><Pressable onPress={()=>like(p.id)}><Text style={s.like}>{p.liked?'♥':'♡'}  {p.like_count} Gostos</Text></Pressable></View>)}
 </ScrollView></Screen>
}
async function getToken(){const {Platform}=await import('react-native');if(Platform.OS==='web')return globalThis.localStorage?.getItem('twende_access_token')||undefined;const S=await import('expo-secure-store');return (await S.getItemAsync('twende_access_token'))||undefined;}
const s=StyleSheet.create({container:{padding:18,maxWidth:680,width:'100%',alignSelf:'center'},brand:{fontSize:27,fontWeight:'800',color:'#78947F'},greeting:{fontSize:22,fontWeight:'700',color:'#202620',marginVertical:18},composer:{backgroundColor:'white',borderRadius:14,padding:14,borderWidth:1,borderColor:'#E8ECE8'},input:{minHeight:70,fontSize:16,textAlignVertical:'top'},publish:{backgroundColor:'#78947F',padding:12,borderRadius:9,alignSelf:'flex-end',minWidth:100,alignItems:'center'},post:{backgroundColor:'white',borderRadius:14,padding:16,marginTop:12,borderWidth:1,borderColor:'#E8ECE8'},name:{fontWeight:'700',fontSize:16,color:'#202620'},handle:{fontWeight:'400',color:'#858B86'},body:{fontSize:16,lineHeight:23,color:'#303830',marginTop:12},like:{color:'#78947F',fontWeight:'600',marginTop:16},empty:{color:'#858B86',textAlign:'center',marginTop:30},error:{color:'#B42318',marginTop:10}});
