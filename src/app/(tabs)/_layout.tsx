import { Tabs } from 'expo-router';
export default function TabLayout(){
 return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:'#78947F',tabBarInactiveTintColor:'#858B86',tabBarStyle:{backgroundColor:'#FFFFFF',borderTopColor:'#E8ECE8'}}}>
  <Tabs.Screen name="index" options={{title:'Início',tabBarIcon:()=>null}}/>
  <Tabs.Screen name="explore" options={{title:'Explorar',tabBarIcon:()=>null}}/>
  <Tabs.Screen name="messages" options={{title:'Mensagens',tabBarIcon:()=>null}}/>
  <Tabs.Screen name="profile" options={{title:'Perfil',tabBarIcon:()=>null}}/>
 </Tabs>;
}
