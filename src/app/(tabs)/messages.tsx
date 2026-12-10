import { Text, StyleSheet } from 'react-native';import Screen from '../../components/Screen';
export default function Messages(){return <Screen style={s.page}><Text style={s.title}>Mensagens</Text><Text style={s.sub}>As conversas privadas serão ativadas nesta área.</Text></Screen>}
const s=StyleSheet.create({page:{padding:22},title:{fontSize:28,fontWeight:'700',color:'#202620'},sub:{fontSize:15,color:'#858B86',marginTop:12}});
