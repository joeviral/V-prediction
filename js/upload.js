const imageInput =
document.getElementById("imageInput");

const previewImage =
document.getElementById("previewImage");

imageInput.addEventListener("change",(e)=>{

const file =
e.target.files[0];

if(file){

const reader =
new FileReader();

reader.onload = function(event){

previewImage.src =
event.target.result;

previewImage.style.display =
"block";

};

reader.readAsDataURL(file);

}

});

const uploadForm =
document.getElementById("uploadForm");

uploadForm.addEventListener("submit",(e)=>{

e.preventDefault();

alert(
"Request Submitted Successfully"
);

});