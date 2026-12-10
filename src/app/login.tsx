import { useState } from 'react';
import { Link, router } from 'expo-router';
import { Text, TextInput, Pressable, StyleSheet, Alert, View } from 'react-native';
import Screen from '../components/Screen';
import { useAuth } from '../context/auth-context';
export default function Login(){
 const {login}=useAuth(); const [identifier,setIdentifier]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
 async function submit(){setBusy(true);setError('');try{await login(identifier,password);router.replace('/(tabs)');}catch(e){setError(e instanceof Error?e.message:'Não foi possível entrar.');}finally{setBusy(false);}}
 return <Screen style={s.page}><View style={s.form}><Text style={s.brand}>twende</Text><Text style={s.title}>Entrar</Text>
 <TextInput style={s.input} placeholder="Email ou telefone" autoCapitalize="none" value={identifier} onChangeText={setIdentifier}/>
 <TextInput style={s.input} placeholder="Palavra-passe" secureTextEntry value={password} onChangeText={setPassword}/>
 {!!error&&<Text style={s.error}>{error}</Text>}
 <Pressable disabled={busy||!identifier||!password} onPress={submit} style={s.button}><Text style={s.buttonText}>{busy?'A entrar…':'Entrar'}</Text></Pressable>
 <Link href="/register" style={s.link}>Ainda não tens conta? Criar conta</Link></View></Screen>
}
const s=StyleSheet.create({page:{justifyContent:'center',padding:24},form:{width:'100%',maxWidth:430,alignSelf:'center'},brand:{fontSize:30,fontWeight:'800',color:'#78947F'},title:{fontSize:28,fontWeight:'700',marginVertical:24,color:'#202620'},input:{backgroundColor:'white',borderWidth:1,borderColor:'#E8ECE8',padding:15,borderRadius:10,marginBottom:12,fontSize:16},button:{backgroundColor:'#78947F',padding:16,borderRadius:10,alignItems:'center',marginTop:8},buttonText:{color:'white',fontWeight:'700'},link:{textAlign:'center',marginTop:22,color:'#526A58'},error:{color:'#B42318',marginBottom:8}});
