const chat = document.getElementById("chat");
const msgs = document.getElementById("msgs");

// let's store all current messages here
let allChat = [];

// the interval to poll at in milliseconds
const INTERVAL = 3000;

// a submit listener on the form in the HTML
chat.addEventListener("submit", function (e) {
  e.preventDefault();
  postNewMsg(chat.elements.user.value, chat.elements.text.value);
  chat.elements.text.value = "";
});

async function postNewMsg(user, text) {
  const data ={
    user,text
  }

  const options= {
    method:"POST",
    body: JSON.stringify(data),
    headers:{
      "Content-Type": "application/json"
    }
  }

  const res = await fetch("/poll", options);
  const json = await res.json();

  
}
  let failedTries;
async function getNewMsgs() {
  let json;
  try {
    const res = await fetch('/poll');
    if(res.status>=400){
      throw new Error("Request did not succeed: " + res.status)
    }
  
    json= await res.json();
    allChat= json.msg;
    render();
    failedTries =0;

  } catch (e) {
    console.log("polling Error", e)
     failedTries ++;
  } 

  

}

function render() {
  // as long as allChat is holding all current messages, this will render them
  // into the ui. yes, it's inefficent. yes, it's fine for this example
  const html = allChat.map(({ user, text, time, id }) =>
    template(user, text, time, id)
  );
  msgs.innerHTML = html.join("\n");
}

// given a user and a msg, it returns an HTML string to render to the UI
const template = (user, msg) =>
  `<li class="collection-item"><span class="badge">${user}</span>${msg}</li>`;


const BACKOFF =5000;
let timeToMAkeNextRequest =0;
async function rafTimer(time){
  if(timeToMAkeNextRequest <= time){
    await getNewMsgs();
    timeToMAkeNextRequest = time + INTERVAL + (failedTries * BACKOFF);
  }
  requestAnimationFrame(rafTimer);
}

// make the first request
requestAnimationFrame(rafTimer);
