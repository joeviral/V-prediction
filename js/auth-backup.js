document.addEventListener("DOMContentLoaded", () => {

const loginForm =
document.getElementById("loginForm");

const registerForm =
document.getElementById("registerForm");

if(loginForm){

loginForm.addEventListener("submit",(e)=>{
e.preventDefault();

alert("Firebase Login Coming Next");
});

}

if(registerForm){

registerForm.addEventListener("submit",(e)=>{
e.preventDefault();

alert("Firebase Registration Coming Next");
});

}

});