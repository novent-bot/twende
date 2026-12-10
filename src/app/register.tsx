import { useState } from 'react';
import { Link, router } from 'expo-router';
import { Text, TextInput, Pressable, StyleSheet, View } from 'react-native';
import Screen from '../components/Screen';
import { useAuth } from '../context/auth-context';
export default function Register(){
 const {register}=useAuth(); const [name,setName]=useState('');const [username,setUsername]=useState('');const [identifier,setIdentifier]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);
 async function submit(){setBusy(true);setError('');try{await register(name,username,identifier,password);router.replace('/(tabs)');}catch(e){setError(e instanceof Error?e.message:'Não foi possível criar a conta.');}finally{setBusy(false);}}
 return <Screen style={s.page}><View style={s.form}><Text style={s.brand}>twende</Text><Text style={s.title}>Criar conta</Text>
 {[[name,setName,'Nome'],[username,setUsername,'Nome de utilizador'],[identifier,setIdentifier,'Email ou telefone'],[password,setPassword,'Palavra-passe (mínimo 8 caracteres)']].map(([v,fn,ph]:any,i)=><TextInput key={i} style={s.input} placeholder={ph} value={v} onChangeText={fn} secureTextEntry={i===3} autoCapitalize={i===2?'none':'sentences'}/>)}
 {!!error&&<Text style={s.error}>{error}</Text>}<Pressable disabled={busy||!name||!username||!identifier||password.length<8} onPress={submit} style={s.button}><Text style={s.buttonText}>{busy?'A criar…':'Criar conta'}</Text></Pressable>
 <Link href="/login" style={s.link}>Já tens conta? Entrar</Link></View></Screen>
}
const s=StyleSheet.create({page:{justifyContent:'center',padding:24},form:{width:'100%',maxWidth:430,alignSelf:'center'},brand:{fontSize:30,fontWeight:'800',color:'#78947F'},title:{fontSize:28,fontWeight:'700',marginVertical:20,color:'#202620'},input:{backgroundColor:'white',borderWidth:1,borderColor:'#E8ECE8',padding:14,borderRadius:10,marginBottom:10,fontSize:16},button:{backgroundColor:'#78947F',padding:16,borderRadius:10,alignItems:'center',marginTop:8},buttonText:{color:'white',fontWeight:'700'},link:{textAlign:'center',marginTop:22,color:'#526A58'},error:{color:'#B42318',marginBottom:8}});
