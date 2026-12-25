import {createContext, useContext, useEffect, type ReactNode} from "react";
import type {AxiosInstance} from "axios";
import { useState } from "react";
import axios from "axios";


interface User{
    id:string;
    name:string;
    email:string;
    plan:string;
    analysisCount?:number;
}


interface AppContextType{
    user:User | null;
    token: string | null;
    loading :boolean;
    api: AxiosInstance;
    login:(email:string, password:string)=>Promise<{success:boolean;message?:string}>;
    register:(name:string,email:string,password:string)=>Promise<{success:boolean;message?:string}>;
    logout:()=>void;
}


const BACKEND_URL=import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({children}: {children:ReactNode}) {
   const [user,setUser]=useState<User | null>(null);
   const [token,setToken]=useState<string | null>(localStorage.getItem("token"));
   const [loading,setLoading]=useState<boolean>(true);

   //axios instance with auth header
   const api=axios.create({
      baseURL: BACKEND_URL,
   })

   api.interceptors.request.use((config) => {
      const token = localStorage.getItem("token");
      if (token) {
         config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
   });
   const loadUser=async()=>{
       if(!token){
        setLoading(false)
        return;
       }
       try{
        const{data}= await api.get('/api/auth/user')
        setUser(data.user);
       } catch (error) {
          console.error("Error fetching user data:", error);
          setUser(null);
          localStorage.removeItem("token");
          setToken(null);
       } finally {
          setLoading(false);
       }
   }
   useEffect(()=>{
        loadUser();
   },[])

   const login=async(email:string, password:string)=>{
       try {
           const res = await axios.post(`${BACKEND_URL}/api/auth/login`, { email, password });
          if((res.data.success)){
            setToken(res.data.token);
            setUser(res.data.user);
            localStorage.setItem("token", res.data.token);
            return { success: true };
          }
          return { success: false, message: "Invalid email or password" };
       } catch (error:any) {
           console.error("Error logging in:", error);
           return { success: false, message: "Invalid email or password" };
       }
   }


   const register=async(name:string, email:string, password:string)=>{
        try {
           const res = await axios.post(`${BACKEND_URL}/api/auth/register`, { name, email, password });
          if((res.data.success)){
            setToken(res.data.token);
            setUser(res.data.user);
            localStorage.setItem("token", res.data.token);
            return { success: true };
          }
          return { success: false, message: "Invalid email or password" };
       } catch (error:any) {
           console.error("Error registering:", error);
           return { success: false, message: "Error registering user" };
       }
   }

   const logout=()=>{
        setUser(null);
        localStorage.removeItem("token");
        setToken(null);
   }


    const value ={
        user,
        token,
        loading ,
        api,
        login,
        register,
        logout
    };


    return <AppContext.Provider value={value}>
         {children}
   </AppContext.Provider>
}
export function useApp(){
    const context=useContext(AppContext);
    if (!context) {
        throw new Error("useApp must be used within an AppProvider");
    }
    return context;
}