import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import axios from 'axios'
import { useEffect } from 'react'

function App() {
  const [jokes, setJokes] = useState([]);

  // we use proxy instead of writing these url(http://localhost:8000/jokes)
  // to use proxy in react/vite we add in vite.config.js
  // this is used to resolve the cors error in frontend
  useEffect(()=>{
    axios.get('/api/jokes')  // axios handles the response type(json,..) itself
    .then((response)=> {
      setJokes(response.data);
      console.log(response.data);
      
    })
    .catch((error)=>console.log(error));
  },[])

  return (
    <div>
      <h1>jokes from backend (/jokes) endpoint</h1>
      <p>JOKES: {jokes.length}</p>

      {
        jokes.map((joke)=>(
          <div key={joke.id}>
            <h3 style={{backgroundColor:"green", margin:"1.5rem 0", color:"white"}}>{joke.title}</h3>
            <h4 style={{backgroundColor:"violet", margin:"1.5rem 0", color:"white", padding:"1rem 2rem"}}>{joke.data}</h4>
          </div>
        ))
      }
    </div>
  )
}

export default App
