import { createSlice, createAsyncThunk} from "@reduxjs/toolkit"
import { toast } from "react-hot-toast";
import { fetchWithAuth } from "./fetchRequest";


export const registerUser = createAsyncThunk("registerUser",async (formData) => {
    
    try {
      toast.loading('Signing up...')
      const response = await fetchWithAuth(`/Signup`, {
        method: "POST",
        body: JSON.stringify(formData),
        headers: {
            'Content-Type': 'application/json',
          },
        credentials: "include",
      });
      const resdata = await response.json();
      toast.dismiss()
      return resdata;
    } catch (err) {
      console.log(err);
    }
  }
);

export const verifyEmail = createAsyncThunk("verifyEmail",async ({email,otp}) => {  
  try {
    toast.loading('verifying email...')
    const response = await fetchWithAuth(`/verifyEmail`, {
      method: "POST",
      body: JSON.stringify({email,otp}),
      headers: {
          'Content-Type': 'application/json',
        },
      credentials: "include",
    });
    const resdata = await response.json();
    toast.dismiss()
    return resdata;
  } catch (err) {
    console.log(err);
  }
}
);

export const resendOtp = createAsyncThunk("resendOtp",async (email) => {  
  try {
    const response = await fetchWithAuth(`/resend-otp`, {
      method: "POST",
      body: JSON.stringify({email}),
      headers: {
          'Content-Type': 'application/json',
        },
      credentials: "include",
    });
    const resdata = await response.json();
    return resdata;
  } catch (err) {
    console.log(err);
  }
}
);

export const LoginUser = createAsyncThunk("Login",async ({email,password}) => {  
  try {
    const response = await fetchWithAuth(`/Login`, {
      method: "POST",
      body: JSON.stringify({email,password}),
      headers: {
          'Content-Type': 'application/json',
        },
      credentials: "include",
    });
    const resdata = await response.json();

    return resdata;
  } catch (err) {
    toast.error('Network error')
  }
}
);

export const LoggedIn = createAsyncThunk('LoggedIn', async (_, { signal }) => {
  const response = await fetchWithAuth('/verify', { signal });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error("Session verification failed");
  return response.json();
});

export const fetchUser = createAsyncThunk('fetchUser', async () => {
    const response = await fetchWithAuth('/profile');
    if (!response.ok) throw new Error("Could not load profile");
    return response.json();
});

   export const fetchUserProfile=createAsyncThunk('fetchUserProfile',async(userId)=>{
    try{
       const response=await fetchWithAuth(`/userProfile?userId=${userId}`,
       {credentials:'include'});
      const data=await response.json();
      return data
    }catch(err){
       console.log(err)
       throw err
    }
   });

   export const fetchAllUsers=createAsyncThunk('fetchAllUsers',async()=>{
    try{
       const response=await fetchWithAuth(`/fetchAllUsers`,
       {credentials:'include'});
      const data=await response.json();
      return data
      
    }catch(err){
       console.log(err)
       throw err
    }
   });

   export const updateUser = createAsyncThunk("updateUser", async (formData) => {
    try {

      const response = await fetchWithAuth(`/profile/edit`, {
        credentials: "include",
        method:'PUT',
        body:formData
      });
      const res = await response?.json();


      return res;
    } catch (err) {
      console.log(err);
    }
  });
   
   export const LoggedOut=createAsyncThunk('LoggedOut',async()=>{
    try{
       const response=await fetchWithAuth(`/logout`,
       {method:'POST',
        credentials:'include',
       });
      const data=await response.json();
      return data
      
    }catch(err){
       console.log(err)
       throw err
    }
   });


   export const UserSlice=createSlice({
    name:'user',
    initialState:{
        userData:{},
        isLoggedIn: false,
        role: null,
        sessionStatus: "checking",
        loading:false,
        allLoading:false,
    },
    extraReducers:(builder)=>{
        builder.addCase(fetchUser.fulfilled,(state,action)=>{
            state.userData=action.payload ?? {};
            state.loading=false
        })
        builder.addCase(fetchUser.pending,(state,action)=>{
            state.profileError=false
            state.loading=true
        })
        builder.addCase(fetchUser.rejected,(state,action)=>{
            state.profileError=true;
            state.loading=false
        })
        function signedOut(state) {
          state.isLoggedIn = false;
          state.role = null;
          state.userData = {};
          state.sessionStatus = "ready";
          state.loading = false;
        }
        function signedIn(state, { payload }) {
          state.loading = false;
          if (payload?.success === true) {
            state.isLoggedIn = true;
            state.role = payload.role;
            state.sessionStatus = "ready";
          }
        }
        builder.addCase("session/expired", signedOut)
          .addCase(LoggedIn.pending, state => { state.sessionStatus = "checking"; })
          .addCase(LoggedIn.rejected, (state, action) => { if (!action.meta.aborted) state.sessionStatus = "error"; })
          .addCase(LoggedIn.fulfilled, (state, { payload }) => {
            if (!payload?.role) return signedOut(state);
            state.sessionStatus = "ready";
            state.isLoggedIn = true;
            state.role = payload.role;
          })
          .addCase(verifyEmail.fulfilled, signedIn)
          .addCase(LoginUser.fulfilled, signedIn)
          .addCase(LoginUser.pending, state => { state.loading = true; })
          .addCase(LoginUser.rejected, state => { state.loading = false; })
          .addCase(LoggedOut.fulfilled, (state, { payload }) => {
            state.loading = false;
            if (payload?.success) signedOut(state);
          })
          .addCase(LoggedOut.pending, state => { state.loading = true; })
          .addCase(LoggedOut.rejected, state => { state.loading = false; });
        builder.addCase(fetchAllUsers.fulfilled,(state,action)=>{

            state.allLoading=false
        })
        builder.addCase(fetchAllUsers.pending,(state,action)=>{
            state.allLoading=true
        })
        
        builder.addCase(fetchAllUsers.rejected,(state,action)=>{
            console.log("error",action.payload);
            state.allLoading=false
        })
        
    }

})
export default UserSlice.reducer;