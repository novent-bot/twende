import { Link } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
export default function Welcome(){
 return <Screen style={s.wrap}><View style={s.content}>
  <Text style={s.logo}>twende</Text><Text style={s.title}>As pessoas aproximam-se aqui.</Text>
  <Text style={s.sub}>Partilha ideias, acompanha pessoas e descobre comunidades.</Text>
  <Link href="/register" style={s.primary}>Criar conta</Link>
  <Link href="/login" style={s.link}>Já tenho conta</Link>
 </View></Screen>
}
const s=StyleSheet.create({wrap:{justifyContent:'center',padding:28},content:{maxWidth:440,width:'100%',alignSelf:'center'},logo:{fontSize:38,fontWeight:'800',color:'#78947F',marginBottom:48},title:{fontSize:32,fontWeight:'700',color:'#202620',lineHeight:39},sub:{fontSize:16,color:'#858B86',lineHeight:24,marginTop:14,marginBottom:34},primary:{backgroundColor:'#78947F',color:'white',textAlign:'center',padding:16,borderRadius:12,overflow:'hidden',fontWeight:'700'},link:{textAlign:'center',padding:18,color:'#526A58',fontWeight:'600'}});
